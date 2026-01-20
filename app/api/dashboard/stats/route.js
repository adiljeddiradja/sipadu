import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Import models dynamically to avoid circular dependencies if any
        const { getStats: getInventoryStats } = await import('@/lib/models/inventory');
        const { getStats: getLostFoundStats } = await import('@/lib/models/lostFound');
        const { getStats: getDocumentStats } = await import('@/lib/models/document'); // Assuming this exists or we use raw query for docs

        // Get Documents stats (Raw query for now if model doesn't have it)
        const [documentsTotal] = await query('SELECT COUNT(*) as total FROM documents WHERE is_archived = FALSE');
        const [documentsArchived] = await query('SELECT COUNT(*) as total FROM documents WHERE is_archived = TRUE');

        // Get Stats from Models
        const inventoryStats = await getInventoryStats();
        const lostFoundStats = await getLostFoundStats();

        return NextResponse.json({
            documents: {
                total: documentsTotal[0]?.total || 0,
                archived: documentsArchived[0]?.total || 0
            },
            lostFound: lostFoundStats,
            inventory: inventoryStats
        });

    } catch (error) {
        console.error('Dashboard stats error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch stats' },
            { status: 500 }
        );
    }
}
