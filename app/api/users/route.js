import { NextResponse } from 'next/server';
import { requireAuth, createErrorResponse, createSuccessResponse, PERMISSIONS } from '@/lib/auth';
import { getAllUsers, createUser } from '@/lib/models/user';
import { logAction } from '@/lib/models/auditLog';

export async function GET(request) {
    const authResult = await requireAuth(PERMISSIONS.MANAGE_USERS);

    if (authResult.error) {
        return createErrorResponse(authResult.error, authResult.status);
    }

    try {
        const users = await getAllUsers();
        return createSuccessResponse({ users });
    } catch (error) {
        console.error('Error fetching users:', error);
        return createErrorResponse('Gagal mengambil data pengguna', 500);
    }
}

export async function POST(request) {
    const authResult = await requireAuth(PERMISSIONS.MANAGE_USERS);

    if (authResult.error) {
        return createErrorResponse(authResult.error, authResult.status);
    }

    try {
        const body = await request.json();
        const { username, password, fullName, role, email } = body;

        if (!username || !password || !fullName || !role) {
            return createErrorResponse('Semua field wajib (username, password, nama, role) harus diisi');
        }

        if (!['admin', 'operator', 'user'].includes(role)) {
            return createErrorResponse('Role tidak valid');
        }

        const userId = await createUser(username, password, fullName, role, email);

        await logAction(
            parseInt(authResult.session.user.id),
            'CREATE_USER',
            null,
            `Created user: ${username} with role ${role}`
        );

        return createSuccessResponse({
            message: 'Pengguna berhasil dibuat',
            userId
        }, 201);
    } catch (error) {
        console.error('Error creating user:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return createErrorResponse('Username atau Email mungkin sudah digunakan', 400);
        }
        return createErrorResponse('Gagal membuat pengguna', 500);
    }
}
