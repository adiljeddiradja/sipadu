import { NextResponse } from 'next/server';
import { requireAuth, createErrorResponse, createSuccessResponse, PERMISSIONS } from '@/lib/auth';
import { getDocumentById, restoreDocument, deleteDocument } from '@/lib/models/document';
import { logAction } from '@/lib/models/auditLog';
import { unlink } from 'fs/promises';
import { existsSync } from 'fs';

export async function POST(request, { params }) {
    const authResult = await requireAuth(PERMISSIONS.MANAGE_ARCHIVE);

    if (authResult.error) {
        return createErrorResponse(authResult.error, authResult.status);
    }

    try {
        const document = await getDocumentById(parseInt(params.id));

        if (!document) {
            return createErrorResponse('Dokumen tidak ditemukan', 404);
        }

        if (!document.is_archived) {
            return createErrorResponse('Dokumen tidak dalam arsip', 400);
        }

        await restoreDocument(parseInt(params.id));

        await logAction(
            parseInt(authResult.session.user.id),
            'RESTORE_DOCUMENT',
            parseInt(params.id),
            `Restored document: ${document.title}`
        );

        return createSuccessResponse({ message: 'Dokumen berhasil direstore' });
    } catch (error) {
        console.error('Error restoring document:', error);
        return createErrorResponse('Gagal merestore dokumen', 500);
    }
}

export async function DELETE(request, { params }) {
    const authResult = await requireAuth(PERMISSIONS.MANAGE_ARCHIVE);

    if (authResult.error) {
        return createErrorResponse(authResult.error, authResult.status);
    }

    try {
        const document = await getDocumentById(parseInt(params.id));

        if (!document) {
            return createErrorResponse('Dokumen tidak ditemukan', 404);
        }

        // Delete physical file
        if (existsSync(document.file_path)) {
            await unlink(document.file_path);
        }

        // Delete from database
        await deleteDocument(parseInt(params.id));

        await logAction(
            parseInt(authResult.session.user.id),
            'PERMANENT_DELETE_DOCUMENT',
            null,
            `Permanently deleted document: ${document.title}`
        );

        return createSuccessResponse({ message: 'Dokumen berhasil dihapus permanen' });
    } catch (error) {
        console.error('Error deleting document:', error);
        return createErrorResponse('Gagal menghapus dokumen', 500);
    }
}
