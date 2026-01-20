'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import '../../lost-found.css';

export default function ClaimItemPage({ params }) {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        claimantName: '',
        claimantPhone: '',
        claimantIdType: 'KTP',
        claimantIdNumber: ''
    });
    const [handoverPhoto, setHandoverPhoto] = useState(null);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login');
        } else if (status === 'authenticated') {
            fetchItem();
        }
    }, [status, router]);

    const fetchItem = async () => {
        try {
            const response = await fetch(`/api/lost-found/items/${params.id}`);
            const data = await response.json();
            if (data.item) {
                setItem(data.item);
            } else {
                // Not found
                setItem(null);
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setHandoverPhoto(e.target.files[0]);
        }
    };

    const handleClaim = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const submitData = new FormData();
            submitData.append('claimantName', formData.claimantName);
            submitData.append('claimantPhone', formData.claimantPhone);
            submitData.append('claimantIdType', formData.claimantIdType);
            submitData.append('claimantIdNumber', formData.claimantIdNumber);

            if (handoverPhoto) {
                submitData.append('handoverPhoto', handoverPhoto);
            }

            const response = await fetch(`/api/lost-found/items/${item.id}/claim`, {
                method: 'POST',
                body: submitData
            });

            if (response.ok) {
                alert('Barang berhasil diambil!');
                router.push('/lost-found');
            } else {
                const data = await response.json();
                alert('Gagal: ' + data.error);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Terjadi kesalahan');
        } finally {
            setLoading(false);
        }
    };

    if (status === 'loading' || loading) {
        return <div className="loading-container"><div className="spinner"></div></div>;
    }

    if (!item) {
        return (
            <div className="lnf-container">
                <div className="alert alert-info">
                    <p>Barang tidak ditemukan</p>
                </div>
            </div>

        );
    }

    const photoUrls = item.photo_urls ? JSON.parse(item.photo_urls) : [];

    return (
        <div className="lnf-container">
            <div className="form-header">
                <h1>✅ Klaim Barang</h1>
                <p>Proses pengambilan barang yang ditemukan</p>
            </div>

            <div className="item-detail-card">
                <h2>Detail Barang</h2>
                {item.status === 'claimed' && (
                    <div className="alert alert-warning" style={{ marginBottom: '20px' }}>
                        <div>
                            ⚠️ <strong>Barang Sudah Diambil</strong>
                            <p>Barang ini tercatat sudah diklaim/diambil oleh pemiliknya.</p>

                            {item.handover_photo && (
                                <div style={{ marginTop: '10px' }}>
                                    <a
                                        href={item.handover_photo}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn btn-sm btn-primary"
                                    >
                                        📸 Lihat Foto Penyerahan
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {photoUrls.length > 0 && (
                    <div className="detail-photo">
                        <img src={photoUrls[0]} alt={item.item_name} />
                    </div>
                )}
                <div className="detail-grid">
                    <div><strong>Kode:</strong> {item.item_code}</div>
                    <div><strong>Nama:</strong> {item.item_name}</div>
                    <div><strong>Kategori:</strong> {item.category_name}</div>
                    <div><strong>Lokasi Ditemukan:</strong> {item.found_location}</div>
                    {item.description && <div><strong>Deskripsi:</strong> {item.description}</div>}
                    <div><strong>Penemu:</strong> {item.finder_name}</div>
                </div>
            </div>

            {item.status === 'available' ? (
                <form onSubmit={handleClaim} className="lnf-form">
                    <div className="form-section">
                        <h2>Data Pengambil</h2>

                        <div className="form-group">
                            <label>Nama Lengkap *</label>
                            <input
                                type="text"
                                value={formData.claimantName}
                                onChange={(e) => setFormData({ ...formData, claimantName: e.target.value })}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Nomor Telepon *</label>
                            <input
                                type="tel"
                                value={formData.claimantPhone}
                                onChange={(e) => setFormData({ ...formData, claimantPhone: e.target.value })}
                                required
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Jenis Identitas *</label>
                                <select
                                    value={formData.claimantIdType}
                                    onChange={(e) => setFormData({ ...formData, claimantIdType: e.target.value })}
                                    required
                                >
                                    <option value="KTP">KTP</option>
                                    <option value="SIM">SIM</option>
                                    <option value="Paspor">Paspor</option>
                                    <option value="Kartu Pelajar">Kartu Pelajar</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Nomor Identitas *</label>
                                <input
                                    type="text"
                                    value={formData.claimantIdNumber}
                                    onChange={(e) => setFormData({ ...formData, claimantIdNumber: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Foto Penyerahan Barang (Opsional)</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="form-input"
                            />
                            <small>Bukti foto saat barang diserahkan kepada pemilik.</small>
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" onClick={() => router.back()} className="btn btn-secondary">
                            Batal
                        </button>
                        <button type="submit" disabled={loading} className="btn btn-success">
                            {loading ? 'Memproses...' : 'Konfirmasi Pengambilan'}
                        </button>
                    </div>
                </form>
            ) : (
                <div className="form-actions" style={{ marginTop: '20px' }}>
                    <button type="button" onClick={() => router.back()} className="btn btn-primary">
                        ⬅️ Kembali ke Daftar
                    </button>
                </div>
            )}
        </div>

    );
}
