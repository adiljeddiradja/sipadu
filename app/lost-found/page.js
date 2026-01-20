'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import './lost-found.css';

export default function LostFoundPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [stats, setStats] = useState({ available: 0, claimed: 0, byCategory: [] });
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('available');

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login');
        } else if (status === 'authenticated') {
            fetchItems();
            fetchStats(); // Fetch stats separately
        }
    }, [status, router, filter]);

    const fetchStats = async () => {
        try {
            const response = await fetch('/api/dashboard/stats');
            const data = await response.json();
            if (data.lostFound) {
                setStats({
                    available: data.lostFound.available,
                    claimed: data.lostFound.claimed,
                    byCategory: data.lostFound.byCategory || []
                });
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const fetchItems = async () => {
        try {
            const response = await fetch(`/api/lost-found/items?status=${filter}`);
            const data = await response.json();
            setItems(data.items || []);

            // Stats are now fetched separately, so we don't calculate them here
        } catch (error) {
            console.error('Error fetching items:', error);
        } finally {
            setLoading(false);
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

    const isAdmin = session.user.role === 'admin';
    const isOperator = session.user.role === 'operator';

    return (
        <>

            <div className="lnf-container">
                <div className="lnf-header">
                    <div>
                        <h1>🔍 Lost and Found</h1>
                        <p>Sistem Manajemen Barang Hilang dan Temuan</p>
                    </div>
                    <div className="header-actions">
                        {(isAdmin || isOperator) && (
                            <Link href="/lost-found/report" className="btn btn-secondary">
                                📄 Laporan & Mutasi
                            </Link>
                        )}

                        {/* Registration available for everyone */}
                        <Link href="/lost-found/check-in" className="btn btn-primary">
                            ➕ Registrasi Barang
                        </Link>
                        <Link href="/lost-found/check-out" className="btn btn-success">
                            ✅ Klaim Barang
                        </Link>
                    </div>
                </div>

                <div className="stats-row">
                    <div className="stat-box stat-available">
                        <div className="stat-icon">📦</div>
                        <div>
                            <div className="stat-value">{stats.available}</div>
                            <div className="stat-label">Barang Tersedia</div>
                        </div>
                    </div>
                    <div className="stat-box stat-claimed">
                        <div className="stat-icon">✅</div>
                        <div>
                            <div className="stat-value">{stats.claimed}</div>
                            <div className="stat-label">Sudah Diambil</div>
                        </div>
                    </div>

                    {/* Category Stats */}
                    {stats.byCategory && stats.byCategory.length > 0 && (
                        <div className="stat-box" style={{ flex: 2, display: 'block', padding: '10px 15px' }}>
                            <div className="stat-label" style={{ marginBottom: '5px' }}>Jenis Barang Ditemukan:</div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                {stats.byCategory.slice(0, 4).map((cat, idx) => (
                                    <span key={idx} className="badge" style={{ backgroundColor: '#f1f2f6', color: '#2f3542', border: '1px solid #dfe4ea' }}>
                                        {cat.name}: <b>{cat.count}</b>
                                    </span>
                                ))}
                                {stats.byCategory.length > 4 && (
                                    <span className="badge" style={{ backgroundColor: '#f1f2f6' }}>+ {stats.byCategory.length - 4} lainnya</span>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div className="filter-section">
                    <div className="filter-tabs">
                        <button
                            className={`filter-tab ${filter === 'available' ? 'active' : ''}`}
                            onClick={() => setFilter('available')}
                        >
                            Tersedia
                        </button>
                        <button
                            className={`filter-tab ${filter === 'claimed' ? 'active' : ''}`}
                            onClick={() => setFilter('claimed')}
                        >
                            Sudah Diambil
                        </button>
                        <button
                            className={`filter-tab ${filter === '' ? 'active' : ''}`}
                            onClick={() => setFilter('')}
                        >
                            Semua
                        </button>
                    </div>
                </div>

                <div className="items-grid">
                    {items.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">📭</div>
                            <p>Tidak ada barang</p>
                        </div>
                    ) : (
                        items.map(item => {
                            const photoUrls = item.photo_urls ? JSON.parse(item.photo_urls) : [];
                            return (
                                <div key={item.id} className="item-card">
                                    <div className="item-header">
                                        <span className="item-code">{item.item_code}</span>
                                        <span className={`item-status status-${item.status}`}>
                                            {item.status === 'available' ? 'Tersedia' : 'Diambil'}
                                        </span>
                                    </div>
                                    {photoUrls.length > 0 && (
                                        <div className="item-photo">
                                            <img
                                                src={photoUrls[0]}
                                                alt={item.item_name}
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                }}
                                            />
                                        </div>
                                    )}
                                    <div className="item-body">
                                        <h3>{item.item_name}</h3>
                                        <div className="item-meta">
                                            <span>📂 {item.category_name}</span>
                                            <span>📍 {item.found_location}</span>
                                        </div>
                                        {item.description && (
                                            <p className="item-description">{item.description}</p>
                                        )}
                                        <div className="item-footer">
                                            <small>Penemu: {item.finder_name}</small>
                                            {item.storage_location_name && (
                                                <small>Lokasi: {item.storage_location_name}</small>
                                            )}
                                        </div>
                                        {item.status === 'available' ? (
                                            <Link href={`/lost-found/claim/${item.id}`} className="btn btn-success btn-sm">
                                                ✅ Klaim Barang
                                            </Link>
                                        ) : (
                                            item.handover_photo && (
                                                <a
                                                    href={item.handover_photo}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="btn btn-primary btn-sm"
                                                >
                                                    📸 Bukti Serah Terima
                                                </a>
                                            )
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </>
    );
}
