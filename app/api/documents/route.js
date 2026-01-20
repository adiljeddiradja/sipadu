import { NextResponse } from 'next/server';
import { requireAuth, createErrorResponse, createSuccessResponse, PERMISSIONS } from '@/lib/auth';
import { getAllDocuments, searchDocuments } from '@/lib/models/document';

export async function GET(request) {
    const authResult = await requireAuth(PERMISSIONS.VIEW_DOCUMENT);

    if (authResult.error) {
        return createErrorResponse(authResult.error, authResult.status);
    }

    try {
        const { searchParams } = new URL(request.url);
        const categoryId = searchParams.get('category');
        const search = searchParams.get('search');

        let documents;

        if (search) {
            documents = await searchDocuments(search, categoryId ? parseInt(categoryId) : null);
        } else if (categoryId) {
            const { getDocumentsByCategory } = await import('@/lib/models/document');
            documents = await getDocumentsByCategory(parseInt(categoryId));
        } else {
            documents = await getAllDocuments();
        }

        return createSuccessResponse({ documents });
    } catch (error) {
        console.error('Error fetching documents:', error);
        return createErrorResponse('Gagal mengambil data dokumen', 500);
    }
}
