import { NextResponse } from 'next/server';
import { requireAuth, createSuccessResponse, createErrorResponse, PERMISSIONS } from '@/lib/auth';
import { getArchivedDocuments } from '@/lib/models/document';

export async function GET(request) {
    // Only admins and operators can view archives
    const authResult = await requireAuth(PERMISSIONS.MANAGE_DOCUMENTS);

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
