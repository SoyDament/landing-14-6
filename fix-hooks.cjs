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
      
      // In depth 3 (pages), change '../../hooks' back to '../hooks'
      if (depth === 3) {
         content = content.replace(/from '\.\.\/\.\.\/context/g, "from '../context");
         content = content.replace(/from '\.\.\/\.\.\/hooks/g, "from '../hooks");
         content = content.replace(/from '\.\.\/\.\.\/services/g, "from '../services");
         content = content.replace(/from '\.\.\/\.\.\/components/g, "from '../components");
      }
      // In depth 4 (components), change '../../../hooks' back to '../../hooks'
      if (depth === 4) {
         content = content.replace(/from '\.\.\/\.\.\/\.\.\/context/g, "from '../../context");
         content = content.replace(/from '\.\.\/\.\.\/\.\.\/hooks/g, "from '../../hooks");
         content = content.replace(/from '\.\.\/\.\.\/\.\.\/services/g, "from '../../services");
         content = content.replace(/from '\.\.\/\.\.\/\.\.\/components/g, "from '../../components");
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
