const sqlite3 = require('C:/Users/Mariana/AppData/Roaming/npm/node_modules/n8n/node_modules/sqlite3');
const path = require('path');
const fs = require('fs');
const activeDbPath = path.join(process.env.USERPROFILE, '.n8n', 'database.sqlite');
const db = new sqlite3.Database(activeDbPath);
db.all("PRAGMA table_info(project)", (err, projs) => {
    db.all("PRAGMA table_info(project_relation)", (err, rels) => {
        fs.writeFileSync('schema.json', JSON.stringify({projs, rels}, null, 2));
    });
});
