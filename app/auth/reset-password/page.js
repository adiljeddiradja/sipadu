'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signIn } from 'next-auth/react';

export default function ResetPasswordPage() {
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const storedEmail = sessionStorage.getItem('resetEmail');
        if (storedEmail) {
            setEmail(storedEmail);
        } else {
            alert('Silakan masukkan email terlebih dahulu');
            router.push('/auth/forgot-password');
        }
    }, [router]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            alert('Konfirmasi password tidak cocok');
            return;
        }

        setLoading(true);

        try {
            const res = await fetch('/api/auth/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp, newPassword }),
            });

            const data = await res.json();

            if (res.ok) {
                alert(data.message);
                sessionStorage.removeItem('resetEmail');

                // Optional: Auto login or redirect to login
                router.push('/auth/login');
            } else {
                alert(data.error);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Terjadi kesalahan koneksi');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            fontFamily: 'var(--font-primary)',
            background: 'linear-gradient(135deg, #f5f6fa 0%, #dcdde1 100%)'
        }}>
            <div style={{
                background: 'white',
                padding: '2rem',
                borderRadius: '12px',
                boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
                width: '100%',
                maxWidth: '400px'
            }}>
                <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', color: '#2c3e50' }}>Reset Password</h2>
                <div style={{ background: '#f0f9ff', padding: '0.75rem', borderRadius: '6px', marginBottom: '1.5rem', border: '1px solid #bae6fd' }}>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#0369a1', textAlign: 'center' }}>
                        Kode OTP telah dikirim ke <b>{email}</b>
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Kode OTP (6 Digit)</label>
                        <input
                            type="text"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            required
                            placeholder="123456"
                            maxLength={6}
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                border: '1px solid #dfe6e9',
                                borderRadius: '6px',
                                fontSize: '1.5rem',
                                letterSpacing: '5px',
                                textAlign: 'center',
                                fontWeight: 'bold'
                            }}
                        />
                    </div>
                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Password Baru</label>
                        <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                            placeholder="Password Baru"
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                border: '1px solid #dfe6e9',
                                borderRadius: '6px',
                                fontSize: '1rem'
                            }}
                        />
                    </div>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Konfirmasi Password</label>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            placeholder="Ulangi Password"
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                border: '1px solid #dfe6e9',
                                borderRadius: '6px',
                                fontSize: '1rem'
                            }}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            background: '#00b894',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            fontWeight: '600',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            opacity: loading ? 0.8 : 1
                        }}
                    >
                        {loading ? 'Memproses...' : 'Ubah Password'}
                    </button>
                    <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                        <Link href="/auth/forgot-password" style={{ color: '#636e72', textDecoration: 'none', fontSize: '0.9rem' }}>
                            Kirim Ulang OTP
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
