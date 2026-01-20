'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import '../inventory.css';

export default function ReturnsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login');
        } else if (status === 'authenticated') {
            // if (session.user.role === 'user') {
            //     router.push('/inventory');
            // }
            fetchTransactions();
        }
    }, [status, router, session]);

    const fetchTransactions = async () => {
        try {
            const response = await fetch('/api/inventory/transactions?transactionType=withdrawal&excludeReturned=true');
            const data = await response.json();
            setTransactions(data.transactions || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleReturn = async (transaction) => {
        const confirm = window.confirm(
            `Kembalikan SEMUA barang dari transaksi ${transaction.transaction_number}?\n\n` +
            `Pegawai: ${transaction.employee_name}\n` +
            `Total Item: ${transaction.total_items}\n\n` +
            `Semua barang akan dikembalikan ke stok.`
        );

        if (!confirm) return;

        const reason = prompt('Alasan pengembalian (opsional):');

        setLoading(true);
        try {
            const response = await fetch('/api/inventory/returns/full', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    transactionId: transaction.id,
                    reason
                })
            });

            const data = await response.json();

            if (response.ok) {
                alert(`Pengembalian berhasil!\nNomor: ${data.returnNumber}`);
                fetchTransactions();
            } else {
                alert('Gagal: ' + data.error);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Terjadi kesalahan');
        } finally {
            setLoading(false);
        }
    };

    if (status === 'loading' || loading) {
        return <div className="loading-container"><div className="spinner"></div></div>;
    }

    if (!session) return null;

    const filteredTransactions = transactions.filter(t =>
        t.transaction_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.employee_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <>

            <div className="inv-container">
                <div className="inv-header">
                    <h1>🔄 Pengembalian Barang</h1>
                    <p>Klik tombol "Kembalikan" untuk mengembalikan semua barang dari transaksi</p>
                </div>

                <div className="inv-form">
                    <div className="form-group">
                        <label>Cari Transaksi</label>
                        <input
                            type="text"
                            placeholder="Cari berdasarkan nomor transaksi atau nama pegawai..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="table-container">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>No. Transaksi</th>
                                    <th>Tanggal</th>
                                    <th>Pegawai</th>
                                    <th>Total Item</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredTransactions.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>
                                            Tidak ada transaksi yang perlu dikembalikan
                                        </td>
                                    </tr>
                                ) : (
                                    filteredTransactions.map(trx => (
                                        <tr key={trx.id}>
                                            <td>{trx.transaction_number}</td>
                                            <td>{new Date(trx.created_at).toLocaleDateString('id-ID')}</td>
                                            <td>{trx.employee_name}</td>
                                            <td>{trx.total_items}</td>
                                            <td>
                                                <button
                                                    onClick={() => handleReturn(trx)}
                                                    className="btn btn-sm btn-success"
                                                    disabled={loading}
                                                >
                                                    ✅ Kembalikan
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}
