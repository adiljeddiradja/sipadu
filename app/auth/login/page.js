'use client';

import { signIn } from 'next-auth/react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import './login.css';

export default function LoginPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        otp: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showOTP, setShowOTP] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const loginData = {
                username: formData.username,
                password: formData.password,
                redirect: false
            };

            // If OTP is showing, include it
            if (showOTP) {
                loginData.otp = formData.otp;
            }

            const result = await signIn('credentials', loginData);

            if (result?.error) {
                if (result.error === 'OTP_REQUIRED') {
                    setShowOTP(true);
                    setError(''); // Clear error, just show input
                    // Focus logic could go here
                } else {
                    setError(result.error);
                }
            } else {
                router.push('/dashboard');
            }
        } catch (err) {
            setError('Terjadi kesalahan. Silakan coba lagi.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <div className="login-icon">📚</div>
                    <h1>SIPADU ASN</h1>
                    <p>Sistem Internal Pengelolaan Administrasi<br />Dan Umum UPT BKN Jambi</p>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    {error && (
                        <div className="alert alert-error">
                            {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="username" className="form-label">Username</label>
                        <input
                            id="username"
                            type="text"
                            className="form-input"
                            value={formData.username}
                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                            required
                            autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password" className="form-label">Password</label>
                        <input
                            id="password"
                            type="password"
                            className="form-input"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                            disabled={showOTP} // Disable password when entering OTP to prevent confusion
                        />
                    </div>

                    {showOTP && (
                        <div className="form-group animate-slide-in">
                            <label htmlFor="otp" className="form-label" style={{ color: '#0984e3' }}>Masukkan Kode OTP (dari Email)</label>
                            <input
                                id="otp"
                                type="text"
                                className="form-input"
                                value={formData.otp}
                                onChange={(e) => setFormData({ ...formData, otp: e.target.value })}
                                required
                                placeholder="******"
                                maxLength={6}
                                style={{
                                    textAlign: 'center',
                                    letterSpacing: '3px',
                                    fontWeight: 'bold',
                                    fontSize: '1.2rem',
                                    borderColor: '#0984e3'
                                }}
                                autoFocus
                            />
                            <p className="text-sm text-gray-500" style={{ marginTop: '5px' }}>
                                Cek email anda untuk kode verifikasi.
                            </p>
                        </div>
                    )}

                    <button
                        type="submit"
                        className="btn btn-primary btn-lg w-full"
                        disabled={loading}
                    >
                        {loading ? (
                            <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
                        ) : (
                            showOTP ? 'Verifikasi OTP & Masuk' : 'Login'
                        )}
                    </button>
                </form>

                <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                    <Link href="/auth/forgot-password" style={{ color: '#0984e3', textDecoration: 'none', fontSize: '0.9rem' }}>
                        Lupa Password?
                    </Link>
                </div>

                <div className="login-footer">
                    <p className="text-sm text-gray-500">
                        <strong>credit</strong> / <strong>deelwholaugh</strong>
                    </p>
                </div>
            </div>
        </div>
    );
}
