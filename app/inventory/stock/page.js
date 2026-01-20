'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import '../inventory.css';

export default function StockPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login');
        } else if (status === 'authenticated') {
            fetchItems();
        }
    }, [status, router]);

    const fetchItems = async () => {
        try {
            const response = await fetch('/api/inventory/items');
            const data = await response.json();
            setItems(data.items || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (status === 'loading' || loading) {
        return <div className="loading-container"><div className="spinner"></div></div>;
    }

    if (!session) return null;

    const filteredItems = items.filter(item => {
        if (filter === 'low') return item.stock_available <= item.min_stock;
        if (filter === 'available') return item.stock_available > item.min_stock;
        return item.status === 'active';
    });

    return (
        <>
            <div className="inv-container">
                <div className="inv-header" style={{ justifyContent: 'space-between', alignItems: 'center', display: 'flex' }}>
                    <h1>📊 Stok Barang</h1>
                    <button onClick={() => window.print()} className="btn btn-primary">
                        🖨️ Cetak List
                    </button>
                </div>

                <div className="filter-section">
                    <div className="filter-tabs">
                        <button
                            className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
                            onClick={() => setFilter('all')}
                        >
                            Semua
                        </button>
                        <button
                            className={`filter-tab ${filter === 'available' ? 'active' : ''}`}
                            onClick={() => setFilter('available')}
                        >
                            Stok Cukup
                        </button>
                        <button
                            className={`filter-tab ${filter === 'low' ? 'active' : ''}`}
                            onClick={() => setFilter('low')}
                        >
                            Stok Rendah
                        </button>
                    </div>
                </div>

                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Kode</th>
                                <th>Nama Barang</th>
                                <th>Satuan</th>
                                <th>Stok Tersedia</th>
                                <th>Min. Stok</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredItems.map(item => (
                                <tr key={item.id}>
                                    <td>{item.item_code}</td>
                                    <td>{item.item_name}</td>
                                    <td>{item.unit}</td>
                                    <td>
                                        <span className={item.stock_available <= item.min_stock ? 'text-danger' : ''}>
                                            {item.stock_available}
                                        </span>
                                    </td>
                                    <td>{item.min_stock}</td>
                                    <td>
                                        {item.stock_available <= item.min_stock ? (
                                            <span className="badge badge-warning">Stok Rendah</span>
                                        ) : (
                                            <span className="badge badge-success">Tersedia</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}
