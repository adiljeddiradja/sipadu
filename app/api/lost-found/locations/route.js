import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
    try {
        const locations = await query('SELECT * FROM lnf_locations ORDER BY name');
        return NextResponse.json({ locations });
    } catch (error) {
        console.error('Get locations error:', error);
        return NextResponse.json({ error: 'Failed to fetch locations' }, { status: 500 });
    }
}
