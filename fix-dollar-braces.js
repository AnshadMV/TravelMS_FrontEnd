const fs = require('fs');
const path = require('path');

function processDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const full = path.join(dir, file);
        if (fs.statSync(full).isDirectory()) {
            processDir(full);
        } else if (full.endsWith('.ts')) {
            let content = fs.readFileSync(full, 'utf8');
            let original = content;

            // Fix import paths globally
            content = content.replace(/\.\.\/\.\.\/\.\.\/core\/services/g, '../../core/services');

            // Fix broken ${{ which caused template strings to evaluate object literals in TS
            content = content.replace(/\$\{\{/g, '$ {{');

            if (content !== original) {
                fs.writeFileSync(full, content);
                console.log('Fixed', full);
            }
        }
    }
}

processDir(path.join(__dirname, 'src', 'app'));
