const sqlite3 = require('C:/Users/Mariana/AppData/Roaming/npm/node_modules/n8n/node_modules/sqlite3');
const path = require('path');
const activeDbPath = path.join(process.env.USERPROFILE, '.n8n', 'database.sqlite');
const db = new sqlite3.Database(activeDbPath);
db.all("SELECT id, name FROM workflow_entity", (err, rows) => { 
    if (err) console.error(err);
    else console.log(rows); 
});
