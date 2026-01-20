'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import './inventory.css';

export default function InventoryPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [stats, setStats] = useState({ items: 0, lowStock: 0, todayTransactions: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login');
        } else if (status === 'authenticated') {
            fetchStats();
        }
    }, [status, router]);

    const fetchStats = async () => {
        try {
            const response = await fetch('/api/dashboard/stats');
            const data = await response.json();
            setStats(data.inventory || { items: 0, lowStock: 0, todayTransactions: 0 });
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (status === 'loading' || loading) {
        return <div className="loading-container"><div className="spinner"></div></div>;
    }

    if (!session) return null;

    const isAdmin = session.user.role === 'admin';
    const isOperator = session.user.role === 'operator';

    return (
        <div className="inv-container">
            <div className="inv-header">
                <div>
                    <h1>📦 Manajemen Barang Habis Pakai</h1>
                    <p>Sistem Pengambilan dan Pengembalian Barang Habis Pakai</p>
                </div>

                {/* Everyone can access transactions now */}
                <Link href="/inventory/transactions" className="btn btn-primary">
                    📋 Pengambilan Barang
                </Link>
            </div>

            <div className="stats-row">
                <div className="stat-box">
                    <div className="stat-icon">📦</div>
                    <div>
                        <div className="stat-value">{stats.items}</div>
                        <div className="stat-label">Jenis Barang</div>
                    </div>
                </div>

                <div className="stat-box" style={{ backgroundColor: '#e74c3c20', borderLeft: '4px solid #e74c3c' }}>
                    <div className="stat-icon" style={{ backgroundColor: '#e74c3c', color: 'white' }}>🚫</div>
                    <div>
                        <div className="stat-value" style={{ color: '#c0392b' }}>{stats.outOfStock}</div>
                        <div className="stat-label">Stok Habis</div>
                    </div>
                </div>

                <div className="stat-box stat-warning">
                    <div className="stat-icon">⚠️</div>
                    <div>
                        <div className="stat-value">{stats.lowStock}</div>
                        <div className="stat-label">Stok Rendah</div>
                    </div>
                </div>

                <div className="stat-box stat-success">
                    <div className="stat-icon">✅</div>
                    <div>
                        <div className="stat-value">{stats.todayTransactions}</div>
                        <div className="stat-label">Transaksi Hari Ini</div>
                    </div>
                </div>
            </div>

            <div className="menu-grid">
                {/* Available for All Users */}
                <Link href="/inventory/transactions" className="menu-card">
                    <div className="menu-icon">📋</div>
                    <h3>Pengambilan Barang</h3>
                    <p>Catat pengambilan barang habis pakai</p>
                </Link>

                <Link href="/inventory/returns" className="menu-card">
                    <div className="menu-icon">🔄</div>
                    <h3>Pengembalian Barang</h3>
                    <p>Proses pengembalian barang</p>
                </Link>

                <Link href="/inventory/stock" className="menu-card">
                    <div className="menu-icon">📊</div>
                    <h3>Lihat Stok</h3>
                    <p>Cek ketersediaan barang</p>
                </Link>

                {isAdmin && (
                    <>
                        <Link href="/inventory/items" className="menu-card menu-admin">
                            <div className="menu-icon">⚙️</div>
                            <h3>Master Data Barang</h3>
                            <p>Kelola data barang (Admin)</p>
                        </Link>

                        <Link href="/inventory/employees" className="menu-card menu-admin">
                            <div className="menu-icon">👔</div>
                            <h3>Data Pegawai</h3>
                            <p>Kelola data pegawai (Admin)</p>
                        </Link>

                        <Link href="/inventory/reports" className="menu-card menu-admin">
                            <div className="menu-icon">📈</div>
                            <h3>Laporan</h3>
                            <p>Riwayat transaksi & analisis (Admin)</p>
                        </Link>
                    </>
                )}
            </div>
        </div >
    );
}
