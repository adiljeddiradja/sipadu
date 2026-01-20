import { NextResponse } from 'next/server';
import { requireAuth, createErrorResponse, createSuccessResponse, PERMISSIONS } from '@/lib/auth';
import { getArchivedDocuments, restoreDocument, deleteDocument } from '@/lib/models/document';
import { logAction } from '@/lib/models/auditLog';

export async function GET(request) {
    const authResult = await requireAuth(PERMISSIONS.VIEW_ARCHIVE);

    if (authResult.error) {
        return createErrorResponse(authResult.error, authResult.status);
    }

    try {
        const documents = await getArchivedDocuments();
        return createSuccessResponse({ documents });
    } catch (error) {
        console.error('Error fetching archived documents:', error);
        return createErrorResponse('Gagal mengambil data arsip', 500);
    }
}
