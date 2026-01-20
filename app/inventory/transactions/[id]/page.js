'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import '../../inventory.css';

export default function TransactionReceiptPage({ params }) {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [transaction, setTransaction] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login');
        } else if (status === 'authenticated') {
            fetchTransaction();
        }
    }, [status, router]);

    const fetchTransaction = async () => {
        try {
            const response = await fetch(`/api/inventory/transactions/${params.id}`);
            const data = await response.json();
            setTransaction(data.transaction);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    if (status === 'loading' || loading) {
        return <div className="loading-container"><div className="spinner"></div></div>;
    }

    if (!transaction) {
        return (
            <>

                <div className="inv-container">
                    <div className="alert alert-info">
                        <p>Transaksi tidak ditemukan</p>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>

            <div className="inv-container">
                <div className="receipt-actions no-print">
                    <button onClick={() => router.back()} className="btn btn-secondary">
                        ← Kembali
                    </button>
                    <button onClick={handlePrint} className="btn btn-primary">
                        🖨️ Print / Download
                    </button>
                </div>

                <div className="receipt-container">
                    <div className="receipt-header">
                        <h1>BUKTI PENGAMBILAN BARANG</h1>
                        <div className="receipt-number">{transaction.transaction_number}</div>
                        <div className="receipt-date">
                            {new Date(transaction.created_at).toLocaleString('id-ID')}
                        </div>
                    </div>

                    <div className="receipt-body">
                        <div className="receipt-section">
                            <h3>Informasi Pegawai</h3>
                            <table className="info-table">
                                <tbody>
                                    <tr>
                                        <td>Kode Pegawai</td>
                                        <td>:</td>
                                        <td>{transaction.employee_code}</td>
                                    </tr>
                                    <tr>
                                        <td>Nama</td>
                                        <td>:</td>
                                        <td>{transaction.employee_name}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div className="receipt-section">
                            <h3>Detail Barang</h3>
                            <table className="items-table">
                                <thead>
                                    <tr>
                                        <th>No</th>
                                        <th>Nama Barang</th>
                                        <th>Jumlah</th>
                                        <th>Satuan</th>
                                        <th>Stok Sebelum</th>
                                        <th>Stok Sesudah</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {transaction.items && transaction.items.map((item, index) => (
                                        <tr key={item.id}>
                                            <td>{index + 1}</td>
                                            <td>{item.item_name}</td>
                                            <td>{item.quantity}</td>
                                            <td>{item.unit}</td>
                                            <td>{item.stock_before}</td>
                                            <td>{item.stock_after}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {transaction.notes && (
                            <div className="receipt-section">
                                <h3>Catatan</h3>
                                <p>{transaction.notes}</p>
                            </div>
                        )}

                        <div className="receipt-footer">
                            <div className="signature-section">
                                <div className="signature-box">
                                    <p>Operator</p>
                                    <div className="signature-line"></div>
                                    <p>{transaction.operator_name}</p>
                                </div>
                                <div className="signature-box">
                                    <p>Penerima</p>
                                    <div className="signature-line"></div>
                                    <p>{transaction.employee_name}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style jsx global>{`
                @media print {
                    .no-print {
                        display: none !important;
                    }
                    body {
                        print-color-adjust: exact;
                        -webkit-print-color-adjust: exact;
                    }
                }
            `}</style>
        </>
    );
}
