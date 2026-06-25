const fs = require('fs');
const path = require('path');

function replaceInDir(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      replaceInDir(fullPath);
    } else if (fullPath.endsWith('.js') || fullPath.endsWith('.jsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // If it was in src/pages and is now in src/boda/pages
      // ../firebase -> ../../firebase
      content = content.replace(/from '\.\.\/firebase/g, "from '../../firebase");
      content = content.replace(/from "\.\.\/firebase/g, "from \"../../firebase");
      
      // Context might also be at root
      content = content.replace(/from '\.\.\/context/g, "from '../../context");
      content = content.replace(/from "\.\.\/context/g, "from \"../../context");

      // Check for assets
      content = content.replace(/from '\.\.\/assets/g, "from '../../assets");
      content = content.replace(/from "\.\.\/assets/g, "from \"../../assets");

      fs.writeFileSync(fullPath, content);
    }
  }
}

replaceInDir('src/boda');
replaceInDir('src/catorceseis');
replaceInDir('src/nere');
console.log("Fix done");
