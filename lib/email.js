import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
    },
});

export async function sendEmail(to, subject, text, html) {
    try {
        const info = await transporter.sendMail({
            from: `"SIPADU ASN" <${process.env.GMAIL_USER}>`,
            to,
            subject,
            text,
            html,
        });
        console.log('Message sent: %s', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Error sending email:', error);
        return { success: false, error: error.message };
    }
}

export async function sendOTPEmail(to, otp) {
    const subject = 'Kode Verifikasi Reset Password';
    const text = `Kode OTP Anda adalah: ${otp}. Kode ini berlaku selama 15 menit.`;
    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
            <h2 style="color: #2c3e50; text-align: center;">Reset Password</h2>
            <p style="color: #666;">Anda meminta untuk mereset password akun Anda. Gunakan kode OTP berikut untuk melanjutkan:</p>
            <div style="background-color: #f8f9fa; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #3498db; margin: 20px 0;">
                ${otp}
            </div>
            <p style="color: #666; font-size: 14px;">Kode ini akan kadaluarsa dalam 15 menit.</p>
            <p style="color: #999; font-size: 12px; margin-top: 20px; text-align: center;">Jika Anda tidak meminta reset password, abaikan email ini.</p>
        </div>
    `;

    return await sendEmail(to, subject, text, html);
}
