const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../.env' });

async function updateAuthSchema() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'panduan_kinerja_db'
        });

        console.log('✅ Connected to database');

        // 1. Add email column
        console.log('📝 Adding email column...');
        try {
            await connection.query('ALTER TABLE users ADD COLUMN email VARCHAR(100) DEFAULT NULL AFTER full_name');
            // If username is actually the email in this system (often the case), we might just use username. 
            // But user specifically asked for "email sent", and existing username might be just "admin". 
            // Safer to add a specific email column.
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('   Column email already exists.');
            } else {
                throw err;
            }
        }

        // 2. Add reset_token
        console.log('📝 Adding reset_token column...');
        try {
            await connection.query('ALTER TABLE users ADD COLUMN reset_token VARCHAR(6) DEFAULT NULL');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('   Column reset_token already exists.');
            } else {
                throw err;
            }
        }

        // 3. Add reset_token_expiry
        console.log('📝 Adding reset_token_expiry column...');
        try {
            await connection.query('ALTER TABLE users ADD COLUMN reset_token_expiry DATETIME DEFAULT NULL');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('   Column reset_token_expiry already exists.');
            } else {
                throw err;
            }
        }

        console.log('✅ Schema updated successfully for Auth features!');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        if (connection) await connection.end();
    }
}

updateAuthSchema();
