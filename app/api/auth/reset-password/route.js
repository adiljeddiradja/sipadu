import { NextResponse } from 'next/server';
import { verifyOTP, resetPassword } from '@/lib/models/user';

export async function POST(request) {
    try {
        const { email, otp, newPassword } = await request.json();

        if (!email || !otp || !newPassword) {
            return NextResponse.json({ error: 'Semua data wajib diisi' }, { status: 400 });
        }

        // Verify OTP
        const verification = await verifyOTP(email, otp);

        if (!verification.valid) {
            return NextResponse.json({ error: verification.message }, { status: 400 });
        }

        // Reset Password
        await resetPassword(verification.user.id, newPassword);

        return NextResponse.json({ success: true, message: 'Password berhasil direset. Silakan login.' });

    } catch (error) {
        console.error('Reset password error:', error);
        return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
    }
}
