import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getItems, createItem, generateItemCode } from '@/lib/models/lostFound';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export async function GET(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const filters = {
            status: searchParams.get('status'),
            categoryId: searchParams.get('categoryId'),
            search: searchParams.get('search')
        };

        const items = await getItems(filters);

        return NextResponse.json({ items });

    } catch (error) {
        console.error('Get items error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch items' },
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

        // User allowed to register items
        // if (session.user.role === 'user') {
        //     return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        // }

        const formData = await request.formData();

        // Generate unique item code
        const itemCode = await generateItemCode();

        // Handle photo uploads
        const photos = formData.getAll('photos');
        const photoUrls = [];

        if (photos && photos.length > 0) {
            const uploadDir = join(process.cwd(), 'public', 'uploads', 'lost-found');

            if (!existsSync(uploadDir)) {
                await mkdir(uploadDir, { recursive: true });
            }

            for (const photo of photos) {
                if (photo.size > 0) {
                    const bytes = await photo.arrayBuffer();
                    const buffer = Buffer.from(bytes);

                    const filename = `${itemCode}_${Date.now()}_${photo.name}`;
                    const filepath = join(uploadDir, filename);

                    await writeFile(filepath, buffer);
                    photoUrls.push(`/uploads/lost-found/${filename}`);
                }
            }
        }

        const itemData = {
            itemCode,
            itemName: formData.get('itemName'),
            categoryId: parseInt(formData.get('categoryId')),
            foundLocation: formData.get('foundLocation'),
            storageLocationId: formData.get('storageLocationId') ? parseInt(formData.get('storageLocationId')) : null,
            description: formData.get('description'),
            finderName: formData.get('finderName'),
            finderPhone: formData.get('finderPhone'),
            photoUrls: photoUrls.length > 0 ? JSON.stringify(photoUrls) : null,
            registeredBy: session.user.id
        };

        const itemId = await createItem(itemData);

        return NextResponse.json({
            success: true,
            itemId,
            itemCode,
            message: 'Item registered successfully'
        });

    } catch (error) {
        console.error('Create item error:', error);
        return NextResponse.json(
            { error: 'Failed to create item' },
            { status: 500 }
        );
    }
}
