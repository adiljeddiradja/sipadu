'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('/api/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            const data = await res.json();

            if (res.ok) {
                // Store email for next step
                sessionStorage.setItem('resetEmail', email);
                alert(data.message);
                router.push('/auth/reset-password');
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
                <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', color: '#2c3e50' }}>Lupa Password</h2>
                <p style={{ textAlign: 'center', color: '#7f8c8d', marginBottom: '2rem' }}>
                    Masukkan email Anda untuk menerima kode OTP.
                </p>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            placeholder="nama@email.com"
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
                            background: '#0984e3',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            fontWeight: '600',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            opacity: loading ? 0.8 : 1
                        }}
                    >
                        {loading ? 'Mengirim OTP...' : 'Kirim Kode OTP'}
                    </button>
                    <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                        <Link href="/auth/login" style={{ color: '#636e72', textDecoration: 'none', fontSize: '0.9rem' }}>
                            Kembali ke Login
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
