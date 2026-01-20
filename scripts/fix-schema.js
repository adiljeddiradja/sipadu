const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../.env' }); // Adjust path if running from scripts/

async function fixDatabaseSchema() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'panduan_kinerja_db'
        });

        console.log('✅ Connected to database');

        // 1. Modify employee_id to allow NULL (for stock-in)
        console.log('📝 Modifying employee_id to be nullable...');
        await connection.query('ALTER TABLE inv_transactions MODIFY employee_id INT(11) NULL');

        // 2. Modify transaction_type to be VARCHAR to be flexible (support 'stock-in')
        console.log('📝 Modifying transaction_type to VARCHAR(50)...');
        await connection.query('ALTER TABLE inv_transactions MODIFY transaction_type VARCHAR(50) NOT NULL');

        // 3. Modify status to be VARCHAR(50) just in case
        console.log('📝 Modifying status to VARCHAR(50)...');
        await connection.query('ALTER TABLE inv_transactions MODIFY status VARCHAR(50) DEFAULT NULL');

        console.log('✅ Schema fixed successfully!');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        if (connection) await connection.end();
    }
}

fixDatabaseSchema();
