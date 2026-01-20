// Check all foreign key constraints that reference users table
import mysql from 'mysql2/promise';
import 'dotenv/config';

async function checkAllConstraints() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'panduan_kinerja_db'
    });

    try {
        console.log('🔍 Checking ALL foreign keys that reference users table...\n');

        const [constraints] = await connection.query(`
            SELECT 
                kcu.TABLE_NAME,
                kcu.COLUMN_NAME,
                kcu.CONSTRAINT_NAME,
                rc.DELETE_RULE,
                rc.UPDATE_RULE
            FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE kcu
            JOIN INFORMATION_SCHEMA.REFERENTIAL_CONSTRAINTS rc 
                ON kcu.CONSTRAINT_NAME = rc.CONSTRAINT_NAME 
                AND kcu.CONSTRAINT_SCHEMA = rc.CONSTRAINT_SCHEMA
            WHERE kcu.REFERENCED_TABLE_NAME = 'users'
            AND kcu.CONSTRAINT_SCHEMA = ?
            ORDER BY kcu.TABLE_NAME, kcu.COLUMN_NAME
        `, [process.env.DB_NAME || 'panduan_kinerja_db']);

        console.log('Found', constraints.length, 'foreign keys referencing users:\n');

        constraints.forEach((constraint, index) => {
            console.log(`${index + 1}. Table: ${constraint.TABLE_NAME}`);
            console.log(`   Column: ${constraint.COLUMN_NAME}`);
            console.log(`   Constraint: ${constraint.CONSTRAINT_NAME}`);
            console.log(`   DELETE_RULE: ${constraint.DELETE_RULE}`);
            console.log(`   UPDATE_RULE: ${constraint.UPDATE_RULE}`);

            if (constraint.DELETE_RULE === 'RESTRICT' || constraint.DELETE_RULE === 'NO ACTION') {
                console.log('   ⚠️  This constraint will BLOCK user deletion!\n');
            } else {
                console.log('   ✓ This constraint allows user deletion\n');
            }
        });

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

checkAllConstraints();
