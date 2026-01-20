import { query } from '../db';

export async function logAction(userId, action, documentId = null, details = null, ipAddress = null) {
    await query(
        'INSERT INTO audit_log (user_id, action, document_id, details, ip_address) VALUES (?, ?, ?, ?, ?)',
        [userId, action, documentId, details, ipAddress]
    );
}

export async function getAuditLogs(limit = 100, offset = 0) {
    return await query(
        `SELECT a.*, u.username, u.full_name, d.title as document_title
     FROM audit_log a
     JOIN users u ON a.user_id = u.id
     LEFT JOIN documents d ON a.document_id = d.id
     ORDER BY a.created_at DESC
     LIMIT ? OFFSET ?`,
        [limit, offset]
    );
}

export async function getAuditLogsByUser(userId, limit = 50) {
    return await query(
        `SELECT a.*, d.title as document_title
     FROM audit_log a
     LEFT JOIN documents d ON a.document_id = d.id
     WHERE a.user_id = ?
     ORDER BY a.created_at DESC
     LIMIT ?`,
        [userId, limit]
    );
}

export async function getAuditLogsByDocument(documentId, limit = 50) {
    return await query(
        `SELECT a.*, u.username, u.full_name
     FROM audit_log a
     JOIN users u ON a.user_id = u.id
     WHERE a.document_id = ?
     ORDER BY a.created_at DESC
     LIMIT ?`,
        [documentId, limit]
    );
}
