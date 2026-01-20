const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function checkUsers() {
    let connection;
    try {
        console.log('Connecting to database...');
        // console.log('Host:', process.env.DB_HOST); 

        connection = await mysql.createConnection({
            host: process.env.DB_HOST === 'localhost' ? '127.0.0.1' : process.env.DB_HOST,
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'panduan_kinerja_db'
        });

        console.log('Connected.');

        const [rows] = await connection.query('SELECT id, username, full_name, role, email FROM users');

        console.log(`\nTotal Users: ${rows.length}\n`);
        console.log(JSON.stringify(rows, null, 2));

    } catch (error) {
        console.error('Error Details:', error);
    } finally {
        if (connection) await connection.end();
    }
}

checkUsers();
