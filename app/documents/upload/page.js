'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';

export default function UploadDocumentPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [categories, setCategories] = useState([]);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        categoryId: '',
        file: null
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login');
        } else if (status === 'authenticated') {
            if (session.user.role === 'user') {
                router.push('/documents');
            } else {
                fetchCategories();
            }
        }
    }, [status, session, router]);

    const fetchCategories = async () => {
        try {
            const response = await fetch('/api/categories');
            const data = await response.json();
            if (data.categories) {
                setCategories(data.categories);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!formData.file) {
            setError('File harus dipilih');
            setLoading(false);
            return;
        }

        try {
            const formDataToSend = new FormData();
            formDataToSend.append('title', formData.title);
            formDataToSend.append('description', formData.description);
            formDataToSend.append('categoryId', formData.categoryId);
            formDataToSend.append('file', formData.file);

            const response = await fetch('/api/documents/upload', {
                method: 'POST',
                body: formDataToSend
            });

            const data = await response.json();

            if (response.ok) {
                alert('Dokumen berhasil diupload!');
                router.push('/documents');
            } else {
                setError(data.error || 'Gagal mengupload dokumen');
            }
        } catch (error) {
            console.error('Error uploading document:', error);
            setError('Terjadi kesalahan saat mengupload');
        } finally {
            setLoading(false);
        }
    };

    if (status === 'loading') {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    if (!session || session.user.role === 'user') return null;

    return (

        <div className="container" style={{ maxWidth: '800px', paddingTop: 'var(--spacing-2xl)' }}>
            <div className="card">
                <div className="card-header">
                    <h1 className="card-title">📤 Upload Dokumen Baru</h1>
                </div>

                <form onSubmit={handleSubmit}>
                    {error && (
                        <div className="alert alert-error">
                            {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="title" className="form-label">Judul Dokumen *</label>
                        <input
                            id="title"
                            type="text"
                            className="form-input"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="description" className="form-label">Deskripsi</label>
                        <textarea
                            id="description"
                            className="form-textarea"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            rows={4}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="category" className="form-label">Kategori *</label>
                        <select
                            id="category"
                            className="form-select"
                            value={formData.categoryId}
                            onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                            required
                        >
                            <option value="">Pilih Kategori</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="file" className="form-label">File Dokumen *</label>
                        <input
                            id="file"
                            type="file"
                            className="form-input"
                            onChange={(e) => setFormData({ ...formData, file: e.target.files[0] })}
                            required
                            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                        />
                        <p className="text-xs text-gray-500 mt-sm">
                            Format yang didukung: PDF, Word, Excel, PowerPoint (Max 50MB)
                        </p>
                    </div>

                    <div className="flex gap-md" style={{ marginTop: 'var(--spacing-xl)' }}>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading ? 'Mengupload...' : '📤 Upload Dokumen'}
                        </button>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => router.push('/documents')}
                            disabled={loading}
                        >
                            Batal
                        </button>
                    </div>
                </form>
            </div>
        </div>

    );
}
