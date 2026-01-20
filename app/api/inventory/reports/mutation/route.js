import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET(request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        if (!startDate || !endDate) {
            return NextResponse.json({ error: 'Date range required' }, { status: 400 });
        }

        // Adjust endDate to include the full day (23:59:59)
        const endDateTime = new Date(endDate);
        endDateTime.setHours(23, 59, 59, 999);
        const endDateTimeStr = endDateTime.toISOString().slice(0, 19).replace('T', ' ');

        const startDateTimeStr = new Date(startDate).toISOString().slice(0, 19).replace('T', ' ');

        // 1. Get all active items
        const items = await query(
            `SELECT id, item_code, item_name, unit, stock_available 
             FROM inv_items 
             WHERE status = 'active' 
             ORDER BY item_name ASC`
        );

        // 2. Get all transactions (to calculate historical stock)
        // We need transactions AFTER the endDate to calculate backward from current stock
        // AND transactions BETWEEN startDate and endDate for the report columns.
        // For simplicity, let's fetch ALL transactions for these items.
        // Optimization: In a large system, we would filter, but for now fetch all is safer for "Current Stock" logic.

        const transactions = await query(
            `SELECT t.transaction_type, t.created_at, ti.item_id, ti.quantity
             FROM inv_transactions t
             JOIN inv_transaction_items ti ON t.id = ti.transaction_id
             ORDER BY t.created_at DESC`
        );

        // 3. Process data
        const reportData = items.map(item => {
            const itemTrx = transactions.filter(t => t.item_id === item.id);

            // Current Stock (Now)
            let currentStock = item.stock_available;

            // Calculate Stock at End Date (Closing Stock)
            // Reverse transactions that happened AFTER endDate
            let closingStock = currentStock;

            itemTrx.filter(t => new Date(t.created_at) > endDateTime).forEach(t => {
                if (t.transaction_type === 'stock_in' || t.transaction_type === 'return') {
                    closingStock -= t.quantity; // Reverse In
                } else if (t.transaction_type === 'withdrawal') {
                    closingStock += t.quantity; // Reverse Out
                }
            });

            // Calculate Mutations within Period
            let totalIn = 0;
            let totalOut = 0;

            const periodTrx = itemTrx.filter(t => {
                const d = new Date(t.created_at);
                return d >= new Date(startDate) && d <= endDateTime;
            });

            periodTrx.forEach(t => {
                if (t.transaction_type === 'stock_in' || t.transaction_type === 'return') {
                    totalIn += t.quantity;
                } else if (t.transaction_type === 'withdrawal') {
                    totalOut += t.quantity;
                }
            });

            // Opening Stock = Closing Stock - Total In + Total Out
            // (Standard formula: Closing = Opening + In - Out => Opening = Closing - In + Out)
            const openingStock = closingStock - totalIn + totalOut;

            return {
                ...item,
                openingStock,
                totalIn,
                totalOut,
                closingStock
            };
        });

        return NextResponse.json({ report: reportData });

    } catch (error) {
        console.error('Mutation Report Error:', error);
        return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 });
    }
}
