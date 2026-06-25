const https = require('https');

const url = "https://feed.evangelizo.org/v2/reader.php?date=20260306&type=reading&lang=SP";

https.get(url, (res) => {
    let data = '';
    res.on('data', (chunk) => {
        data += chunk;
    });
    res.on('end', () => {
        console.log("Response:", data);
    });
}).on("error", (err) => {
    console.log("Error: " + err.message);
});
