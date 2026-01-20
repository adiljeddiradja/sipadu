// Patch script to fix query result handling issues
const fs = require('fs');
const path = require('path');

console.log('🔧 Applying fixes to model files...\n');

// Fix inventory.js
const inventoryPath = path.join(__dirname, '..', 'lib', 'models', 'inventory.js');
let inventoryContent = fs.readFileSync(inventoryPath, 'utf8');

// Fix generateTransactionNumber
inventoryContent = inventoryContent.replace(
    /const \[result\] = await query\(\s*'SELECT COUNT\(\*\) as count FROM inv_transactions WHERE transaction_number LIKE \?',\s*\[`\$\{prefix\}%`\]\s*\);\s*const sequence = String\(result\[0\]\.count \+ 1\)\.padStart\(5, '0'\);/,
    `const result = await query(
        'SELECT COUNT(*) as count FROM inv_transactions WHERE transaction_number LIKE ?',
        [\`\${prefix}%\`]
    );
    const count = (result && result.length > 0 && result[0].count !== undefined) ? result[0].count : 0;
    const sequence = String(count + 1).padStart(5, '0');`
);

// Fix generateReturnNumber
inventoryContent = inventoryContent.replace(
    /const \[result\] = await query\(\s*'SELECT COUNT\(\*\) as count FROM inv_returns WHERE return_number LIKE \?',\s*\[`\$\{prefix\}%`\]\s*\);\s*const sequence = String\(result\[0\]\.count \+ 1\)\.padStart\(5, '0'\);/,
    `const result = await query(
        'SELECT COUNT(*) as count FROM inv_returns WHERE return_number LIKE ?',
        [\`\${prefix}%\`]
    );
    const count = (result && result.length > 0 && result[0].count !== undefined) ? result[0].count : 0;
    const sequence = String(count + 1).padStart(5, '0');`
);

fs.writeFileSync(inventoryPath, inventoryContent);
console.log('✅ Fixed inventory.js');

// Fix lostFound.js
const lostFoundPath = path.join(__dirname, '..', 'lib', 'models', 'lostFound.js');
let lostFoundContent = fs.readFileSync(lostFoundPath, 'utf8');

// Fix generateItemCode
lostFoundContent = lostFoundContent.replace(
    /const \[result\] = await query\(\s*'SELECT COUNT\(\*\) as count FROM lnf_items WHERE item_code LIKE \?',\s*\[`\$\{prefix\}%`\]\s*\);\s*const sequence = String\(result\[0\]\.count \+ 1\)\.padStart\(4, '0'\);/,
    `const result = await query(
        'SELECT COUNT(*) as count FROM lnf_items WHERE item_code LIKE ?',
        [\`\${prefix}%\`]
    );
    const count = (result && result.length > 0 && result[0].count !== undefined) ? result[0].count : 0;
    const sequence = String(count + 1).padStart(4, '0');`
);

fs.writeFileSync(lostFoundPath, lostFoundContent);
console.log('✅ Fixed lostFound.js');

console.log('\n✅ All fixes applied successfully!');
console.log('\nPlease restart the dev server for changes to take effect:');
console.log('  npm run dev');
