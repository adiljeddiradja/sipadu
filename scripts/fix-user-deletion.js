// Fix the uploaded_by column and add constraint
import mysql from 'mysql2/promise';
import 'dotenv/config';

async function fixDatabase() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'panduan_kinerja_db'
    });

    try {
        console.log('🔧 Step 1: Modifying uploaded_by column to allow NULL...');
        await connection.query(`
            ALTER TABLE documents 
            MODIFY COLUMN uploaded_by INT NULL
        `);
        console.log('   ✓ Column modified');

        // Verify column change
        const [columns] = await connection.query(`
            SHOW COLUMNS FROM documents WHERE Field = 'uploaded_by'
        `);
        console.log('   Column Null status:', columns[0].Null);

        console.log('\n➕ Step 2: Adding foreign key constraint...');
        await connection.query(`
            ALTER TABLE documents
            ADD CONSTRAINT documents_ibfk_2
            FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
        `);
        console.log('   ✓ Constraint added');

        // Verify constraint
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

        console.log('\n✅ Migration completed successfully!');
        console.log('   Constraint:', constraints[0].CONSTRAINT_NAME);
        console.log('   DELETE_RULE:', constraints[0].DELETE_RULE);

    } catch (error) {
        console.error('\n❌ Error:', error.message);
        throw error;
    } finally {
        await connection.end();
    }
}

fixDatabase()
    .then(() => {
        console.log('\n✨ Database is ready!');
        process.exit(0);
    })
    .catch(() => process.exit(1));
