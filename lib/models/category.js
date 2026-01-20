import { query } from '../db';

export async function getAllCategories() {
    return await query(
        'SELECT * FROM document_categories ORDER BY name'
    );
}

export async function getCategoryById(id) {
    const categories = await query(
        'SELECT * FROM document_categories WHERE id = ?',
        [id]
    );
    return categories[0];
}

export async function getCategoryBySlug(slug) {
    const categories = await query(
        'SELECT * FROM document_categories WHERE slug = ?',
        [slug]
    );
    return categories[0];
}
