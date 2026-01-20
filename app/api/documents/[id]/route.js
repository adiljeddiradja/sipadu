import { NextResponse } from 'next/server';
import { requireAuth, createErrorResponse, createSuccessResponse, PERMISSIONS } from '@/lib/auth';
import { getDocumentById, updateDocument, archiveDocument } from '@/lib/models/document';
import { logAction } from '@/lib/models/auditLog';
import { readFile } from 'fs/promises';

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

        return createSuccessResponse({ document });
    } catch (error) {
        console.error('Error fetching document:', error);
        return createErrorResponse('Gagal mengambil data dokumen', 500);
    }
}

export async function PUT(request, { params }) {
    const authResult = await requireAuth(PERMISSIONS.UPDATE_DOCUMENT);

    if (authResult.error) {
        return createErrorResponse(authResult.error, authResult.status);
    }

    try {
        const body = await request.json();
        const { title, description, categoryId } = body;

        const document = await getDocumentById(parseInt(params.id));

        if (!document) {
            return createErrorResponse('Dokumen tidak ditemukan', 404);
        }

        await updateDocument(parseInt(params.id), {
            title,
            description,
            categoryId: categoryId ? parseInt(categoryId) : undefined
        });

        await logAction(
            parseInt(authResult.session.user.id),
            'UPDATE_DOCUMENT',
            parseInt(params.id),
            `Updated document: ${title || document.title}`
        );

        return createSuccessResponse({ message: 'Dokumen berhasil diupdate' });
    } catch (error) {
        console.error('Error updating document:', error);
        return createErrorResponse('Gagal mengupdate dokumen', 500);
    }
}

export async function DELETE(request, { params }) {
    const authResult = await requireAuth(PERMISSIONS.DELETE_DOCUMENT);

    if (authResult.error) {
        return createErrorResponse(authResult.error, authResult.status);
    }

    try {
        const document = await getDocumentById(parseInt(params.id));

        if (!document) {
            return createErrorResponse('Dokumen tidak ditemukan', 404);
        }

        await archiveDocument(parseInt(params.id), parseInt(authResult.session.user.id));

        await logAction(
            parseInt(authResult.session.user.id),
            'ARCHIVE_DOCUMENT',
            parseInt(params.id),
            `Archived document: ${document.title}`
        );

        return createSuccessResponse({ message: 'Dokumen berhasil diarsipkan' });
    } catch (error) {
        console.error('Error archiving document:', error);
        return createErrorResponse('Gagal mengarsipkan dokumen', 500);
    }
}
