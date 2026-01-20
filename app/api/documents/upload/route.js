import { NextResponse } from 'next/server';
import { requireAuth, createErrorResponse, createSuccessResponse, PERMISSIONS } from '@/lib/auth';
import { createDocument } from '@/lib/models/document';
import { logAction } from '@/lib/models/auditLog';
import { writeFile } from 'fs/promises';
import path from 'path';

export async function POST(request) {
    const authResult = await requireAuth(PERMISSIONS.CREATE_DOCUMENT);

    if (authResult.error) {
        return createErrorResponse(authResult.error, authResult.status);
    }

    try {
        const formData = await request.formData();
        const title = formData.get('title');
        const description = formData.get('description');
        const categoryId = formData.get('categoryId');
        const file = formData.get('file');

        if (!title || !categoryId || !file) {
            return createErrorResponse('Title, kategori, dan file harus diisi');
        }

        // Save file
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const uploadDir = process.env.UPLOAD_DIR || './uploads';
        const timestamp = Date.now();
        const fileName = `${timestamp}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
        const filePath = path.join(uploadDir, fileName);

        await writeFile(filePath, buffer);

        // Create document record
        const documentId = await createDocument({
            title,
            description: description || '',
            categoryId: parseInt(categoryId),
            fileName: file.name,
            filePath,
            fileSize: file.size,
            uploadedBy: parseInt(authResult.session.user.id)
        });

        // Log action
        await logAction(
            parseInt(authResult.session.user.id),
            'CREATE_DOCUMENT',
            documentId,
            `Created document: ${title}`
        );

        return createSuccessResponse({
            message: 'Dokumen berhasil diupload',
            documentId
        }, 201);
    } catch (error) {
        console.error('Error uploading document:', error);
        return createErrorResponse('Gagal mengupload dokumen', 500);
    }
}
