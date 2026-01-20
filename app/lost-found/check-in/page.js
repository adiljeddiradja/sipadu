'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

import '../lost-found.css';

export default function CheckInPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [categories, setCategories] = useState([]);
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        itemName: '',
        categoryId: '',
        foundLocation: '',
        storageLocationId: '',
        description: '',
        finderName: '',
        finderPhone: ''
    });
    const [photos, setPhotos] = useState([]);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login');
        } else if (status === 'authenticated') {
            // if (session.user.role === 'user') {
            //     router.push('/lost-found');
            // }
            fetchData();
        }
    }, [status, router, session]);

    const fetchData = async () => {
        try {
            const [catRes, locRes] = await Promise.all([
                fetch('/api/lost-found/categories'),
                fetch('/api/lost-found/locations')
            ]);
            const catData = await catRes.json();
            const locData = await locRes.json();
            setCategories(catData.categories || []);
            setLocations(locData.locations || []);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const formDataToSend = new FormData();
            Object.keys(formData).forEach(key => {
                formDataToSend.append(key, formData[key]);
            });

            photos.forEach(photo => {
                formDataToSend.append('photos', photo);
            });

            const response = await fetch('/api/lost-found/items', {
                method: 'POST',
                body: formDataToSend
            });

            const data = await response.json();

            if (response.ok) {
                alert(`Barang berhasil didaftarkan!\nKode: ${data.itemCode}`);
                router.push('/lost-found');
            } else {
                alert('Gagal mendaftarkan barang: ' + data.error);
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

    if (!session) return null;

    return (
        <div className="lnf-container">
            <div className="form-header">
                <h1>➕ Registrasi Barang Temuan</h1>
                <p>Daftarkan barang yang ditemukan ke dalam sistem</p>
            </div>

            <div className="card">
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-xl">
                        {/* Left Column: Item Info */}
                        <div>
                            <h2 className="card-title mb-lg">📦 Informasi Barang</h2>

                            <div className="form-group">
                                <label className="form-label">Nama Barang *</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={formData.itemName}
                                    onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                                    required
                                    placeholder="Contoh: Dompet kulit hitam"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-md">
                                <div className="form-group">
                                    <label className="form-label">Kategori *</label>
                                    <select
                                        className="form-select"
                                        value={formData.categoryId}
                                        onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                                        required
                                    >
                                        <option value="">Pilih kategori</option>
                                        {categories.map(cat => (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Lokasi Penyimpanan</label>
                                    <select
                                        className="form-select"
                                        value={formData.storageLocationId}
                                        onChange={(e) => setFormData({ ...formData, storageLocationId: e.target.value })}
                                    >
                                        <option value="">Pilih lokasi</option>
                                        {locations.map(loc => (
                                            <option key={loc.id} value={loc.id}>{loc.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Lokasi Ditemukan *</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={formData.foundLocation}
                                    onChange={(e) => setFormData({ ...formData, foundLocation: e.target.value })}
                                    required
                                    placeholder="Contoh: Ruang Meeting Lt. 2"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Deskripsi</label>
                                <textarea
                                    className="form-textarea"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows="3"
                                    placeholder="Detail tambahan tentang barang..."
                                />
                            </div>
                        </div>

                        {/* Right Column: Finder Info & Photo */}
                        <div>
                            <h2 className="card-title mb-lg">👤 Informasi Penemu</h2>

                            <div className="form-group">
                                <label className="form-label">Nama Penemu *</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={formData.finderName}
                                    onChange={(e) => setFormData({ ...formData, finderName: e.target.value })}
                                    required
                                    placeholder="Nama lengkap penemu"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Nomor Telepon</label>
                                <input
                                    type="tel"
                                    className="form-input"
                                    value={formData.finderPhone}
                                    onChange={(e) => setFormData({ ...formData, finderPhone: e.target.value })}
                                    placeholder="08xxxxxxxxxx"
                                />
                            </div>

                            <div className="form-group mt-xl">
                                <label className="form-label">Foto Barang</label>
                                <div className="file-upload-container">
                                    <div className="upload-zone">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            onChange={(e) => {
                                                if (e.target.files && e.target.files.length > 0) {
                                                    setPhotos([...photos, ...Array.from(e.target.files)].slice(0, 5));
                                                }
                                            }}
                                            className="upload-input"
                                            id="item-photos"
                                        />
                                        <label htmlFor="item-photos" className="upload-label">
                                            <span className="upload-icon">📷</span>
                                            <span className="upload-text">Klik untuk upload foto</span>
                                            <span className="upload-hint">Maksimal 5 foto (JPG, PNG)</span>
                                        </label>
                                    </div>

                                    {photos.length > 0 && (
                                        <div className="preview-grid">
                                            {photos.map((photo, idx) => (
                                                <div key={idx} className="preview-item">
                                                    <img
                                                        src={URL.createObjectURL(photo)}
                                                        alt={`Preview ${idx}`}
                                                        onLoad={(e) => URL.revokeObjectURL(e.target.src)}
                                                    />
                                                    <button
                                                        type="button"
                                                        className="preview-remove"
                                                        onClick={() => {
                                                            const newPhotos = [...photos];
                                                            newPhotos.splice(idx, 1);
                                                            setPhotos(newPhotos);
                                                        }}
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-md justify-end mt-xl pt-lg border-t border-gray-200">
                        <button type="button" onClick={() => router.back()} className="btn btn-secondary">
                            Batal
                        </button>
                        <button type="submit" disabled={loading} className="btn btn-primary">
                            {loading ? 'Menyimpan...' : '✅ Daftarkan Barang'}
                        </button>
                    </div>
                </form>
            </div>
        </div>

    );
}
