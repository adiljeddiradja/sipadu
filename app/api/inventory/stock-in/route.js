import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createTransaction, getItemById } from '@/lib/models/inventory';

export async function POST(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const body = await request.json();

        // Verify item exists
        const item = await getItemById(body.itemId);
        if (!item) {
            return NextResponse.json({ error: 'Item not found' }, { status: 404 });
        }

        // Create a stock-in transaction (no employee needed for stock-in)
        const result = await createTransaction({
            employeeId: null, // Stock-in doesn't need employee
            transactionType: 'stock-in',
            notes: body.notes || 'Barang masuk',
            operatorId: session.user.id
        }, [{
            itemId: body.itemId,
            quantity: body.quantity
        }]);

        return NextResponse.json({
            success: true,
            transactionId: result.transactionId,
            transactionNumber: result.transactionNumber,
            message: 'Stock-in recorded successfully'
        });

    } catch (error) {
        console.error('Stock-in error:', error);
        return NextResponse.json(
            { error: 'Failed to record stock-in' },
            { status: 500 }
        );
    }
}
