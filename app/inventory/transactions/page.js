'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import '../inventory.css';

export default function TransactionsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [employees, setEmployees] = useState([]);
    const [items, setItems] = useState([]);
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        employeeId: '',
        notes: ''
    });
    const [selectedItem, setSelectedItem] = useState({ itemId: '', quantity: 1 });

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login');
        } else if (status === 'authenticated') {
            // if (session.user.role === 'user') {
            //     router.push('/inventory');
            // }
            fetchData();
        }
    }, [status, router, session]);

    const fetchData = async () => {
        try {
            const [empRes, itemsRes] = await Promise.all([
                fetch('/api/inventory/employees'),
                fetch('/api/inventory/items')
            ]);
            const empData = await empRes.json();
            const itemsData = await itemsRes.json();
            setEmployees(empData.employees?.filter(e => e.status === 'active') || []);
            setItems(itemsData.items?.filter(i => i.status === 'active' && i.stock_available > 0) || []);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const addToCart = () => {
        if (!selectedItem.itemId || selectedItem.quantity < 1) {
            alert('Pilih barang dan jumlah yang valid');
            return;
        }

        const item = items.find(i => i.id === parseInt(selectedItem.itemId));
        if (!item) return;

        if (selectedItem.quantity > item.stock_available) {
            alert(`Stok tidak mencukupi! Tersedia: ${item.stock_available} ${item.unit}`);
            return;
        }

        const existingIndex = cart.findIndex(c => c.itemId === item.id);
        if (existingIndex >= 0) {
            const newCart = [...cart];
            newCart[existingIndex].quantity += selectedItem.quantity;
            setCart(newCart);
        } else {
            setCart([...cart, {
                itemId: item.id,
                itemName: item.item_name,
                unit: item.unit,
                quantity: selectedItem.quantity,
                stockAvailable: item.stock_available
            }]);
        }

        setSelectedItem({ itemId: '', quantity: 1 });
    };

    const removeFromCart = (itemId) => {
        setCart(cart.filter(c => c.itemId !== itemId));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.employeeId) {
            alert('Pilih pegawai');
            return;
        }

        if (cart.length === 0) {
            alert('Tambahkan minimal 1 barang');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch('/api/inventory/transactions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    employeeId: parseInt(formData.employeeId),
                    notes: formData.notes,
                    items: cart.map(c => ({ itemId: c.itemId, quantity: c.quantity }))
                })
            });

            const data = await response.json();

            if (response.ok) {
                alert(`Transaksi berhasil!\nNomor: ${data.transactionNumber}`);
                router.push(`/inventory/transactions/${data.transactionId}`);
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

    if (status === 'loading') {
        return <div className="loading-container"><div className="spinner"></div></div>;
    }

    if (!session) return null;

    return (

        <div className="inv-container">
            <div className="form-header">
                <h1>📋 Pengambilan Barang</h1>
                <p>Catat transaksi pengambilan barang habis pakai</p>
            </div>

            <form onSubmit={handleSubmit} className="inv-form">
                <div className="form-section">
                    <h2>Informasi Pegawai</h2>

                    <div className="form-group">
                        <label>Pegawai *</label>
                        <select
                            value={formData.employeeId}
                            onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                            required
                        >
                            <option value="">Pilih pegawai</option>
                            {employees.map(emp => (
                                <option key={emp.id} value={emp.id}>
                                    {emp.employee_code} - {emp.full_name}
                                    {emp.department && ` (${emp.department})`}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Catatan</label>
                        <textarea
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            rows="2"
                            placeholder="Catatan tambahan (opsional)"
                        />
                    </div>
                </div>

                <div className="form-section">
                    <h2>Tambah Barang</h2>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Barang</label>
                            <select
                                value={selectedItem.itemId}
                                onChange={(e) => setSelectedItem({ ...selectedItem, itemId: e.target.value })}
                            >
                                <option value="">Pilih barang</option>
                                {items.map(item => (
                                    <option key={item.id} value={item.id}>
                                        {item.item_name} (Stok: {item.stock_available} {item.unit})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Jumlah</label>
                            <input
                                type="text"
                                value={selectedItem.quantity}
                                onChange={(e) => {
                                    const val = e.target.value.replace(/[^0-9]/g, '');
                                    setSelectedItem({ ...selectedItem, quantity: val === '' ? '' : parseInt(val) });
                                }}
                                placeholder="0"
                            />
                        </div>
                    </div>

                    <button type="button" onClick={addToCart} className="btn btn-secondary">
                        ➕ Tambah ke Keranjang
                    </button>
                </div>

                <div className="cart-section">
                    <h3>Keranjang ({cart.length} item)</h3>
                    {cart.length === 0 ? (
                        <div className="cart-empty">Belum ada barang</div>
                    ) : (
                        <div className="cart-items">
                            {cart.map(item => (
                                <div key={item.itemId} className="cart-item">
                                    <div className="cart-item-info">
                                        <div className="cart-item-name">{item.itemName}</div>
                                        <div className="cart-item-qty">
                                            {item.quantity} {item.unit} (Stok: {item.stockAvailable})
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeFromCart(item.itemId)}
                                        className="cart-item-remove"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="form-actions">
                    <button type="button" onClick={() => router.back()} className="btn btn-secondary">
                        Batal
                    </button>
                    <button type="submit" disabled={loading || cart.length === 0} className="btn btn-primary">
                        {loading ? 'Menyimpan...' : 'Simpan Transaksi'}
                    </button>
                </div>
            </form>
        </div>

    );
}
