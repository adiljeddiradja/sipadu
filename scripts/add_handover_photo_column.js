const mysql = require('mysql2/promise');
require('dotenv').config({ path: '.env.local' });

async function migrate() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'panduan_kinerja_db'
    });

    try {
        console.log('Adding handover_photo column to lnf_items...');

        // Check if column exists
        const [columns] = await connection.execute(
            "SHOW COLUMNS FROM lnf_items LIKE 'handover_photo'"
        );

        if (columns.length === 0) {
            await connection.execute(
                "ALTER TABLE lnf_items ADD COLUMN handover_photo VARCHAR(255) AFTER claimant_id_number"
            );
            console.log('Column added successfully.');
        } else {
            console.log('Column already exists.');
        }

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await connection.end();
    }
}

migrate();
