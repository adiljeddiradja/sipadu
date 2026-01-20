// Simple script to add the foreign key constraint
import mysql from 'mysql2/promise';
import 'dotenv/config';

async function addConstraint() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'panduan_kinerja_db'
    });

    try {
        console.log('➕ Adding foreign key constraint with ON DELETE SET NULL...');

        await connection.query(`
            ALTER TABLE documents
            ADD CONSTRAINT documents_ibfk_2
            FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
        `);

        console.log('✅ Constraint added successfully!');

        // Verify
        const [constraints] = await connection.query(`
            SELECT kcu.CONSTRAINT_NAME, rc.DELETE_RULE
            FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE kcu
            JOIN INFORMATION_SCHEMA.REFERENTIAL_CONSTRAINTS rc 
                ON kcu.CONSTRAINT_NAME = rc.CONSTRAINT_NAME 
                AND kcu.CONSTRAINT_SCHEMA = rc.CONSTRAINT_SCHEMA
            WHERE kcu.TABLE_NAME = 'documents' 
            AND kcu.COLUMN_NAME = 'uploaded_by'
            AND kcu.CONSTRAINT_SCHEMA = ?
        `, [process.env.DB_NAME || 'panduan_kinerja_db']);

        console.log('📋 Current constraint:', constraints[0]);

    } catch (error) {
        console.error('❌ Error:', error.message);
        throw error;
    } finally {
        await connection.end();
    }
}

addConstraint()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
