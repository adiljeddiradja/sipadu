import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET(request) {
    const { session, error, status } = await requireAuth('admin');
    if (error) {
        return NextResponse.json({ error }, { status });
    }

    try {
        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');
        const offset = (page - 1) * limit;

        // Fetch logs with user details
        const logs = await query(
            `SELECT a.id, a.action, a.details, a.ip_address, a.created_at, 
                    u.username, u.full_name, u.role
             FROM audit_log a
             LEFT JOIN users u ON a.user_id = u.id
             ORDER BY a.created_at DESC
             LIMIT ? OFFSET ?`,
            [limit, offset]
        );

        // Count total
        const countResult = await query('SELECT COUNT(*) as total FROM audit_log');
        const total = countResult[0].total;

        return NextResponse.json({
            logs,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (err) {
        console.error('Audit Log Error:', err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
