const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://www.vatican.va/archive/catechism_sp/';
const INDEX_URL = BASE_URL + 'index_sp.html';
const OUTPUT_FILE = path.join(__dirname, 'public', 'data', 'catecismo.json');

async function scrapeCatechism() {
    try {
        console.log('Fetching index...');
        const res = await axios.get(INDEX_URL);
        const $index = cheerio.load(res.data);
        const pageUrls = new Set();

        $index('a').each((i, el) => {
            let href = $index(el).attr('href');
            if (href && href.endsWith('_sp.html')) {
                // Ignore absolute links to different sites
                if (href.startsWith('http') && !href.includes('vatican.va/archive/catechism_sp/')) return;
                
                // Clean anchor and normalize
                const cleanHref = href.split('#')[0];
                const fullUrl = cleanHref.startsWith('http') ? cleanHref : BASE_URL + cleanHref;
                pageUrls.add(fullUrl);
            }
        });

        console.log(`Found ${pageUrls.size} sub-pages to scrape.`);
        const normalizedData = [];

        for (const url of Array.from(pageUrls)) {
            console.log(`Scraping ${url}...`);
            try {
                const pageRes = await axios.get(url);
                const $page = cheerio.load(pageRes.data);
                
                // On Vatican pages, paragraphs with numerals usually start with a number.
                // Or are inside tags that look like <p> or are text nodes in the body.
                // Let's try to extract all text blocks and check if they start with a number.
                
                $page('p, div, center').each((i, el) => {
                    let text = $page(el).text().trim();
                    if (!text) return;

                    // Match paragraphs starting with numeral: e.g. "31 Creado a imagen..."
                    // Or "1 La vida de..."
                    // A numeral is usually at the start of the text.
                    const match = text.match(/^(\d+)\s+(.+)/s);
                    if (match) {
                        const numeral = `#${match[1]}`;
                        const content = match[2].trim();
                        
                        let extractedTitle = $page('title').text().trim();
                        
                        // Limpiar el title para remover "Catecismo," al inicio y números sueltos al final
                        extractedTitle = extractedTitle.replace(/^Catecismo[, -]*/i, '');
                        extractedTitle = extractedTitle.replace(/[, -]+\d+-\d+$/, ''); // quita ej: "26-49"
                        extractedTitle = extractedTitle.replace(/[, -]+\d+ *$/, '');     // quita ej: "  35 "
                        
                        // Heuristic: check if this numeral was already added or if it's a real paragraph
                        // (some numbering might be page numbers, but CCC numerals are normally unique)
                        normalizedData.push({
                            numeral: numeral,
                            title: extractedTitle || $page('h1, h2, h3').first().text().trim() || "Catecismo de la Iglesia Católica",
                            text: content,
                            link: url
                        });
                    }
                });
            } catch (err) {
                console.error(`Error scraping ${url}:`, err.message);
            }
        }

        // Sort by numeral
        normalizedData.sort((a, b) => {
            const numA = parseInt(a.numeral.replace(/\D/g, '')) || 0;
            const numB = parseInt(b.numeral.replace(/\D/g, '')) || 0;
            return numA - numB;
        });

        // Remove duplicates and keep the longest text per numeral
        const uniqueEntries = new Map();
        normalizedData.forEach(entry => {
            if (!uniqueEntries.has(entry.numeral) || entry.text.length > uniqueEntries.get(entry.numeral).text.length) {
                uniqueEntries.set(entry.numeral, entry);
            }
        });

        const finalResults = Array.from(uniqueEntries.values());
        
        fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
        fs.writeFileSync(OUTPUT_FILE, JSON.stringify({ data: finalResults }, null, 2));

        console.log(`Successfully scraped ${finalResults.length} unique paragraphs to ${OUTPUT_FILE}`);

    } catch (error) {
        console.error('Scraping failed:', error.message);
    }
}

scrapeCatechism();
