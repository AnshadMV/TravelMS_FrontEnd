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

            // The literal write_to_file wrote the strings properly for some cases but escape characters exist contextually!
            // Wait, does it have literal backslash backtick? Let's check string indexOf.
            content = content.replace(/\\\${/g, '${');
            content = content.replace(/\\`/g, '`');

            if (content !== original) {
                fs.writeFileSync(full, content);
                console.log('Fixed', full);
            }
        }
    }
}

processDir(path.join(__dirname, 'src', 'app'));
