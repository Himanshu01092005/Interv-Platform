const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'client', 'src');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(filePath));
        } else if (filePath.endsWith('.js') || filePath.endsWith('.jsx')) {
            results.push(filePath);
        }
    });
    return results;
}

const files = walk(srcDir);
let modifiedCount = 0;

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;

    // 1. Replace single/double quoted urls: 'http://localhost:5000/api/...' -> `${import.meta.env.VITE_API_URL}/...`
    content = content.replace(/['"]http:\/\/localhost:5000\/api([^'"]*)['"]/g, '`${import.meta.env.VITE_API_URL}$1`');

    // 2. Replace already backticked ones: `http://localhost:5000/api/...`
    // Within an existing backtick, http://localhost:5000/api should just become ${import.meta.env.VITE_API_URL}
    content = content.replace(/http:\/\/localhost:5000\/api/g, '${import.meta.env.VITE_API_URL}');

    // 3. For the AI-engine if exist in frontend (port 8000)
    // content = content.replace(/['"]http:\/\/localhost:8000([^'"]*)['"]/g, '`${import.meta.env.VITE_AI_URL}$1`');
    content = content.replace(/['"]http:\/\/localhost:8000([^'"]*)['"]/g, '`${import.meta.env.VITE_AI_URL}$1`');
    content = content.replace(/http:\/\/localhost:8000/g, '${import.meta.env.VITE_AI_URL}');

    if (content !== original) {
        fs.writeFileSync(file, content, 'utf8');
        console.log(`Updated: ${file}`);
        modifiedCount++;
    }
});

console.log(`Total files modified: ${modifiedCount}`);
