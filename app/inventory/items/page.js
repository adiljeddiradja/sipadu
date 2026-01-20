'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import '../inventory.css';

export default function ItemsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingItem, setEditingItem] = useState(null); // New state for editing
    const [formData, setFormData] = useState({
        itemCode: '',
        itemName: '',
        unit: '',
        stockAvailable: 0,
        minStock: 0,
        status: 'active'
    });

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login');
        } else if (status === 'authenticated') {
            if (session.user.role !== 'admin') {
                router.push('/inventory');
            }
            fetchItems();
        }
    }, [status, router, session]);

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

    const handleEdit = (item) => {
        setEditingItem(item);
        setFormData({
            itemCode: item.item_code,
            itemName: item.item_name,
            unit: item.unit,
            stockAvailable: item.stock_available,
            minStock: item.min_stock,
            status: item.status
        });
        setShowForm(true);
    };

    const resetForm = () => {
        setShowForm(false);
        setEditingItem(null);
        setFormData({ itemCode: '', itemName: '', unit: '', stockAvailable: 0, minStock: 0, status: 'active' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const url = '/api/inventory/items';
            const method = editingItem ? 'PUT' : 'POST';
            const body = editingItem ? { ...formData, id: editingItem.id } : formData;

            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (response.ok) {
                alert(editingItem ? 'Barang berhasil diperbarui!' : 'Barang berhasil ditambahkan!');
                resetForm();
                fetchItems();
            } else {
                const data = await response.json();
                alert('Gagal: ' + data.error);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Terjadi kesalahan');
        } finally {
            setLoading(false);
        }
    };

    const handleStockAdjustment = async (itemId, addQuantity) => {
        if (isNaN(addQuantity) || addQuantity <= 0) {
            alert('Jumlah harus berupa angka positif');
            return;
        }

        const reason = prompt('Keterangan barang masuk:');
        if (!reason) {
            alert('Keterangan harus diisi');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch('/api/inventory/stock-in', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    itemId,
                    quantity: addQuantity,
                    notes: reason
                })
            });

            if (response.ok) {
                const data = await response.json();
                alert(`Barang masuk berhasil dicatat!\nNomor: ${data.transactionNumber}`);
                fetchItems();
            } else {
                const data = await response.json();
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

    if (!session || session.user.role !== 'admin') return null;

    return (

        <div className="inv-container">
            <div className="inv-header">
                <h1>⚙️ Master Data Barang</h1>
                <button onClick={() => { resetForm(); setShowForm(!showForm); }} className="btn btn-primary">
                    {showForm ? 'Tutup Form' : '➕ Tambah Barang'}
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} className="inv-form">
                    <h3 style={{ marginBottom: '1rem' }}>{editingItem ? 'Edit Barang' : 'Tambah Barang Baru'}</h3>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Kode Barang (Opsional)</label>
                            <input
                                type="text"
                                value={formData.itemCode}
                                onChange={(e) => setFormData({ ...formData, itemCode: e.target.value })}
                                placeholder="Kosongkan untuk auto-generate"
                                disabled={editingItem} // Disable item code editing
                            />
                        </div>
                        <div className="form-group">
                            <label>Nama Barang *</label>
                            <input
                                type="text"
                                value={formData.itemName}
                                onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                                required
                                placeholder="Contoh: Kertas A4"
                            />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Satuan *</label>
                            <input
                                type="text"
                                value={formData.unit}
                                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                                required
                                placeholder="Contoh: Rim, Pcs, Box"
                            />
                        </div>
                        <div className="form-group">
                            <label>Stok {editingItem ? '(Edit via Barang Masuk)' : 'Awal'}</label>
                            <input
                                type="text"
                                value={formData.stockAvailable}
                                onChange={(e) => {
                                    const val = e.target.value.replace(/[^0-9]/g, '');
                                    setFormData({ ...formData, stockAvailable: val === '' ? 0 : parseInt(val) });
                                }}
                                disabled={editingItem} // Disable direct stock editing
                                title="Gunakan fitur Barang Masuk untuk menambah stok"
                                placeholder="0"
                            />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Minimum Stok</label>
                            <input
                                type="text"
                                value={formData.minStock}
                                onChange={(e) => {
                                    const val = e.target.value.replace(/[^0-9]/g, '');
                                    setFormData({ ...formData, minStock: val === '' ? 0 : parseInt(val) });
                                }}
                                placeholder="0"
                            />
                            <small>Alert akan muncul jika stok di bawah nilai ini</small>
                        </div>
                        <div className="form-group">
                            <label>Status</label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                            >
                                <option value="active">Aktif</option>
                                <option value="inactive">Tidak Aktif</option>
                            </select>
                        </div>
                    </div>
                    <div className="form-actions">
                        <button type="button" onClick={resetForm} className="btn btn-secondary">
                            Batal
                        </button>
                        <button type="submit" disabled={loading} className="btn btn-primary">
                            {loading ? 'Menyimpan...' : (editingItem ? 'Update Barang' : 'Simpan Barang')}
                        </button>
                    </div>
                </form>
            )}

            <div className="table-container">
                <h2>Daftar Barang</h2>
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Kode</th>
                            <th>Nama Barang</th>
                            <th>Satuan</th>
                            <th>Stok</th>
                            <th>Min. Stok</th>
                            <th>Status</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map(item => (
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
                                    <span className={`badge ${item.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                                        {item.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                                    </span>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '5px' }}>
                                        <button
                                            onClick={() => handleEdit(item)}
                                            className="btn btn-sm btn-secondary"
                                            style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
                                        >
                                            ✏️ Edit
                                        </button>
                                        <button
                                            onClick={() => {
                                                const addQty = prompt(`Stok saat ini: ${item.stock_available}\nMasukkan jumlah barang yang masuk:`, '0');
                                                if (addQty !== null && parseInt(addQty) > 0) {
                                                    handleStockAdjustment(item.id, parseInt(addQty));
                                                }
                                            }}
                                            className="btn btn-sm btn-success"
                                            style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
                                        >
                                            ➕ Masuk
                                        </button>
                                        <button
                                            onClick={async () => {
                                                if (confirm(`Yakin ingin menghapus ${item.item_name}?`)) {
                                                    setLoading(true);
                                                    try {
                                                        const response = await fetch(`/api/inventory/items?id=${item.id}`, {
                                                            method: 'DELETE'
                                                        });
                                                        const data = await response.json();
                                                        if (response.ok) {
                                                            alert('Barang berhasil dihapus');
                                                            fetchItems();
                                                        } else {
                                                            alert('Gagal: ' + data.error);
                                                        }
                                                    } catch (error) {
                                                        console.error('Error:', error);
                                                        alert('Terjadi kesalahan');
                                                    } finally {
                                                        setLoading(false);
                                                    }
                                                }
                                            }}
                                            className="btn btn-sm btn-danger"
                                            style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
                                        >
                                            🗑️ Hapus
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

    );
}
