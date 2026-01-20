'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import '../inventory.css';

export default function ReportsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('transactions'); // transactions | stock
    const [transactions, setTransactions] = useState([]);
    const [mutationData, setMutationData] = useState([]);
    const [loading, setLoading] = useState(true);

    // Default date range: Current Month
    const date = new Date();
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
    const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);

    const [dateRange, setDateRange] = useState({
        startDate: firstDay.toISOString().split('T')[0],
        endDate: lastDay.toISOString().split('T')[0]
    });

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login');
        } else if (status === 'authenticated') {
            if (session.user.role !== 'admin') {
                router.push('/inventory');
            }
            fetchTransactions();
        }
    }, [status, router, session]);

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/inventory/transactions');
            const data = await response.json();
            setTransactions(data.transactions || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMutationReport = async () => {
        setLoading(true);
        try {
            const response = await fetch(`/api/inventory/reports/mutation?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`);
            const data = await response.json();
            setMutationData(data.report || []);
        } catch (error) {
            console.error('Error:', error);
            alert('Gagal mengambil data laporan stok');
        } finally {
            setLoading(false);
        }
    };

    // Fetch report when tab changes to stock or date changes (only if tab is active)
    useEffect(() => {
        if (activeTab === 'stock') {
            fetchMutationReport();
        }
    }, [activeTab]); // Fetch on tab switch. For date change, let user click "Tampilkan" button to avoid spamming.

    const handlePrint = () => {
        window.print();
    };

    if (status === 'loading') {
        return <div className="loading-container"><div className="spinner"></div></div>;
    }

    if (!session || session.user.role !== 'admin') return null;

    return (
        <div className="inv-container">
            <style jsx global>{`
                @media print {
                    .inv-header, .tabs, .filter-bar, .sidebar, .sidebar-overlay, .navbar {
                        display: none !important;
                    }
                    .inv-container {
                        padding: 0 !important;
                        margin: 0 !important;
                        max-width: 100% !important;
                    }
                    .main-wrapper {
                        margin-left: 0 !important;
                        padding: 0 !important;
                    }
                    .print-header {
                        display: block !important;
                        text-align: center;
                        margin-bottom: 20px;
                        padding-bottom: 10px;
                        border-bottom: 2px solid #000;
                    }
                    .data-table th, .data-table td {
                        border: 1px solid #000 !important;
                        color: #000 !important;
                    }
                    .badge {
                        border: 1px solid #000;
                        background: none !important;
                        color: #000 !important;
                    }
                    body {
                        background: white !important;
                        color: black !important;
                    }
                }
                .print-header {
                    display: none;
                }
                .tabs {
                    display: flex;
                    gap: 1rem;
                    margin-bottom: 1.5rem;
                    border-bottom: 1px solid #e5e7eb;
                }
                .tab-btn {
                    padding: 0.75rem 1.5rem;
                    border: none;
                    background: none;
                    font-weight: 500;
                    color: #6b7280;
                    cursor: pointer;
                    border-bottom: 2px solid transparent;
                    transition: all 0.2s;
                }
                .tab-btn.active {
                    color: var(--primary-600);
                    border-bottom-color: var(--primary-600);
                }
                .filter-bar {
                    display: flex;
                    gap: 1rem;
                    margin-bottom: 1.5rem;
                    align-items: flex-end;
                    background: white;
                    padding: 1rem;
                    border-radius: 8px;
                    border: 1px solid #e5e7eb;
                }
                .filter-group {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }
                .filter-group label {
                    font-size: 0.875rem;
                    font-weight: 500;
                    color: #374151;
                }
                .filter-input {
                    padding: 0.5rem;
                    border: 1px solid #d1d5db;
                    border-radius: 6px;
                }
            `}</style>

            <div className="inv-header">
                <h1>📈 Laporan Inventory</h1>
            </div>

            <div className="tabs">
                <button
                    className={`tab-btn ${activeTab === 'transactions' ? 'active' : ''}`}
                    onClick={() => setActiveTab('transactions')}
                >
                    Riwayat Transaksi
                </button>
                <button
                    className={`tab-btn ${activeTab === 'stock' ? 'active' : ''}`}
                    onClick={() => setActiveTab('stock')}
                >
                    Laporan Mutasi Stok (Opname)
                </button>
            </div>

            {/* Print Header (Visible only in print) */}
            <div className="print-header">
                <h2>Laporan Stok Opname - Manajemen BHP</h2>
                <p>Periode: {new Date(dateRange.startDate).toLocaleDateString('id-ID')} - {new Date(dateRange.endDate).toLocaleDateString('id-ID')}</p>
                <p>Dicetak pada: {new Date().toLocaleString('id-ID')}</p>
            </div>

            {activeTab === 'transactions' && (
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>No. Transaksi</th>
                                <th>Tanggal</th>
                                <th>Pegawai</th>
                                <th>Jenis</th>
                                <th>Total Item</th>
                                <th>Operator</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map(trx => (
                                <tr key={trx.id}>
                                    <td>{trx.transaction_number}</td>
                                    <td>{new Date(trx.created_at).toLocaleString('id-ID')}</td>
                                    <td>{trx.employee_name || '-'}</td>
                                    <td>
                                        <span className={`badge ${trx.transaction_type === 'withdrawal' ? 'badge-warning' :
                                            trx.transaction_type === 'return' ? 'badge-success' :
                                                'badge-primary'
                                            }`}>
                                            {trx.transaction_type === 'withdrawal' ? 'Pengambilan' :
                                                trx.transaction_type === 'return' ? 'Pengembalian' :
                                                    'Barang Masuk'}
                                        </span>
                                    </td>
                                    <td>{trx.total_items}</td>
                                    <td>{trx.operator_name}</td>
                                </tr>
                            ))}
                            {transactions.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="text-center">Belum ada transaksi</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'stock' && (
                <>
                    <div className="filter-bar">
                        <div className="filter-group">
                            <label>Dari Tanggal</label>
                            <input
                                type="date"
                                className="filter-input"
                                value={dateRange.startDate}
                                onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                            />
                        </div>
                        <div className="filter-group">
                            <label>Sampai Tanggal</label>
                            <input
                                type="date"
                                className="filter-input"
                                value={dateRange.endDate}
                                onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                            />
                        </div>
                        <button
                            className="btn btn-primary"
                            onClick={fetchMutationReport}
                            disabled={loading}
                        >
                            🔍 Tampilkan
                        </button>
                        <div style={{ flex: 1 }}></div>
                        <button
                            className="btn btn-secondary"
                            onClick={handlePrint}
                        >
                            🖨️ Cetak / PDF
                        </button>
                    </div>

                    <div className="table-container">
                        {loading && <div className="p-4 text-center">Memuat data...</div>}

                        {!loading && (
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Kode</th>
                                        <th>Nama Barang</th>
                                        <th>Satuan</th>
                                        <th className="text-right">Stok Awal</th>
                                        <th className="text-right">Masuk</th>
                                        <th className="text-right">Keluar</th>
                                        <th className="text-right">Stok Akhir</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {mutationData.map(item => (
                                        <tr key={item.id}>
                                            <td>{item.item_code}</td>
                                            <td>{item.item_name}</td>
                                            <td>{item.unit}</td>
                                            <td className="text-right">{item.openingStock}</td>
                                            <td className="text-right text-success">{item.totalIn > 0 ? `+${item.totalIn}` : '-'}</td>
                                            <td className="text-right text-danger">{item.totalOut > 0 ? `-${item.totalOut}` : '-'}</td>
                                            <td className="text-right font-bold">{item.closingStock}</td>
                                        </tr>
                                    ))}
                                    {mutationData.length === 0 && (
                                        <tr>
                                            <td colSpan="7" className="text-center">Tidak ada data untuk periode ini</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </>
            )}
        </div>

    );
}
