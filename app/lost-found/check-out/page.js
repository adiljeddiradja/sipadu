'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import '../lost-found.css';

export default function CheckOutPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [searchCode, setSearchCode] = useState('');
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        claimantName: '',
        claimantPhone: '',
        claimantIdType: 'KTP',
        claimantIdNumber: ''
    });

    const handleSearch = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await fetch(`/api/lost-found/items?search=${searchCode}&status=available`);
            const data = await response.json();
            if (data.items && data.items.length > 0) {
                setItem(data.items[0]);
            } else {
                alert('Barang tidak ditemukan atau sudah diambil');
                setItem(null);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Terjadi kesalahan');
        } finally {
            setLoading(false);
        }
    };

    const handleClaim = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await fetch(`/api/lost-found/items/${item.id}/claim`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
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

    if (status === 'loading') {
        return <div className="loading-container"><div className="spinner"></div></div>;
    }

    if (status === 'unauthenticated') {
        router.push('/auth/login');
        return null;
    }

    return (
        <div className="lnf-container">
            <div className="form-header">
                <h1>✅ Klaim Barang</h1>
                <p>Proses pengambilan barang yang ditemukan</p>
            </div>

            <form onSubmit={handleSearch} className="search-form">
                <input
                    type="text"
                    value={searchCode}
                    onChange={(e) => setSearchCode(e.target.value)}
                    placeholder="Masukkan kode barang atau nama barang..."
                    required
                />
                <button type="submit" disabled={loading} className="btn btn-primary">
                    {loading ? 'Mencari...' : 'Cari Barang'}
                </button>
            </form>

            {item && (
                <div className="claim-section">
                    <div className="item-detail-card">
                        <h2>Detail Barang</h2>
                        <div className="detail-grid">
                            <div><strong>Kode:</strong> {item.item_code}</div>
                            <div><strong>Nama:</strong> {item.item_name}</div>
                            <div><strong>Kategori:</strong> {item.category_name}</div>
                            <div><strong>Lokasi Ditemukan:</strong> {item.found_location}</div>
                            {item.description && <div><strong>Deskripsi:</strong> {item.description}</div>}
                            <div><strong>Penemu:</strong> {item.finder_name}</div>
                        </div>
                    </div>

                    <form onSubmit={handleClaim} className="lnf-form">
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

                        <div className="form-actions">
                            <button type="button" onClick={() => setItem(null)} className="btn btn-secondary">
                                Batal
                            </button>
                            <button type="submit" disabled={loading} className="btn btn-success">
                                {loading ? 'Memproses...' : 'Konfirmasi Pengambilan'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>

    );
}
