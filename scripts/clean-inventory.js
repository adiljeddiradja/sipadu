const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../.env' });

async function cleanInventoryData() {
    let connection;

    try {
        // Create database connection
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'panduan_kinerja_db',
            multipleStatements: true
        });

        console.log('✅ Connected to database');

        // Add status column if not exists
        console.log('\n📝 Adding status column to inv_transactions...');
        await connection.query(`
            ALTER TABLE inv_transactions 
            ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT NULL
        `);
        console.log('✅ Status column added/verified');

        // Disable foreign key checks
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');

        // Clear transaction items
        console.log('\n🗑️  Clearing transaction items...');
        await connection.query('TRUNCATE TABLE inv_transaction_items');
        console.log('✅ Transaction items cleared');

        // Clear transactions
        console.log('🗑️  Clearing transactions...');
        await connection.query('TRUNCATE TABLE inv_transactions');
        console.log('✅ Transactions cleared');

        // Clear returns
        console.log('🗑️  Clearing returns...');
        await connection.query('TRUNCATE TABLE inv_returns');
        console.log('✅ Returns cleared');

        // Clear stock corrections
        console.log('🗑️  Clearing stock corrections...');
        await connection.query('TRUNCATE TABLE inv_stock_corrections');
        console.log('✅ Stock corrections cleared');

        // Reset items stock to 0
        console.log('🗑️  Resetting item stocks to 0...');
        await connection.query('UPDATE inv_items SET stock_available = 0');
        console.log('✅ Item stocks reset');

        // Clear employees
        console.log('🗑️  Clearing employees...');
        await connection.query('TRUNCATE TABLE inv_employees');
        console.log('✅ Employees cleared');

        // Re-enable foreign key checks
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');

        // Show summary
        console.log('\n📊 Summary:');
        const [transactions] = await connection.query('SELECT COUNT(*) as count FROM inv_transactions');
        const [items] = await connection.query('SELECT COUNT(*) as count FROM inv_items');
        const [employees] = await connection.query('SELECT COUNT(*) as count FROM inv_employees');

        console.log(`   Transactions: ${transactions[0].count}`);
        console.log(`   Items: ${items[0].count}`);
        console.log(`   Employees: ${employees[0].count}`);

        console.log('\n✅ Inventory data cleaned successfully!');

    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
            console.log('\n🔌 Database connection closed');
        }
    }
}

// Run the cleanup
cleanInventoryData();
