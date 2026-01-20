import { query } from '../db';

// Get all categories
export async function getAllCategories() {
    return await query('SELECT * FROM lnf_categories ORDER BY name');
}

// Get all storage locations
export async function getAllLocations() {
    return await query('SELECT * FROM lnf_locations ORDER BY name');
}

// Create new item
export async function createItem(data) {
    const {
        itemCode,
        itemName,
        categoryId,
        foundLocation,
        storageLocationId,
        description,
        finderName,
        finderPhone,
        photoUrls,
        registeredBy
    } = data;

    const result = await query(
        `INSERT INTO lnf_items (
            item_code, item_name, category_id, found_location, 
            storage_location_id, description, finder_name, finder_phone,
            photo_urls, registered_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            itemCode,
            itemName,
            categoryId,
            foundLocation,
            storageLocationId || null,
            description || null,
            finderName,
            finderPhone || null,
            photoUrls || null,
            registeredBy
        ]
    );

    return result.insertId;
}

// Get all items with filters
export async function getItems(filters = {}) {
    let sql = `
        SELECT 
            i.*,
            c.name as category_name,
            l.name as storage_location_name,
            u.full_name as registered_by_name
        FROM lnf_items i
        LEFT JOIN lnf_categories c ON i.category_id = c.id
        LEFT JOIN lnf_locations l ON i.storage_location_id = l.id
        LEFT JOIN users u ON i.registered_by = u.id
        WHERE 1=1
    `;
    const params = [];

    if (filters.status) {
        sql += ' AND i.status = ?';
        params.push(filters.status);
    }

    if (filters.categoryId) {
        sql += ' AND i.category_id = ?';
        params.push(filters.categoryId);
    }

    if (filters.search) {
        sql += ' AND (i.item_name LIKE ? OR i.item_code LIKE ? OR i.finder_name LIKE ?)';
        const searchTerm = `%${filters.search}%`;
        params.push(searchTerm, searchTerm, searchTerm);
    }

    sql += ' ORDER BY i.created_at DESC';

    return await query(sql, params);
}

// Get item by ID
export async function getItemById(id) {
    const items = await query(
        `SELECT 
            i.*,
            c.name as category_name,
            l.name as storage_location_name,
            u.full_name as registered_by_name
        FROM lnf_items i
        LEFT JOIN lnf_categories c ON i.category_id = c.id
        LEFT JOIN lnf_locations l ON i.storage_location_id = l.id
        LEFT JOIN users u ON i.registered_by = u.id
        WHERE i.id = ?`,
        [id]
    );
    return items[0];
}

// Get item by code
export async function getItemByCode(code) {
    const items = await query(
        `SELECT 
            i.*,
            c.name as category_name,
            l.name as storage_location_name
        FROM lnf_items i
        LEFT JOIN lnf_categories c ON i.category_id = c.id
        LEFT JOIN lnf_locations l ON i.storage_location_id = l.id
        WHERE i.item_code = ? AND i.status = 'available'`,
        [code]
    );
    return items[0];
}

// Update item
export async function updateItem(id, data) {
    const fields = [];
    const values = [];

    if (data.itemName !== undefined) {
        fields.push('item_name = ?');
        values.push(data.itemName);
    }
    if (data.categoryId !== undefined) {
        fields.push('category_id = ?');
        values.push(data.categoryId);
    }
    if (data.storageLocationId !== undefined) {
        fields.push('storage_location_id = ?');
        values.push(data.storageLocationId);
    }
    if (data.description !== undefined) {
        fields.push('description = ?');
        values.push(data.description);
    }

    if (fields.length === 0) return;

    values.push(id);
    await query(
        `UPDATE lnf_items SET ${fields.join(', ')} WHERE id = ?`,
        values
    );
}

// Claim item (check-out)
export async function claimItem(id, claimData) {
    const {
        claimantName,
        claimantPhone,
        claimantIdType,
        claimantIdNumber
    } = claimData;

    await query(
        `UPDATE lnf_items SET 
            status = 'claimed',
            claimed_at = NOW(),
            claimant_name = ?,
            claimant_phone = ?,
            claimant_id_type = ?,
            claimant_id_number = ?
        WHERE id = ?`,
        [claimantName, claimantPhone, claimantIdType, claimantIdNumber, id]
    );
}

// Generate unique item code
export async function generateItemCode() {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    const prefix = `LNF${year}${month}${day}`;

    const result = await query(
        'SELECT COUNT(*) as count FROM lnf_items WHERE item_code LIKE ?',
        [`${prefix}%`]
    );
    const count = (result && result.length > 0 && result[0].count !== undefined) ? result[0].count : 0;
    const sequence = String(count + 1).padStart(4, '0');
    return `${prefix}${sequence}`;
}

// Get statistics
export async function getStats() {
    const available = await query(
        "SELECT COUNT(*) as count FROM lnf_items WHERE status = 'available'"
    );
    const claimed = await query(
        "SELECT COUNT(*) as count FROM lnf_items WHERE status = 'claimed'"
    );
    const byCategory = await query(
        `SELECT c.name, COUNT(i.id) as count 
         FROM lnf_categories c
         LEFT JOIN lnf_items i ON c.id = i.category_id AND i.status = 'available'
         GROUP BY c.id, c.name`
    );

    return {
        available: (available && available[0]) ? available[0].count : 0,
        claimed: (claimed && claimed[0]) ? claimed[0].count : 0,
        byCategory: byCategory || []
    };
}
