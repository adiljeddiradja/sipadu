'use client';

import { useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar'; // Careful with redundancy, but needed for non-print view if not using MainLayout properly, but let's stick to consistent MainLayout usage.
// Actually, if Layout is wrapping everything, we don't need Navbar here if we want to avoid duplication like before.
// However, the previous fix involved REMOVING Navbar from pages. I will do the same here.

import '@/app/inventory/inventory.css'; // Reuse inventory styles including print

export default function LnfReportPage() {
    const { data: session, status } = useSession();
    const router = useRouter();

    // Default to current month
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

    const [startDate, setStartDate] = useState(firstDay);
    const [endDate, setEndDate] = useState(lastDay);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (status === 'unauthenticated') router.push('/auth/login');
    }, [status, router]);

    const fetchReport = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/lost-found/report?startDate=${startDate}&endDate=${endDate}`);
            const result = await res.json();
            if (res.ok) {
                setData(result);
            } else {
                alert(result.error);
            }
        } catch (error) {
            console.error('Failed to fetch report', error);
        } finally {
            setLoading(false);
        }
    };

    if (status !== 'authenticated') return null;

    return (
        <div className="inv-container">
            <div className="inv-header">
                <div>
                    <h1>📄 Laporan & Mutasi Lost Found</h1>
                    <p className="no-print text-gray-500">Rekap barang temuan dan pengambilan</p>
                </div>
                <div className="no-print flex gap-2">
                    <button onClick={() => window.print()} className="btn btn-primary" disabled={!data}>
                        🖨️ Cetak Laporan
                    </button>
                    <Link href="/lost-found" className="btn btn-secondary">
                        Kembali
                    </Link>
                </div>
            </div>

            {/* Filter Section - Hidden on Print */}
            <div className="filter-section no-print" style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem' }}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Dari Tanggal</label>
                        <input
                            type="date"
                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Sampai Tanggal</label>
                        <input
                            type="date"
                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>
                    <div>
                        <button
                            onClick={fetchReport}
                            disabled={loading}
                            className="w-full btn btn-primary flex justify-center items-center gap-2"
                        >
                            {loading ? 'Memuat...' : '🔍 Tampilkan Data'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Print Header Only */}
            <div className="print-only mb-6 text-center hidden">
                <h2 className="text-2xl font-bold">LAPORAN MUTASI BARANG TEMUAN</h2>
                <p>Periode: {new Date(startDate).toLocaleDateString('id-ID')} s.d {new Date(endDate).toLocaleDateString('id-ID')}</p>
            </div>

            {data && (
                <div className="space-y-8">
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 no-print">
                        <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                            <h3 className="text-blue-800 font-semibold">Total Ditemukan (Masuk)</h3>
                            <p className="text-2xl font-bold text-blue-600">{data.summary.totalFound}</p>
                        </div>
                        <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                            <h3 className="text-green-800 font-semibold">Total Diklaim (Keluar)</h3>
                            <p className="text-2xl font-bold text-green-600">{data.summary.totalClaimed}</p>
                        </div>
                    </div>

                    {/* Section 1: Barang Masuk (Temuan) */}
                    <div>
                        <h3 className="text-lg font-bold mb-3 border-b pb-2">📥 Barang Masuk (Ditemukan)</h3>
                        {data.foundItems.length === 0 ? (
                            <p className="text-gray-500 italic">Tidak ada data.</p>
                        ) : (
                            <table className="data-table w-full text-sm">
                                <thead>
                                    <tr>
                                        <th>Tanggal</th>
                                        <th>Kode</th>
                                        <th>Nama Barang</th>
                                        <th>Kategori</th>
                                        <th>Lokasi Temuan</th>
                                        <th>Penemu</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.foundItems.map(item => (
                                        <tr key={item.id}>
                                            <td>{new Date(item.created_at).toLocaleDateString('id-ID')}</td>
                                            <td>{item.item_code}</td>
                                            <td>{item.item_name}</td>
                                            <td>{item.category_name}</td>
                                            <td>{item.found_location}</td>
                                            <td>{item.finder_name}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* Section 2: Barang Keluar (Diklaim) */}
                    <div className="break-before-page">
                        <h3 className="text-lg font-bold mb-3 border-b pb-2">📤 Barang Keluar (Diklaim)</h3>
                        {data.claimedItems.length === 0 ? (
                            <p className="text-gray-500 italic">Tidak ada data.</p>
                        ) : (
                            <table className="data-table w-full text-sm">
                                <thead>
                                    <tr>
                                        <th>Tanggal Klaim</th>
                                        <th>Kode</th>
                                        <th>Nama Barang</th>
                                        <th>Pengambil</th>
                                        <th>No. Telp</th>
                                        <th>ID Identitas</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.claimedItems.map(item => (
                                        <tr key={item.id}>
                                            <td>{new Date(item.claimed_at).toLocaleDateString('id-ID')}</td>
                                            <td>{item.item_code}</td>
                                            <td>{item.item_name}</td>
                                            <td>{item.claimant_name}</td>
                                            <td>{item.claimant_phone}</td>
                                            <td>{item.claimant_id_type} / {item.claimant_id_number}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    <div className="print-footer mt-12 pt-8 border-t hidden print:block">
                        <div className="flex justify-between text-center">
                            <div>
                                <p>Mengetahui,</p>
                                <p>Kepala Sub Bagian Tata Usaha</p>
                                <br /><br /><br />
                                <p>( ................................. )</p>
                            </div>
                            <div>
                                <p>Jambi, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                                <p>Petugas Barang</p>
                                <br /><br /><br />
                                <p>( {session?.user?.name || '.................................'} )</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
