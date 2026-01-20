// Migration Script: Update Foreign Key Constraint for User Deletion
// Run this script to update the database constraint

import mysql from 'mysql2/promise';
import 'dotenv/config';

async function migrate() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'panduan_kinerja_db'
    });

    try {
        console.log('🔄 Starting migration...');

        // Step 1: Get the current constraint name
        console.log('📋 Checking current foreign key constraint...');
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

        if (constraints.length === 0) {
            console.log('⚠️  No foreign key constraint found for uploaded_by column');
            return;
        }

        const constraintName = constraints[0].CONSTRAINT_NAME;
        const currentRule = constraints[0].DELETE_RULE;

        console.log(`   Constraint Name: ${constraintName}`);
        console.log(`   Current DELETE_RULE: ${currentRule}`);

        if (currentRule === 'SET NULL') {
            console.log('✅ Constraint already uses SET NULL. No migration needed.');
            return;
        }

        // Step 2: Drop the existing constraint
        console.log(`🗑️  Dropping constraint: ${constraintName}...`);
        await connection.query(`ALTER TABLE documents DROP FOREIGN KEY ${constraintName}`);
        console.log('   ✓ Constraint dropped');

        // Step 3: Modify the column to allow NULL values
        console.log('🔧 Modifying uploaded_by column to allow NULL...');
        await connection.query(`ALTER TABLE documents MODIFY uploaded_by INT NULL`);
        console.log('   ✓ Column modified');

        // Step 4: Add new constraint with ON DELETE SET NULL
        console.log('➕ Adding new constraint with ON DELETE SET NULL...');
        await connection.query(`
            ALTER TABLE documents
            ADD CONSTRAINT ${constraintName}
            FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
        `);
        console.log('   ✓ New constraint added');

        // Step 5: Verify the change
        console.log('🔍 Verifying migration...');
        const [newConstraints] = await connection.query(`
            SELECT kcu.CONSTRAINT_NAME, rc.DELETE_RULE
            FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE kcu
            JOIN INFORMATION_SCHEMA.REFERENTIAL_CONSTRAINTS rc 
                ON kcu.CONSTRAINT_NAME = rc.CONSTRAINT_NAME 
                AND kcu.CONSTRAINT_SCHEMA = rc.CONSTRAINT_SCHEMA
            WHERE kcu.TABLE_NAME = 'documents' 
            AND kcu.COLUMN_NAME = 'uploaded_by'
            AND kcu.CONSTRAINT_SCHEMA = ?
        `, [process.env.DB_NAME || 'panduan_kinerja_db']);

        if (newConstraints[0].DELETE_RULE === 'SET NULL') {
            console.log('✅ Migration completed successfully!');
            console.log(`   DELETE_RULE is now: ${newConstraints[0].DELETE_RULE}`);
        } else {
            console.log('❌ Migration verification failed!');
            console.log(`   Expected DELETE_RULE: SET NULL`);
            console.log(`   Actual DELETE_RULE: ${newConstraints[0].DELETE_RULE}`);
        }

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        throw error;
    } finally {
        await connection.end();
    }
}

// Run migration
migrate()
    .then(() => {
        console.log('\n✨ Done!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n💥 Error:', error);
        process.exit(1);
    });
