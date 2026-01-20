import { NextResponse } from 'next/server';
import { requireAuth, createErrorResponse, createSuccessResponse, PERMISSIONS } from '@/lib/auth';
import { restoreDocument, getDocumentById } from '@/lib/models/document';
import { logAction } from '@/lib/models/auditLog';

export async function PUT(request, { params }) {
    const authResult = await requireAuth(PERMISSIONS.MANAGE_DOCUMENTS);

    if (authResult.error) {
        return createErrorResponse(authResult.error, authResult.status);
    }

    try {
        const id = parseInt(params.id);
        const document = await getDocumentById(id);

        if (!document) {
            return createErrorResponse('Dokumen tidak ditemukan', 404);
        }

        await restoreDocument(id);

        await logAction(
            parseInt(authResult.session.user.id),
            'RESTORE_DOCUMENT',
            id,
            `Restored document: ${document.title}`
        );

        return createSuccessResponse({ message: 'Dokumen berhasil dipulihkan' });
    } catch (error) {
        console.error('Error restoring document:', error);
        return createErrorResponse('Gagal memulihkan dokumen', 500);
    }
}
