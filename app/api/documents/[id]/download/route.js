import { NextResponse } from 'next/server';
import { requireAuth, createErrorResponse, createSuccessResponse, PERMISSIONS } from '@/lib/auth';
import { getDocumentById } from '@/lib/models/document';
import { readFile } from 'fs/promises';
import { existsSync } from 'fs';

export async function GET(request, { params }) {
    const authResult = await requireAuth(PERMISSIONS.VIEW_DOCUMENT);

    if (authResult.error) {
        return createErrorResponse(authResult.error, authResult.status);
    }

    try {
        const document = await getDocumentById(parseInt(params.id));

        if (!document) {
            return createErrorResponse('Dokumen tidak ditemukan', 404);
        }

        if (!existsSync(document.file_path)) {
            return createErrorResponse('File tidak ditemukan', 404);
        }

        const fileBuffer = await readFile(document.file_path);

        return new NextResponse(fileBuffer, {
            headers: {
                'Content-Type': 'application/octet-stream',
                'Content-Disposition': `attachment; filename="${document.file_name}"`,
            },
        });
    } catch (error) {
        console.error('Error downloading document:', error);
        return createErrorResponse('Gagal mendownload dokumen', 500);
    }
}
