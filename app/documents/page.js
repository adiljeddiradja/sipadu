'use client';

import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

import DocumentCard from '@/components/DocumentCard';
import CategoryFilter from '@/components/CategoryFilter';
import Link from 'next/link';
import './documents.css';

function DocumentsContent() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [documents, setDocuments] = useState([]);
    const [filteredDocuments, setFilteredDocuments] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login');
        } else if (status === 'authenticated') {
            const categoryParam = searchParams.get('category');
            if (categoryParam) {
                setSelectedCategory(parseInt(categoryParam));
            }
            fetchDocuments();
        }
    }, [status, router, searchParams]);

    useEffect(() => {
        filterDocuments();
    }, [documents, selectedCategory, searchTerm]);

    const fetchDocuments = async () => {
        try {
            const response = await fetch('/api/documents');
            const data = await response.json();

            if (data.documents) {
                setDocuments(data.documents);
            }
        } catch (error) {
            console.error('Error fetching documents:', error);
        } finally {
            setLoading(false);
        }
    };

    const filterDocuments = () => {
        let filtered = documents;

        if (selectedCategory) {
            filtered = filtered.filter(doc => doc.category_id === selectedCategory);
        }

        if (searchTerm) {
            filtered = filtered.filter(doc =>
                doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                doc.description?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        setFilteredDocuments(filtered);
    };

    const handleDelete = async (id) => {
        if (!confirm('Apakah Anda yakin ingin mengarsipkan dokumen ini?')) return;

        try {
            const response = await fetch(`/api/documents/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                alert('Dokumen berhasil diarsipkan');
                fetchDocuments();
            } else {
                alert('Gagal mengarsipkan dokumen');
            }
        } catch (error) {
            console.error('Error deleting document:', error);
            alert('Terjadi kesalahan');
        }
    };

    if (status === 'loading' || loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    if (!session) return null;

    return (
        <div className="documents-container">
            <div className="documents-header">
                <div>
                    <h1>📚 Dokumen</h1>
                    <p className="text-gray-600">Jelajahi dan kelola dokumen SIPADU ASN</p>
                </div>

                {(session.user.role === 'admin' || session.user.role === 'operator') && (
                    <div className="flex gap-sm">
                        <Link href="/documents/archives" className="btn btn-secondary">
                            🗄️ Arsip
                        </Link>
                        <a href="/documents/upload" className="btn btn-primary">
                            ➕ Upload Dokumen
                        </a>
                    </div>
                )}
            </div>

            <div className="search-bar">
                <input
                    type="text"
                    placeholder="🔍 Cari dokumen..."
                    className="form-input"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <CategoryFilter
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
            />

            {filteredDocuments.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">📭</div>
                    <h3>Tidak ada dokumen</h3>
                    <p>Belum ada dokumen yang tersedia{selectedCategory ? ' untuk kategori ini' : ''}.</p>
                </div>
            ) : (
                <div className="documents-grid">
                    {filteredDocuments.map((document) => (
                        <DocumentCard
                            key={document.id}
                            document={document}
                            onDelete={handleDelete}
                            userRole={session.user.role}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default function DocumentsPage() {
    return (
        <Suspense fallback={<div className="loading-container"><div className="spinner"></div></div>}>
            <DocumentsContent />
        </Suspense>
    );
}
