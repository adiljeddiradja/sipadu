'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';

export default function ArchivePage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login');
        } else if (status === 'authenticated') {
            if (session.user.role !== 'admin') {
                router.push('/dashboard');
            } else {
                fetchArchivedDocuments();
            }
        }
    }, [status, session, router]);

    const fetchArchivedDocuments = async () => {
        try {
            const response = await fetch('/api/archive');
            const data = await response.json();

            if (data.documents) {
                setDocuments(data.documents);
            }
        } catch (error) {
            console.error('Error fetching archived documents:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRestore = async (id) => {
        if (!confirm('Apakah Anda yakin ingin merestore dokumen ini?')) return;

        try {
            const response = await fetch(`/api/archive/${id}`, {
                method: 'POST'
            });

            if (response.ok) {
                alert('Dokumen berhasil direstore');
                fetchArchivedDocuments();
            } else {
                alert('Gagal merestore dokumen');
            }
        } catch (error) {
            console.error('Error restoring document:', error);
            alert('Terjadi kesalahan');
        }
    };

    const handlePermanentDelete = async (id) => {
        if (!confirm('PERINGATAN: Dokumen akan dihapus permanen dan tidak dapat dikembalikan. Lanjutkan?')) return;

        try {
            const response = await fetch(`/api/archive/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                alert('Dokumen berhasil dihapus permanen');
                fetchArchivedDocuments();
            } else {
                alert('Gagal menghapus dokumen');
            }
        } catch (error) {
            console.error('Error deleting document:', error);
            alert('Terjadi kesalahan');
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (status === 'loading' || loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    if (!session || session.user.role !== 'admin') return null;

    return (

        <div className="container" style={{ paddingTop: 'var(--spacing-2xl)' }}>
            <div className="documents-header">
                <div>
                    <h1>🗄️ Arsip Dokumen</h1>
                    <p className="text-gray-600">Kelola dokumen yang telah diarsipkan</p>
                </div>
            </div>

            {documents.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">📭</div>
                    <h3>Tidak ada dokumen di arsip</h3>
                    <p>Belum ada dokumen yang diarsipkan.</p>
                </div>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Judul</th>
                                <th>Kategori</th>
                                <th>Diupload Oleh</th>
                                <th>Diarsipkan Oleh</th>
                                <th>Tanggal Arsip</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {documents.map((doc) => (
                                <tr key={doc.id}>
                                    <td>
                                        <strong>{doc.title}</strong>
                                        {doc.description && (
                                            <div className="text-sm text-gray-500">{doc.description}</div>
                                        )}
                                    </td>
                                    <td>
                                        <span className="badge badge-primary">{doc.category_name}</span>
                                    </td>
                                    <td>{doc.uploader_name}</td>
                                    <td>{doc.archiver_name || '-'}</td>
                                    <td className="text-sm">{formatDate(doc.archived_at)}</td>
                                    <td>
                                        <div className="flex gap-sm">
                                            <button
                                                onClick={() => handleRestore(doc.id)}
                                                className="btn btn-primary btn-sm"
                                            >
                                                ↩️ Restore
                                            </button>
                                            <button
                                                onClick={() => handlePermanentDelete(doc.id)}
                                                className="btn btn-danger btn-sm"
                                            >
                                                🗑️ Hapus Permanen
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>

    );
}
