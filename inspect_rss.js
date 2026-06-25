
const PROXY_URL = "https://api.allorigins.win/get?url=";
const SANTOPEDIA_RSS = "https://www.santopedia.com/rss/santo-del-dia.xml";

async function inspectRSS() {
    try {
        const url = `${PROXY_URL}${encodeURIComponent(SANTOPEDIA_RSS)}`;
        const response = await fetch(url);
        const data = await response.json();
        console.log("Raw Data keys:", Object.keys(data));
        if (data.contents) {
            console.log("Contents length:", data.contents.length);
            // Print more content to see the XML structure
            console.log("Contents snippet (first 2000 chars):");
            console.log(data.contents.substring(0, 2000));
        }
    } catch (e) {
        console.error("Error fetching RSS:", e);
    }
}

inspectRSS();
