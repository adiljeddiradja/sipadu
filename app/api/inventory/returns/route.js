import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';
import { createReturn, createTransaction } from '@/lib/models/inventory';

export async function GET(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const transactionId = searchParams.get('transactionId');

        let sql = 'SELECT * FROM inv_returns WHERE 1=1';
        const params = [];

        if (transactionId) {
            sql += ' AND original_transaction_id = ?';
            params.push(transactionId);
        }

        sql += ' ORDER BY created_at DESC';

        const returns = await query(sql, params);

        return NextResponse.json({ returns });

    } catch (error) {
        console.error('Get returns error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch returns' },
            { status: 500 }
        );
    }
}

export async function POST(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // User allowed to create returns
        // if (session.user.role === 'user') {
        //     return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        // }

        const body = await request.json();

        // Create a return transaction
        const result = await createTransaction({
            employeeId: body.employeeId,
            transactionType: 'return',
            notes: body.reason || 'Pengembalian barang',
            operatorId: session.user.id
        }, body.items);

        // Record each return in inv_returns table
        for (const item of body.items) {
            await createReturn({
                originalTransactionId: body.originalTransactionId,
                employeeId: body.employeeId,
                itemId: item.itemId,
                quantityReturned: item.quantity,
                reason: body.reason || 'Pengembalian barang',
                operatorId: session.user.id
            });
        }

        return NextResponse.json({
            success: true,
            returnNumber: result.transactionNumber,
            message: 'Return processed successfully'
        });

    } catch (error) {
        console.error('Return error:', error);
        return NextResponse.json(
            { error: 'Failed to process return: ' + error.message },
            { status: 500 }
        );
    }
}
