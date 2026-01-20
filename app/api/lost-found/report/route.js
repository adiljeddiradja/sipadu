import { query } from '@/lib/db';
import { requireAuth, PERMISSIONS } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET(request) {
    const { session, error, status } = await requireAuth(PERMISSIONS.MANAGE_DOCUMENTS);
    if (error) {
        return NextResponse.json({ error }, { status });
    }

    try {
        const { searchParams } = new URL(request.url);
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        if (!startDate || !endDate) {
            return NextResponse.json({ error: 'Start date and end date are required' }, { status: 400 });
        }

        // Add time to dates to cover the full day
        const startDateTime = `${startDate} 00:00:00`;
        const endDateTime = `${endDate} 23:59:59`;

        // 1. Found Items (Masuk)
        const foundItems = await query(`
            SELECT 
                i.*, 
                c.name as category_name, 
                l.name as location_name 
            FROM lnf_items i
            LEFT JOIN lnf_categories c ON i.category_id = c.id
            LEFT JOIN lnf_locations l ON i.storage_location_id = l.id
            WHERE i.created_at BETWEEN ? AND ?
            ORDER BY i.created_at DESC
        `, [startDateTime, endDateTime]);

        // 2. Claimed Items (Keluar)
        const claimedItems = await query(`
             SELECT 
                i.*, 
                c.name as category_name, 
                l.name as location_name 
            FROM lnf_items i
            LEFT JOIN lnf_categories c ON i.category_id = c.id
            LEFT JOIN lnf_locations l ON i.storage_location_id = l.id
            WHERE i.status = 'claimed' 
            AND i.claimed_at BETWEEN ? AND ?
            ORDER BY i.claimed_at DESC
        `, [startDateTime, endDateTime]);

        return NextResponse.json({
            foundItems,
            claimedItems,
            summary: {
                totalFound: foundItems.length,
                totalClaimed: claimedItems.length
            }
        });

    } catch (err) {
        console.error('Report API Error:', err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
