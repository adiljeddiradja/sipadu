import { NextResponse } from 'next/server';
import { requireAuth, createErrorResponse, createSuccessResponse, PERMISSIONS } from '@/lib/auth';
import { getUserById, updateUser, deleteUser } from '@/lib/models/user';
import { logAction } from '@/lib/models/auditLog';

export async function PUT(request, { params }) {
    const authResult = await requireAuth(PERMISSIONS.MANAGE_USERS);

    if (authResult.error) {
        return createErrorResponse(authResult.error, authResult.status);
    }

    try {
        const body = await request.json();
        const { fullName, role, password } = body;

        const user = await getUserById(parseInt(params.id));

        if (!user) {
            return createErrorResponse('Pengguna tidak ditemukan', 404);
        }

        await updateUser(parseInt(params.id), {
            fullName,
            role,
            password
        });

        await logAction(
            parseInt(authResult.session.user.id),
            'UPDATE_USER',
            null,
            `Updated user: ${user.username}`
        );

        return createSuccessResponse({ message: 'Pengguna berhasil diupdate' });
    } catch (error) {
        console.error('Error updating user:', error);
        return createErrorResponse('Gagal mengupdate pengguna', 500);
    }
}

export async function DELETE(request, { params }) {
    const authResult = await requireAuth(PERMISSIONS.MANAGE_USERS);

    if (authResult.error) {
        return createErrorResponse(authResult.error, authResult.status);
    }

    try {
        const user = await getUserById(parseInt(params.id));

        if (!user) {
            return createErrorResponse('Pengguna tidak ditemukan', 404);
        }

        // Prevent deleting yourself
        if (parseInt(params.id) === parseInt(authResult.session.user.id)) {
            return createErrorResponse('Tidak dapat menghapus akun sendiri', 400);
        }

        await deleteUser(parseInt(params.id));

        await logAction(
            parseInt(authResult.session.user.id),
            'DELETE_USER',
            null,
            `Deleted user: ${user.username}`
        );

        return createSuccessResponse({ message: 'Pengguna berhasil dihapus' });
    } catch (error) {
        console.error('Error deleting user:', error);
        return createErrorResponse('Gagal menghapus pengguna', 500);
    }
}
