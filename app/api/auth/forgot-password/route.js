import { NextResponse } from 'next/server';
import { getUserByEmail, saveOTP } from '@/lib/models/user';
import { sendOTPEmail } from '@/lib/email';

export async function POST(request) {
    try {
        const { email } = await request.json();

        if (!email) {
            return NextResponse.json({ error: 'Email wajib diisi' }, { status: 400 });
        }

        const user = await getUserByEmail(email);

        if (!user) {
            // Return success even if email not found for security (prevent enumeration)
            // But for internal app, maybe better to show real error? 
            // Let's stick to helpful error for now as it's an internal app.
            return NextResponse.json({ error: 'Email tidak terdaftar' }, { status: 404 });
        }

        // Generate 6 digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Save to DB
        await saveOTP(user.id, otp);

        // Send Email
        const sent = await sendOTPEmail(email, otp);

        if (!sent.success) {
            return NextResponse.json({ error: 'Gagal mengirim email. Cek konfigurasi server.' }, { status: 500 });
        }

        return NextResponse.json({ success: true, message: 'Kode OTP telah dikirim ke email Anda' });

    } catch (error) {
        console.error('Forgot password error:', error);
        return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
    }
}
