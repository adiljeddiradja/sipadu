import { query } from '../db';

export async function createDocument(data) {
    const result = await query(
        `INSERT INTO documents (title, description, category_id, file_name, file_path, file_size, uploaded_by) 
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [data.title, data.description, data.categoryId, data.fileName, data.filePath, data.fileSize, data.uploadedBy]
    );
    return result.insertId;
}

export async function getAllDocuments(includeArchived = false) {
    const sql = includeArchived
        ? `SELECT d.*, c.name as category_name, c.slug as category_slug, u.full_name as uploader_name
       FROM documents d
       JOIN document_categories c ON d.category_id = c.id
       JOIN users u ON d.uploaded_by = u.id
       ORDER BY d.created_at DESC`
        : `SELECT d.*, c.name as category_name, c.slug as category_slug, u.full_name as uploader_name
       FROM documents d
       JOIN document_categories c ON d.category_id = c.id
       JOIN users u ON d.uploaded_by = u.id
       WHERE d.is_archived = FALSE
       ORDER BY d.created_at DESC`;

    return await query(sql);
}

export async function getDocumentsByCategory(categoryId, includeArchived = false) {
    const sql = includeArchived
        ? `SELECT d.*, c.name as category_name, c.slug as category_slug, u.full_name as uploader_name
       FROM documents d
       JOIN document_categories c ON d.category_id = c.id
       JOIN users u ON d.uploaded_by = u.id
       WHERE d.category_id = ?
       ORDER BY d.created_at DESC`
        : `SELECT d.*, c.name as category_name, c.slug as category_slug, u.full_name as uploader_name
       FROM documents d
       JOIN document_categories c ON d.category_id = c.id
       JOIN users u ON d.uploaded_by = u.id
       WHERE d.category_id = ? AND d.is_archived = FALSE
       ORDER BY d.created_at DESC`;

    return await query(sql, [categoryId]);
}

export async function getDocumentById(id) {
    const documents = await query(
        `SELECT d.*, c.name as category_name, c.slug as category_slug, u.full_name as uploader_name
     FROM documents d
     JOIN document_categories c ON d.category_id = c.id
     JOIN users u ON d.uploaded_by = u.id
     WHERE d.id = ?`,
        [id]
    );
    return documents[0];
}

export async function updateDocument(id, data) {
    const fields = [];
    const values = [];

    if (data.title) {
        fields.push('title = ?');
        values.push(data.title);
    }
    if (data.description !== undefined) {
        fields.push('description = ?');
        values.push(data.description);
    }
    if (data.categoryId) {
        fields.push('category_id = ?');
        values.push(data.categoryId);
    }

    if (fields.length === 0) return;

    values.push(id);
    await query(
        `UPDATE documents SET ${fields.join(', ')} WHERE id = ?`,
        values
    );
}

export async function archiveDocument(id, userId) {
    await query(
        'UPDATE documents SET is_archived = TRUE, archived_at = NOW(), archived_by = ? WHERE id = ?',
        [userId, id]
    );
}

export async function restoreDocument(id) {
    await query(
        'UPDATE documents SET is_archived = FALSE, archived_at = NULL, archived_by = NULL WHERE id = ?',
        [id]
    );
}

export async function deleteDocument(id) {
    await query('DELETE FROM documents WHERE id = ?', [id]);
}

export async function getArchivedDocuments() {
    return await query(
        `SELECT d.*, c.name as category_name, c.slug as category_slug, 
            u1.full_name as uploader_name, u2.full_name as archiver_name
     FROM documents d
     JOIN document_categories c ON d.category_id = c.id
     JOIN users u1 ON d.uploaded_by = u1.id
     LEFT JOIN users u2 ON d.archived_by = u2.id
     WHERE d.is_archived = TRUE
     ORDER BY d.archived_at DESC`
    );
}

export async function searchDocuments(searchTerm, categoryId = null, includeArchived = false) {
    let sql = `SELECT d.*, c.name as category_name, c.slug as category_slug, u.full_name as uploader_name
             FROM documents d
             JOIN document_categories c ON d.category_id = c.id
             JOIN users u ON d.uploaded_by = u.id
             WHERE (d.title LIKE ? OR d.description LIKE ?)`;

    const params = [`%${searchTerm}%`, `%${searchTerm}%`];

    if (!includeArchived) {
        sql += ' AND d.is_archived = FALSE';
    }

    if (categoryId) {
        sql += ' AND d.category_id = ?';
        params.push(categoryId);
    }

    sql += ' ORDER BY d.created_at DESC';

    return await query(sql, params);
}
