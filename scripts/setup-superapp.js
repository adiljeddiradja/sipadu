const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '../.env' });

async function setupSuperApp() {
    let connection;

    try {
        console.log('🚀 Setting up Super App database extensions...\n');

        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            multipleStatements: true
        });

        console.log('✓ Connected to database');

        // Read and execute schema
        const schemaPath = path.join(__dirname, '..', 'database', 'schema-superapp.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');

        await connection.query(schema);

        console.log('\n' + '='.repeat(60));
        console.log('✅ SUPER APP DATABASE SETUP COMPLETE!');
        console.log('='.repeat(60));
        console.log('\nModules Created:');
        console.log('  1. ✓ SIPADU ASN (existing)');
        console.log('  2. ✓ Lost and Found');
        console.log('  3. ✓ Inventory Management');
        console.log('\nTables Added:');
        console.log('  Lost and Found:');
        console.log('    - lnf_categories (6 default categories)');
        console.log('    - lnf_locations (6 default locations)');
        console.log('    - lnf_items');
        console.log('  Inventory Management:');
        console.log('    - inv_employees');
        console.log('    - inv_items');
        console.log('    - inv_transactions');
        console.log('    - inv_transaction_items');
        console.log('    - inv_returns');
        console.log('    - inv_stock_corrections');
        console.log('='.repeat(60) + '\n');

    } catch (error) {
        console.error('\n❌ Error:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

setupSuperApp();
