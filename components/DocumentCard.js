'use client';

import Link from 'next/link';
import './DocumentCard.css';

export default function DocumentCard({ document, onDelete, userRole }) {
    const canEdit = userRole === 'admin' || userRole === 'operator';

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    return (
        <div className="document-card">
            <div className="document-card-header">
                <div className="document-icon">📄</div>
                <span className={`badge badge-primary`}>
                    {document.category_name}
                </span>
            </div>

            <h3 className="document-title">{document.title}</h3>

            {document.description && (
                <p className="document-description">{document.description}</p>
            )}

            <div className="document-meta">
                <div className="meta-item">
                    <span className="meta-label">Diupload oleh:</span>
                    <span className="meta-value">{document.uploader_name}</span>
                </div>
                <div className="meta-item">
                    <span className="meta-label">Tanggal:</span>
                    <span className="meta-value">{formatDate(document.created_at)}</span>
                </div>
                <div className="meta-item">
                    <span className="meta-label">Ukuran:</span>
                    <span className="meta-value">{formatFileSize(document.file_size)}</span>
                </div>
            </div>

            <div className="document-actions">
                <a
                    href={`/api/documents/${document.id}/download`}
                    className="btn btn-primary btn-sm"
                    download
                >
                    📥 Download
                </a>

                {canEdit && (
                    <>
                        <Link
                            href={`/documents/${document.id}/edit`}
                            className="btn btn-secondary btn-sm"
                        >
                            ✏️ Edit
                        </Link>
                        <button
                            onClick={() => onDelete && onDelete(document.id)}
                            className="btn btn-danger btn-sm"
                        >
                            🗑️ Hapus
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}
