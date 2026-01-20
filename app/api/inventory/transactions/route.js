import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createTransaction, getTransactions } from '@/lib/models/inventory';

export async function GET(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const filters = {
            employeeId: searchParams.get('employeeId'),
            transactionType: searchParams.get('transactionType'),
            startDate: searchParams.get('startDate'),
            endDate: searchParams.get('endDate'),
            excludeReturned: searchParams.get('excludeReturned') === 'true'
        };

        const transactions = await getTransactions(filters);

        return NextResponse.json({ transactions });

    } catch (error) {
        console.error('Get transactions error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch transactions' },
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

        // User allowed to create transactions (requests)
        // if (session.user.role === 'user') {
        //     return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        // }

        const body = await request.json();

        const result = await createTransaction(
            {
                employeeId: body.employeeId,
                transactionType: body.transactionType || 'withdrawal',
                notes: body.notes,
                operatorId: session.user.id
            },
            body.items
        );

        return NextResponse.json({
            success: true,
            ...result,
            message: 'Transaction created successfully'
        });

    } catch (error) {
        console.error('Create transaction error:', error);
        return NextResponse.json(
            { error: 'Failed to create transaction: ' + error.message },
            { status: 500 }
        );
    }
}
