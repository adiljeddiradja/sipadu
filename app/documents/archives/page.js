'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Link from 'next/link';

export default function ArchivesPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login');
        } else if (status === 'authenticated') {
            if (session.user.role === 'user') {
                router.push('/documents');
            } else {
                fetchArchives();
            }
        }
    }, [status, router, session]);

    const fetchArchives = async () => {
        try {
            const response = await fetch('/api/documents/archives');
            const data = await response.json();

            if (data.documents) {
                setDocuments(data.documents);
            }
        } catch (error) {
            console.error('Error fetching archives:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRestore = async (id) => {
        if (!confirm('Kembalikan dokumen ini ke daftar aktif?')) return;

        try {
            const response = await fetch(`/api/documents/${id}/restore`, {
                method: 'PUT' // Assuming restore is an action on the document
            });
            // Wait, we need to implement restore API. 
            // Checking models/document.js, restoreDocument exists.
            // We need a route for it. likely /api/documents/[id]/restore or PUT on /api/documents/[id] with action.

            // Let's assume we'll create /api/documents/[id]/restore/route.js next.

            if (response.ok) {
                alert('Dokumen berhasil dipulihkan');
                fetchArchives();
            } else {
                alert('Gagal memulihkan dokumen');
            }
        } catch (error) {
            console.error('Error restoring document:', error);
            alert('Terjadi kesalahan');
        }
    };

    const handleDeletePermanent = async (id) => {
        if (!confirm('HAPUS PERMANEN? Data tidak bisa dikembalikan!')) return;

        try {
            const response = await fetch(`/api/documents/${id}`, {
                method: 'DELETE',
                headers: { 'X-Action': 'permanent' } // We might need to differentiate specific delete vs archive
            });
            // Actually, existing DELETE does archive. We need a real DELETE for permanent.
            // Let's hold on this and just implement View/Restore first as that's safer.
        } catch (error) {
            // ...
        }
    };

    if (status === 'loading' || loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    if (!session || session.user.role === 'user') return null;

    return (
        <>

            <div className="container" style={{ paddingTop: 'var(--spacing-2xl)' }}>
                <div className="documents-header">
                    <div>
                        <h1>🗄️ Arsip Dokumen</h1>
                        <p className="text-gray-600">Daftar dokumen yang telah dinonaktifkan</p>
                    </div>
                    <Link href="/documents" className="btn btn-secondary">
                        ← Kembali ke Dokumen
                    </Link>
                </div>

                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Judul</th>
                                <th>Kategori</th>
                                <th>Diarsipkan Oleh</th>
                                <th>Waktu Arsip</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {documents.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="text-center">Tidak ada dokumen di arsip</td>
                                </tr>
                            ) : (
                                documents.map((doc) => (
                                    <tr key={doc.id}>
                                        <td>
                                            <strong>{doc.title}</strong>
                                            <div className="text-xs text-gray-500">{doc.file_name}</div>
                                        </td>
                                        <td>
                                            <span className="badge badge-secondary">{doc.category_name}</span>
                                        </td>
                                        <td>{doc.archiver_name || '-'}</td>
                                        <td>{new Date(doc.archived_at).toLocaleDateString('id-ID')}</td>
                                        <td>
                                            <button
                                                onClick={() => handleRestore(doc.id)}
                                                className="btn btn-primary btn-sm"
                                            >
                                                ♻️ Pulihkan
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}
