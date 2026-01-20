import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET(request) {
    const { session, error, status } = await requireAuth();
    if (error) {
        return NextResponse.json({ error }, { status });
    }

    try {
        // 1. Inventory Top Items (Since categories don't exist yet)
        const inventoryByCat = await query(`
            SELECT item_name as name, stock_available as count
            FROM inv_items
            ORDER BY stock_available DESC
            LIMIT 10
        `);

        // 2. Lost & Found Status
        const lnfStatus = await query(`
            SELECT status, COUNT(*) as count
            FROM lnf_items
            GROUP BY status
        `);

        // 3. Document Readers (Top 5)
        const topDocs = await query(`
            SELECT d.title, COUNT(al.id) as read_count
            FROM documents d
            LEFT JOIN audit_log al ON d.id = al.document_id AND al.action = 'READ_DOCUMENT'
            GROUP BY d.id
            ORDER BY read_count DESC
            LIMIT 5
        `);

        return NextResponse.json({
            inventoryByCat,
            lnfStatus,
            topDocs
        });
    } catch (err) {
        console.error('Stats Error:', err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
