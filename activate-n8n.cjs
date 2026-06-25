const sqlite3 = require('C:/Users/Mariana/AppData/Roaming/npm/node_modules/n8n/node_modules/sqlite3/lib/sqlite3.js');
const path = require('path');
const dbPath = path.join(process.env.USERPROFILE, '.n8n', 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Activating workflow...');
db.run('UPDATE workflow_entity SET active = 1 WHERE name = "Backend del Catecismo"', (err) => {
    if (err) {
        console.error('Error:', err.message);
    } else {
        console.log('Workflow "Backend del Catecismo" is now ACTIVE.');
    }
    db.close();
});
