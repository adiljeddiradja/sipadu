// Comprehensive fix for all user deletion constraints
import mysql from 'mysql2/promise';
import 'dotenv/config';

async function fixAllConstraints() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'panduan_kinerja_db'
    });

    try {
        console.log('🔧 Fixing all foreign key constraints that block user deletion...\n');

        const constraintsToFix = [
            { table: 'inv_returns', column: 'operator_id', constraint: 'inv_returns_ibfk_4' },
            { table: 'inv_stock_corrections', column: 'admin_id', constraint: 'inv_stock_corrections_ibfk_2' },
            { table: 'inv_transactions', column: 'operator_id', constraint: 'inv_transactions_ibfk_2' },
            { table: 'lnf_items', column: 'registered_by', constraint: 'lnf_items_ibfk_3' }
        ];

        for (const item of constraintsToFix) {
            console.log(`📋 Processing ${item.table}.${item.column}...`);

            // Step 1: Drop the constraint
            console.log(`   🗑️  Dropping constraint ${item.constraint}...`);
            await connection.query(`ALTER TABLE ${item.table} DROP FOREIGN KEY ${item.constraint}`);

            // Step 2: Modify column to allow NULL
            console.log(`   🔧 Modifying ${item.column} to allow NULL...`);
            await connection.query(`ALTER TABLE ${item.table} MODIFY COLUMN ${item.column} INT NULL`);

            // Step 3: Re-add constraint with ON DELETE SET NULL
            console.log(`   ➕ Adding constraint with ON DELETE SET NULL...`);
            await connection.query(`
                ALTER TABLE ${item.table}
                ADD CONSTRAINT ${item.constraint}
                FOREIGN KEY (${item.column}) REFERENCES users(id) ON DELETE SET NULL
            `);

            console.log(`   ✅ Fixed ${item.table}.${item.column}\n`);
        }

        console.log('🎉 All constraints have been fixed!');
        console.log('\n📋 Verifying changes...\n');

        // Verify all changes
        const [constraints] = await connection.query(`
            SELECT 
                kcu.TABLE_NAME,
                kcu.COLUMN_NAME,
                kcu.CONSTRAINT_NAME,
                rc.DELETE_RULE
            FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE kcu
            JOIN INFORMATION_SCHEMA.REFERENTIAL_CONSTRAINTS rc 
                ON kcu.CONSTRAINT_NAME = rc.CONSTRAINT_NAME 
                AND kcu.CONSTRAINT_SCHEMA = rc.CONSTRAINT_SCHEMA
            WHERE kcu.REFERENCED_TABLE_NAME = 'users'
            AND kcu.CONSTRAINT_SCHEMA = ?
            ORDER BY kcu.TABLE_NAME, kcu.COLUMN_NAME
        `, [process.env.DB_NAME || 'panduan_kinerja_db']);

        console.log('Final status of all foreign keys referencing users:\n');
        constraints.forEach((c, i) => {
            const status = (c.DELETE_RULE === 'RESTRICT' || c.DELETE_RULE === 'NO ACTION') ? '❌' : '✅';
            console.log(`${i + 1}. ${status} ${c.TABLE_NAME}.${c.COLUMN_NAME} -> DELETE_RULE: ${c.DELETE_RULE}`);
        });

        const blockedCount = constraints.filter(c => c.DELETE_RULE === 'RESTRICT' || c.DELETE_RULE === 'NO ACTION').length;

        if (blockedCount === 0) {
            console.log('\n✨ Perfect! All constraints now allow user deletion!');
        } else {
            console.log(`\n⚠️  Warning: ${blockedCount} constraint(s) still block user deletion`);
        }

    } catch (error) {
        console.error('\n❌ Error:', error.message);
        throw error;
    } finally {
        await connection.end();
    }
}

fixAllConstraints()
    .then(() => {
        console.log('\n✅ Migration completed successfully!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('Migration failed!');
        process.exit(1);
    });
