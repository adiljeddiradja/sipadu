// Check current database state
import mysql from 'mysql2/promise';
import 'dotenv/config';

async function checkState() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'panduan_kinerja_db'
    });

    try {
        // Check column definition
        console.log('📋 Checking uploaded_by column definition...');
        const [columns] = await connection.query(`
            SHOW COLUMNS FROM documents WHERE Field = 'uploaded_by'
        `);
        console.log('Column info:', columns[0]);

        // Check for existing constraints
        console.log('\n📋 Checking existing foreign keys...');
        const [constraints] = await connection.query(`
            SELECT 
                kcu.CONSTRAINT_NAME,
                kcu.COLUMN_NAME,
                kcu.REFERENCED_TABLE_NAME,
                kcu.REFERENCED_COLUMN_NAME,
                rc.DELETE_RULE
            FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE kcu
            LEFT JOIN INFORMATION_SCHEMA.REFERENTIAL_CONSTRAINTS rc 
                ON kcu.CONSTRAINT_NAME = rc.CONSTRAINT_NAME 
                AND kcu.CONSTRAINT_SCHEMA = rc.CONSTRAINT_SCHEMA
            WHERE kcu.TABLE_NAME = 'documents'
            AND kcu.TABLE_SCHEMA = ?
            AND kcu.REFERENCED_TABLE_NAME IS NOT NULL
        `, [process.env.DB_NAME || 'panduan_kinerja_db']);

        console.log('Foreign keys:', constraints);

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

checkState();
