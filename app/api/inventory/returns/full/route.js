import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getTransactionById, createTransaction } from '@/lib/models/inventory';
import { query } from '@/lib/db';

export async function POST(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // User allowed to create full returns
        // if (session.user.role === 'user') {
        //     return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        // }

        if (!session.user.id) {
            return NextResponse.json({ error: 'Session invalid: User ID missing. Please relogin.' }, { status: 401 });
        }

        const body = await request.json();

        // Get original transaction
        const originalTransaction = await getTransactionById(body.transactionId);

        if (!originalTransaction) {
            return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
        }

        // Create return transaction with all items
        const returnItems = originalTransaction.items.map(item => ({
            itemId: item.item_id,
            quantity: item.quantity
        }));

        const result = await createTransaction({
            employeeId: originalTransaction.employee_id,
            transactionType: 'return',
            notes: body.reason || `Pengembalian dari ${originalTransaction.transaction_number}`,
            operatorId: session.user.id,
            originalTransactionId: body.transactionId
        }, returnItems);

        // Mark original transaction as returned
        await query(
            'UPDATE inv_transactions SET status = ? WHERE id = ?',
            ['returned', body.transactionId]
        );

        return NextResponse.json({
            success: true,
            returnNumber: result.transactionNumber,
            message: 'Full return processed successfully'
        });

    } catch (error) {
        console.error('Return error:', error);
        return NextResponse.json(
            { error: 'Failed to process return: ' + error.message },
            { status: 500 }
        );
    }
}
