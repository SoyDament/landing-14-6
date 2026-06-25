const axios = require('axios');
const fs = require('fs');
const path = require('path');

const SOURCE_URL = 'https://raw.githubusercontent.com/aseemsavio/catholicism-in-json/master/ccc/ccc.json';
const OUTPUT_FILE = path.join(__dirname, 'public', 'data', 'catecismo.json');

async function buildDatabase() {
  try {
    console.log('Fetching full Catholicism JSON...');
    const response = await axios.get(SOURCE_URL);
    const data = response.data;

    if (!data || !data.catechism) {
      throw new Error('Invalid JSON format from source.');
    }

    console.log('Parsing and formatting...');
    
    // The source holds catechism as an array of objects.
    // Let's flatten it to our simple {"numeral", "title", "text"} structure.
    const normalizedData = [];
    let currentPart = "";
    let currentSection = "";
    let currentChapter = "";
    let currentArticle = "";

    // The structure is heavily nested. It goes Book -> Parts -> Sections -> Chapters -> Articles -> Paragraphs.
    // But since the JSON might differ slightly, let's do a deep traversal to find all objects that have a "paragraph_number" implicitly or are just paragraphs.
    // Since we know the repository structure: it's a huge nested object.
    
    function traverse(node, contextTitle = "") {
        if (!node) return;
        
        // If node has paragraph items
        if (Array.isArray(node)) {
            node.forEach(n => traverse(n, contextTitle));
        } else if (typeof node === 'object') {
            
            // Build context title (Part -> Section -> Chapter -> Article -> InBrief)
            let newContext = contextTitle;
            if (node.title) {
                newContext = node.title;
            }

            // Sometimes the paragraphs are directly inside `paragraphs` array
            if (node.paragraphs && Array.isArray(node.paragraphs)) {
                 node.paragraphs.forEach(p => {
                    if (p.paragraph_number && p.text) {
                         normalizedData.push({
                            numeral: `#${p.paragraph_number}`,
                            title: newContext,
                            text: p.text
                         });
                    }
                 });
            }

            // "in_brief" sections
            if (node.in_brief && Array.isArray(node.in_brief.paragraphs)) {
                node.in_brief.paragraphs.forEach(p => {
                    if (p.paragraph_number && p.text) {
                         normalizedData.push({
                            numeral: `#${p.paragraph_number} (Resumen)`,
                            title: "Resumen: " + newContext,
                            text: p.text
                         });
                    }
                 });
            }
            
            // Traverse all other keys
            for (const key in node) {
                 if (['paragraphs', 'in_brief', 'text', 'title', 'paragraph_number'].includes(key)) continue;
                 traverse(node[key], newContext);
            }
        }
    }

    traverse(data.catechism);

    console.log(`Extracted ${normalizedData.length} paragraphs.`);
    
    // Sort array by numeral properly (extract number)
    // Be careful with "Resumen" strings. We keep them together with their number.
    normalizedData.sort((a, b) => {
        const numA = parseInt(a.numeral.replace(/\D/g, '')) || 0;
        const numB = parseInt(b.numeral.replace(/\D/g, '')) || 0;
        return numA - numB;
    });

    // Remove duplicates if any
    const uniqueMap = new Map();
    normalizedData.forEach(item => {
        if (!uniqueMap.has(item.numeral)) {
            uniqueMap.set(item.numeral, item);
        }
    });

    const finalArray = Array.from(uniqueMap.values());

    fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(finalArray, null, 2));

    console.log(`Successfully saved ${finalArray.length} unique paragraphs to ${OUTPUT_FILE}`);

  } catch (error) {
    console.error('Error building local database:', error.message);
  }
}

buildDatabase();
