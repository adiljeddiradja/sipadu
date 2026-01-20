const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../.env' });
// require('dotenv').config();

async function checkStructure() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'panduan_kinerja_db'
        });

        console.log('✅ Connected\n');

        const [rows] = await connection.query('DESCRIBE inv_transactions');
        console.log('inv_transactions structure:');
        console.table(rows);

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        if (connection) await connection.end();
    }
}

checkStructure();
