const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function deleteUser() {
    const targetUsername = '200111172025061002';
    let connection;

    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log(`🔍 Checking user: ${targetUsername}...`);

        // 1. Find the target user
        const [users] = await connection.query('SELECT * FROM users WHERE username = ?', [targetUsername]);

        if (users.length === 0) {
            console.log('❌ User not found!');
            return;
        }

        const userId = users[0].id;
        console.log(`👤 User found: ${users[0].full_name} (ID: ${userId})`);

        // 2. Find admin user to inherit data
        const [admins] = await connection.query('SELECT id FROM users WHERE username = "admin"');
        const adminId = admins.length > 0 ? admins[0].id : 1;

        if (adminId === userId) {
            console.log('❌ Cannot delete admin user!');
            return;
        }

        // 3. Reassign Documents
        console.log(`🔄 Reassigning documents to admin (ID: ${adminId})...`);
        try {
            const [docs] = await connection.execute('UPDATE documents SET uploaded_by = ? WHERE uploaded_by = ?', [adminId, userId]);
            console.log(`   -> Reassigned ${docs.affectedRows} documents.`);
        } catch (e) {
            console.log(`   -> Note (Docs): ${e.message}`);
        }

        // 4. Reassign Inventory Transactions
        console.log(`🔄 Reassigning inventory transactions to admin...`);
        try {
            const [trans] = await connection.execute('UPDATE inv_transactions SET operator_id = ? WHERE operator_id = ?', [adminId, userId]);
            console.log(`   -> Reassigned ${trans.affectedRows} transactions.`);
        } catch (e) {
            console.log(`   -> Note (InvTrans): ${e.message}`);
        }

        // 5. Reassign Inventory Returns
        console.log(`🔄 Reassigning inventory returns to admin...`);
        try {
            const [returns] = await connection.execute('UPDATE inv_returns SET operator_id = ? WHERE operator_id = ?', [adminId, userId]);
            console.log(`   -> Reassigned ${returns.affectedRows} returns.`);
        } catch (e) {
            console.log(`   -> Note (InvRet): ${e.message}`);
        }

        // 6. Reassign Lost & Found Items (Registered By)
        console.log(`🔄 Reassigning Lost & Found items (Registered By) to admin...`);
        try {
            const [lnfReg] = await connection.execute('UPDATE lnf_items SET registered_by = ? WHERE registered_by = ?', [adminId, userId]);
            console.log(`   -> Reassigned ${lnfReg.affectedRows} items.`);
        } catch (e) {
            console.log(`   -> Note (LnF Reg): ${e.message}`);
        }

        // 7. Reassign Lost & Found Items (Claimed By - if applicable)
        // Some schemas use claimed_by_user_id, others use text. We try user_id just in case.
        try {
            // Check if column exists first or just try update and catch
            const [lnfClaim] = await connection.execute('UPDATE lnf_items SET claimed_by_user_id = ? WHERE claimed_by_user_id = ?', [adminId, userId]);
            console.log(`   -> Reassigned ${lnfClaim.affectedRows} claimed items.`);
        } catch (e) {
            // likely column missing or different name, ignore silently as it wasn't the blocker
        }

        // 8. Delete user
        console.log('🗑️  Deleting user...');
        await connection.query('DELETE FROM users WHERE id = ?', [userId]);

        console.log('✅ User deleted successfully!');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        if (connection) await connection.end();
    }
}

deleteUser();
