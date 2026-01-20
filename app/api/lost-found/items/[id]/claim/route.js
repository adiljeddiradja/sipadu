import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getItemById, claimItem } from '@/lib/models/lostFound';
import { writeFile } from 'fs/promises';
import { join } from 'path';
import { existsSync, mkdirSync } from 'fs';

export async function POST(request, { params }) {
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = params;

        // Parse FormData
        const formData = await request.formData();
        const claimantName = formData.get('claimantName');
        const claimantPhone = formData.get('claimantPhone');
        const claimantIdType = formData.get('claimantIdType');
        const claimantIdNumber = formData.get('claimantIdNumber');
        const file = formData.get('handoverPhoto');

        // Verify item exists and is available
        const item = await getItemById(id);

        if (!item) {
            return NextResponse.json({ error: 'Item not found' }, { status: 404 });
        }

        if (item.status !== 'available') {
            return NextResponse.json({ error: 'Item already claimed' }, { status: 400 });
        }

        // Handle File Upload
        let handoverPhotoPath = null;
        if (file) {
            const buffer = Buffer.from(await file.arrayBuffer());
            const fileName = `handover_${id}_${Date.now()}_${file.name.replace(/\s+/g, '_')}`;

            // Ensure directory exists
            const uploadDir = join(process.cwd(), 'public/uploads/claims');
            if (!existsSync(uploadDir)) {
                mkdirSync(uploadDir, { recursive: true });
            }

            const filePath = join(uploadDir, fileName);
            await writeFile(filePath, buffer);
            handoverPhotoPath = `/uploads/claims/${fileName}`;
        }

        // Claim the item
        await claimItem(id, {
            claimantName,
            claimantPhone,
            claimantIdType,
            claimantIdNumber,
            handoverPhoto: handoverPhotoPath
        });

        return NextResponse.json({
            success: true,
            message: 'Item claimed successfully'
        });

    } catch (error) {
        console.error('Claim item error:', error);
        return NextResponse.json(
            { error: 'Failed to claim item' },
            { status: 500 }
        );
    }
}
