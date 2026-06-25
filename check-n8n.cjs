const sqlite3 = require('C:/Users/Mariana/AppData/Roaming/npm/node_modules/n8n/node_modules/sqlite3/lib/sqlite3.js');
const path = require('path');

const dbPath = path.join(process.env.USERPROFILE, '.n8n', 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Checking last 5 executions...');
db.all('SELECT startedAt, workflowId, finished, error FROM execution_entity ORDER BY startedAt DESC LIMIT 5', (err, rows) => {
    if (err) {
        console.error('Error querying executions:', err.message);
        return;
    }
    console.log(JSON.stringify(rows, null, 2));
    db.close();
});
