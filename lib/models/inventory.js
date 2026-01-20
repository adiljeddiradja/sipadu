import { query } from '../db';

// ============= EMPLOYEES =============
export async function getAllEmployees(activeOnly = false) {
    let sql = 'SELECT * FROM inv_employees';
    if (activeOnly) sql += " WHERE status = 'active'";
    sql += ' ORDER BY full_name';
    return await query(sql);
}

export async function createEmployee(data) {
    const result = await query(
        'INSERT INTO inv_employees (employee_code, full_name, department, status) VALUES (?, ?, ?, ?)',
        [data.employeeCode, data.fullName, data.department || null, data.status || 'active']
    );
    return result.insertId;
}

export async function updateEmployee(id, data) {
    const fields = [];
    const values = [];

    if (data.fullName) {
        fields.push('full_name = ?');
        values.push(data.fullName);
    }
    if (data.department !== undefined) {
        fields.push('department = ?');
        values.push(data.department);
    }
    if (data.status) {
        fields.push('status = ?');
        values.push(data.status);
    }

    if (fields.length === 0) return;

    values.push(id);
    await query(`UPDATE inv_employees SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function deleteEmployee(id) {
    await query('DELETE FROM inv_employees WHERE id = ?', [id]);
}

// ============= ITEMS =============
export async function getAllItems(activeOnly = false) {
    let sql = 'SELECT * FROM inv_items';
    if (activeOnly) sql += " WHERE status = 'active'";
    sql += ' ORDER BY item_name';
    return await query(sql);
}

export async function getItemById(id) {
    const items = await query('SELECT * FROM inv_items WHERE id = ?', [id]);
    return items[0];
}

export async function createItem(data) {
    let itemCode = data.itemCode;
    if (!itemCode) {
        itemCode = await generateItemCode();
    }

    const result = await query(
        'INSERT INTO inv_items (item_code, item_name, unit, stock_available, min_stock, status) VALUES (?, ?, ?, ?, ?, ?)',
        [itemCode, data.itemName, data.unit, data.stockAvailable || 0, data.minStock || 0, data.status || 'active']
    );
    return result.insertId;
}

export async function updateItem(id, data) {
    const fields = [];
    const values = [];

    if (data.itemName) {
        fields.push('item_name = ?');
        values.push(data.itemName);
    }
    if (data.unit) {
        fields.push('unit = ?');
        values.push(data.unit);
    }
    if (data.minStock !== undefined) {
        fields.push('min_stock = ?');
        values.push(data.minStock);
    }
    if (data.status) {
        fields.push('status = ?');
        values.push(data.status);
    }

    if (fields.length === 0) return;

    values.push(id);
    await query(`UPDATE inv_items SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function updateStock(itemId, newStock) {
    await query('UPDATE inv_items SET stock_available = ? WHERE id = ?', [newStock, itemId]);
}

export async function deleteItem(id) {
    await query('DELETE FROM inv_items WHERE id = ?', [id]);
}

// ============= TRANSACTIONS =============
export async function createTransaction(data, items) {
    const transactionNumber = await generateTransactionNumber();

    // Calculate total quantity (not just number of unique items)
    const totalQuantity = items.reduce((sum, item) => sum + parseInt(item.quantity), 0);

    const result = await query(
        'INSERT INTO inv_transactions (transaction_number, employee_id, total_items, transaction_type, notes, operator_id) VALUES (?, ?, ?, ?, ?, ?)',
        [
            transactionNumber,
            data.employeeId !== undefined ? data.employeeId : null,
            totalQuantity,
            data.transactionType || 'withdrawal',
            data.notes !== undefined ? data.notes : null,
            data.operatorId !== undefined ? data.operatorId : null
        ]
    );

    const transactionId = result.insertId;

    // Insert transaction items and update stock
    for (const item of items) {
        const currentItem = await getItemById(item.itemId);
        const stockBefore = currentItem.stock_available;

        let stockAfter;
        if (data.transactionType === 'return' || data.transactionType === 'stock-in') {
            // For returns and stock-in, add to stock
            stockAfter = stockBefore + item.quantity;
        } else {
            // For withdrawals, subtract from stock
            stockAfter = stockBefore - item.quantity;
        }

        await query(
            'INSERT INTO inv_transaction_items (transaction_id, item_id, quantity, stock_before, stock_after) VALUES (?, ?, ?, ?, ?)',
            [transactionId, item.itemId, item.quantity, stockBefore, stockAfter]
        );

        await updateStock(item.itemId, stockAfter);
    }

    return { transactionId, transactionNumber };
}

export async function getTransactions(filters = {}) {
    let sql = `
        SELECT 
            t.*,
            e.full_name as employee_name,
            e.employee_code,
            u.full_name as operator_name
        FROM inv_transactions t
        LEFT JOIN inv_employees e ON t.employee_id = e.id
        LEFT JOIN users u ON t.operator_id = u.id
        WHERE 1=1
    `;
    const params = [];

    if (filters.employeeId) {
        sql += ' AND t.employee_id = ?';
        params.push(filters.employeeId);
    }

    if (filters.transactionType) {
        sql += ' AND t.transaction_type = ?';
        params.push(filters.transactionType);
    }

    if (filters.startDate) {
        sql += ' AND DATE(t.created_at) >= ?';
        params.push(filters.startDate);
    }

    if (filters.endDate) {
        sql += ' AND DATE(t.created_at) <= ?';
        params.push(filters.endDate);
    }

    if (filters.excludeReturned) {
        sql += ' AND (t.status IS NULL OR t.status != ?)';
        params.push('returned');
    }

    sql += ' ORDER BY t.created_at DESC';

    return await query(sql, params);
}

export async function getTransactionById(id) {
    const [transaction] = await query(
        `SELECT 
            t.*,
            e.full_name as employee_name,
            e.employee_code,
            u.full_name as operator_name
        FROM inv_transactions t
        LEFT JOIN inv_employees e ON t.employee_id = e.id
        LEFT JOIN users u ON t.operator_id = u.id
        WHERE t.id = ?`,
        [id]
    );

    if (!transaction) return null;

    const items = await query(
        `SELECT 
            ti.*,
            i.item_name,
            i.unit
        FROM inv_transaction_items ti
        LEFT JOIN inv_items i ON ti.item_id = i.id
        WHERE ti.transaction_id = ?`,
        [id]
    );

    transaction.items = items;
    return transaction;
}

// ============= RETURNS =============
export async function createReturn(data) {
    const returnNumber = await generateReturnNumber();

    const result = await query(
        'INSERT INTO inv_returns (return_number, original_transaction_id, employee_id, item_id, quantity_returned, reason, operator_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [returnNumber, data.originalTransactionId, data.employeeId, data.itemId, data.quantityReturned, data.reason || null, data.operatorId]
    );

    // Update stock - add back the returned quantity
    const currentItem = await getItemById(data.itemId);
    const newStock = currentItem.stock_available + data.quantityReturned;
    await updateStock(data.itemId, newStock);

    return { returnId: result.insertId, returnNumber };
}

// ============= STOCK CORRECTIONS =============
export async function createStockCorrection(data) {
    const item = await getItemById(data.itemId);
    const stockBefore = item.stock_available;
    const adjustment = data.stockAfter - stockBefore;

    await query(
        'INSERT INTO inv_stock_corrections (item_id, stock_before, stock_after, adjustment, reason, admin_id) VALUES (?, ?, ?, ?, ?, ?)',
        [data.itemId, stockBefore, data.stockAfter, adjustment, data.reason, data.adminId]
    );

    await updateStock(data.itemId, data.stockAfter);
}

// ============= HELPERS =============
async function generateTransactionNumber() {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const prefix = `TRX${year}${month}`;

    const result = await query(
        'SELECT COUNT(*) as count FROM inv_transactions WHERE transaction_number LIKE ?',
        [`${prefix}%`]
    );
    const count = (result && result.length > 0 && result[0].count !== undefined) ? result[0].count : 0;
    const sequence = String(count + 1).padStart(5, '0');
    return `${prefix}${sequence}`;
}

async function generateReturnNumber() {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const prefix = `RET${year}${month}`;

    const result = await query(
        'SELECT COUNT(*) as count FROM inv_returns WHERE return_number LIKE ?',
        [`${prefix}%`]
    );
    const count = (result && result.length > 0 && result[0].count !== undefined) ? result[0].count : 0;
    const sequence = String(count + 1).padStart(5, '0');
    return `${prefix}${sequence}`;
}

async function generateItemCode() {
    const prefix = 'BRG';
    const result = await query(
        'SELECT item_code FROM inv_items WHERE item_code LIKE ? ORDER BY item_code DESC LIMIT 1',
        [`${prefix}%`]
    );

    let nextNum = 1;
    if (result && result.length > 0) {
        const lastCode = result[0].item_code;
        const numPart = lastCode.replace(prefix, '');
        if (!isNaN(numPart)) {
            nextNum = parseInt(numPart) + 1;
        }
    }

    return `${prefix}${String(nextNum).padStart(3, '0')}`;
}

// ============= STATISTICS =============
export async function getStats() {
    const itemsCount = await query("SELECT COUNT(*) as count FROM inv_items WHERE status = 'active'");
    const lowStock = await query("SELECT COUNT(*) as count FROM inv_items WHERE stock_available <= min_stock AND stock_available > 0 AND status = 'active'");
    const outOfStock = await query("SELECT COUNT(*) as count FROM inv_items WHERE stock_available = 0 AND status = 'active'");
    const todayTransactions = await query("SELECT COUNT(*) as count FROM inv_transactions WHERE DATE(created_at) = CURDATE()");

    return {
        items: (itemsCount && itemsCount[0]) ? itemsCount[0].count : 0,
        lowStock: (lowStock && lowStock[0]) ? lowStock[0].count : 0,
        outOfStock: (outOfStock && outOfStock[0]) ? outOfStock[0].count : 0,
        todayTransactions: (todayTransactions && todayTransactions[0]) ? todayTransactions[0].count : 0
    };
}
