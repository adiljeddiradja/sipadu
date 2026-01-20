import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createStockCorrection } from '@/lib/models/inventory';

export async function POST(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const body = await request.json();

        await createStockCorrection({
            itemId: body.itemId,
            stockAfter: body.newStock,
            reason: body.reason,
            adminId: session.user.id
        });

        return NextResponse.json({ success: true, message: 'Stock adjusted successfully' });

    } catch (error) {
        console.error('Stock adjustment error:', error);
        return NextResponse.json(
            { error: 'Failed to adjust stock' },
            { status: 500 }
        );
    }
}
