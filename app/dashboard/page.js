'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import ModuleCard from '@/components/ModuleCard';
import { InventoryChart, LnfChart } from '@/components/DashboardCharts';
import Link from 'next/link';
import './dashboard.css';

export default function DashboardPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [stats, setStats] = useState({
        documents: { total: 0, archived: 0 },
        lostFound: { available: 0, claimed: 0 },
        inventory: { items: 0, lowStock: 0 }
    });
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
            if (response.ok) {
                const data = await response.json();
                setStats(data);
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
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

            <div className="dashboard-container">
                <div className="dashboard-header">
                    <div>
                        <h1>Dashboard SIPADU🚀</h1>
                        <h1>(Sistem Internal Pengelolaan Administrasi Dan Umum)</h1>
                        <p className="text-gray-600">
                            Selamat datang, <strong>{session.user.name}</strong> ({session.user.role})
                        </p>
                    </div>
                </div>

                <div className="modules-section">
                    <h2>Aplikasi</h2>
                    <div className="modules-grid">
                        <ModuleCard
                            icon="📚"
                            title="Panduan Pegawai"
                            description="Sarana Integrasi Pengelolaan Administrasi & Data Unit UPT BKN Jambi"
                            href="/documents"
                            color="blue"
                            stats={[
                                { value: stats.documents.total, label: 'Total Dokumen' },
                                { value: stats.documents.archived, label: 'Diarsipkan' }
                            ]}
                        />

                        <ModuleCard
                            icon="🔍"
                            title="Lost and Found"
                            description="Sistem manajemen inventaris barang hilang dan temuan dengan tracking lengkap"
                            href="/lost-found"
                            color="green"
                            stats={[
                                { value: stats.lostFound.available, label: 'Tersedia' },
                                { value: stats.lostFound.claimed, label: 'Diambil' }
                            ]}
                        />

                        <ModuleCard
                            icon="📦"
                            title="Manajemen BHP"
                            description="Sistem pengambilan dan pengembalian barang habis pakai dengan kontrol stok"
                            href="/inventory"
                            color="orange"
                            stats={[
                                { value: stats.inventory.items, label: 'Jenis Barang' },
                                { value: stats.inventory.lowStock, label: 'Stok Rendah' }
                            ]}
                        />

                        <ModuleCard
                            icon="📊"
                            title="BESI"
                            description="Bahan Efektif Standar Instruksi - Akses dokumen standar instruksi kerja"
                            href="https://docs.google.com/spreadsheets/d/1ZeApczfP47H5BZRTI3p4AbJKOqn3VJiunqCSCSbylMY/edit?gid=1995360154#gid=1995360154"
                            color="purple"
                            external={true}
                            stats={[
                                { value: '∞', label: 'Akses' },
                                { value: 'Sheet', label: 'Google' }
                            ]}
                        />
                    </div>
                </div>

                {(isAdmin || isOperator) && (
                    <div className="quick-actions">
                        <h2>Quick Actions</h2>
                        <div className="actions-grid">
                            <Link href="/documents/upload" className="action-card">
                                <div className="action-icon">📄</div>
                                <h3>Upload Dokumen</h3>
                                <p>Tambah dokumen baru</p>
                            </Link>

                            <Link href="/lost-found/check-in" className="action-card">
                                <div className="action-icon">➕</div>
                                <h3>Registrasi Barang Temuan</h3>
                                <p>Catat barang yang ditemukan</p>
                            </Link>

                            <Link href="/inventory/transactions" className="action-card">
                                <div className="action-icon">📋</div>
                                <h3>Pengambilan Barang</h3>
                                <p>Transaksi barang habis pakai</p>
                            </Link>

                            <Link href="/lost-found/check-out" className="action-card">
                                <div className="action-icon">✅</div>
                                <h3>Klaim Barang</h3>
                                <p>Proses pengambilan barang</p>
                            </Link>
                        </div>
                    </div>
                )}

                {isAdmin && (
                    <div className="admin-section">
                        <h2>Admin Tools</h2>
                        <div className="admin-tools-grid">
                            <Link href="/users" className="admin-tool-card">
                                <span className="tool-icon">👥</span>
                                <span className="tool-name">Kelola User</span>
                            </Link>
                            <Link href="/archive" className="admin-tool-card">
                                <span className="tool-icon">🗄️</span>
                                <span className="tool-name">Arsip Dokumen</span>
                            </Link>
                            <Link href="/inventory/items" className="admin-tool-card">
                                <span className="tool-icon">⚙️</span>
                                <span className="tool-name">Master Data Barang</span>
                            </Link>
                            <Link href="/inventory/employees" className="admin-tool-card">
                                <span className="tool-icon">👔</span>
                                <span className="tool-name">Data Pegawai</span>
                            </Link>
                        </div>
                    </div>
                )}

                <div className="charts-section" style={{ marginTop: '2rem' }}>
                    <h2>Statistik & Tren</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
                        {/* Inv Chart */}
                        <div className="chart-card" style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                            <h3 style={{ marginBottom: '1rem', color: '#4b5563' }}>📦 Inventory per Kategori</h3>
                            <InventoryChart />
                        </div>

                        {/* LnF Chart */}
                        <div className="chart-card" style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                            <h3 style={{ marginBottom: '1rem', color: '#4b5563' }}>🔍 Status Barang Lost & Found</h3>
                            <LnfChart />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
