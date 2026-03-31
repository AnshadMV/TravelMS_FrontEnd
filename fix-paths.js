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

            // Fix import paths
            content = content.replace(/\.\.\/\.\.\/\.\.\/core\/services/g, '../../core/services');

            // Fix broken template string in subscriptions.ts caused by my previous script
            if (full.endsWith('subscriptions.ts') || full.endsWith('platform-users.ts') || full.endsWith('dashboard.ts') || full.endsWith('tenants.ts') || full.endsWith('permissions.ts') || full.endsWith('role-permissions.ts') || full.endsWith('default-permissions.ts')) {
                // If there are string interpolations inside HTML templates that got turned into invalid TS:
                // I had: ${p.priceMonthly} that became ${{p.priceMonthly}} because it was originally \${{p.priceMonthly}}
                // Wait, it says: ${{ p, : .priceMonthly }} ? That's super malformed TS! I need to just use standard find and replace.
                // It was originally: \${{p.priceMonthly}}
                // After my script: ${{p.priceMonthly}}
                // The correct Angular syntax is: \${{p.priceMonthly}} or just \${{p.priceMonthly}} ! Wait!
                // Ah, my original string had: \${{p.priceMonthly}}
                // So my node script replaced \${ with ${ which resulted in ${{p.priceMonthly}}
            }

            if (content !== original) {
                fs.writeFileSync(full, content);
            }
        }
    }
}

processDir(path.join(__dirname, 'src', 'app'));
