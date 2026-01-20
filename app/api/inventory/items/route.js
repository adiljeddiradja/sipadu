import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getAllItems, createItem, updateItem } from '@/lib/models/inventory';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const items = await getAllItems();
        return NextResponse.json({ items });

    } catch (error) {
        console.error('Get items error:', error);
        return NextResponse.json({ error: 'Failed to fetch items' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const body = await request.json();
        const itemId = await createItem(body);

        return NextResponse.json({ success: true, itemId });

    } catch (error) {
        console.error('Create item error:', error);
        return NextResponse.json({ error: 'Failed to create item' }, { status: 500 });
    }
}

export async function DELETE(request) {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
        return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Import dynamically to avoid circular dependency issues if any
        const { deleteItem } = await import('@/lib/models/inventory');
        await deleteItem(id);

        return NextResponse.json({ success: true, message: 'Item deleted successfully' });

    } catch (error) {
        console.error('Delete item error:', error);
        // Handle Foreign Key constraint error (code 1451)
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return NextResponse.json({ error: 'Barang tidak bisa dihapus karena sudah ada transaksi terkait. Nonaktifkan status barang jika ingin menyembunyikan.' }, { status: 400 });
        }
        return NextResponse.json({ error: 'Failed to delete item' }, { status: 500 });
    }
}

export async function PUT(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const body = await request.json();
        const { id, ...updateData } = body;

        if (!id) {
            return NextResponse.json({ error: 'Item ID is required' }, { status: 400 });
        }

        await updateItem(id, updateData);

        return NextResponse.json({ success: true, message: 'Item updated successfully' });

    } catch (error) {
        console.error('Update item error:', error);
        return NextResponse.json({ error: 'Failed to update item' }, { status: 500 });
    }
}
