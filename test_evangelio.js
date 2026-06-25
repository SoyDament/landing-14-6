const https = require('https');

https.get('https://feed.evangelizo.org/v2/reader.php?date=20260306&type=reading&lang=SP', (resp) => {
    let data = '';
    resp.on('data', (chunk) => { data += chunk; });
    resp.on('end', () => { console.log("DATA:", data); });
}).on("error", (err) => { console.log("Error: " + err.message); });
