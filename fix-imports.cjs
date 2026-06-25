const fs = require('fs');
const path = require('path');

function processDir(dir, depth) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      processDir(fullPath, depth + 1);
    } else if (file.endsWith('.jsx') || file.endsWith('.js')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let originalContent = content;
      
      // If depth == 3 (e.g. src/boda/pages/Login.jsx)
      // Original was depth 2 (src/pages/Login.jsx)
      // So every import starting with '../' that refers to root src/ (firebase, hooks, context) needs to be '../../'
      // If the import refers to components/ or layouts/ which are now moved, it might be fine if they were moved together.
      
      // A better way is just to see if it starts with '.' and try to resolve it. If it fails, add '../'.
      // But let's just do a manual replace for the most common ones.
      
      // In depth 3 (src/boda/pages/):
      if (depth === 3) {
         content = content.replace(/from '\.\.\/firebase/g, "from '../../firebase");
         content = content.replace(/from '\.\.\/context/g, "from '../../context");
         content = content.replace(/from '\.\.\/hooks/g, "from '../../hooks");
      }
      // In depth 4 (src/boda/components/admin/):
      if (depth === 4) {
         content = content.replace(/from '\.\.\/\.\.\/firebase/g, "from '../../../firebase");
         content = content.replace(/from '\.\.\/\.\.\/context/g, "from '../../../context");
         content = content.replace(/from '\.\.\/\.\.\/hooks/g, "from '../../../hooks");
      }
      
      if (content !== originalContent) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log('Fixed ' + fullPath);
      }
    }
  }
}

processDir(path.join(__dirname, 'src', 'boda'), 2);
processDir(path.join(__dirname, 'src', 'nere'), 2);
processDir(path.join(__dirname, 'src', 'catorceseis'), 2);
