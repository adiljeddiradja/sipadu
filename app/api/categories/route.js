import { NextResponse } from 'next/server';
import { requireAuth, createSuccessResponse, createErrorResponse } from '@/lib/auth';
import { getAllCategories } from '@/lib/models/category';

export async function GET(request) {
    const authResult = await requireAuth();

    if (authResult.error) {
        return createErrorResponse(authResult.error, authResult.status);
    }

    try {
        const categories = await getAllCategories();
        return createSuccessResponse({ categories });
    } catch (error) {
        console.error('Error fetching categories:', error);
        return createErrorResponse('Gagal mengambil data kategori', 500);
    }
}
