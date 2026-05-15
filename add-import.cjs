const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

if (!code.includes('FileSearch,')) {
    code = code.replace('FileJson,', 'FileJson,\n  FileSearch,');
    fs.writeFileSync('src/App.tsx', code);
}
