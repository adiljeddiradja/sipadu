'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import '../inventory.css';

export default function EmployeesPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        employeeCode: '',
        fullName: '',
        department: '',
        status: 'active'
    });

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login');
        } else if (status === 'authenticated') {
            if (session.user.role !== 'admin') {
                router.push('/inventory');
            }
            fetchEmployees();
        }
    }, [status, router, session]);

    const fetchEmployees = async () => {
        try {
            const response = await fetch('/api/inventory/employees');
            const data = await response.json();
            setEmployees(data.employees || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await fetch('/api/inventory/employees', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                alert('Pegawai berhasil ditambahkan!');
                setShowForm(false);
                setFormData({ employeeCode: '', fullName: '', department: '', status: 'active' });
                fetchEmployees();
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
        <>

            <div className="inv-container">
                <div className="inv-header">
                    <h1>👔 Data Pegawai</h1>
                    <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
                        {showForm ? 'Tutup Form' : '➕ Tambah Pegawai'}
                    </button>
                </div>

                {showForm && (
                    <form onSubmit={handleSubmit} className="inv-form">
                        <div className="form-row">
                            <div className="form-group">
                                <label>NIP/NIPPPK *</label>
                                <input
                                    type="text"
                                    value={formData.employeeCode}
                                    onChange={(e) => setFormData({ ...formData, employeeCode: e.target.value })}
                                    required
                                    placeholder="Contoh: 19800101..."
                                />
                            </div>
                            <div className="form-group">
                                <label>Nama Lengkap *</label>
                                <input
                                    type="text"
                                    value={formData.fullName}
                                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                    required
                                />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Jabatan</label>
                                <input
                                    type="text"
                                    value={formData.department}
                                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                    placeholder="Contoh: Pranata Komputer, Analis SDM"
                                />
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
                            <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary">
                                Batal
                            </button>
                            <button type="submit" disabled={loading} className="btn btn-primary">
                                {loading ? 'Menyimpan...' : 'Simpan'}
                            </button>
                        </div>
                    </form>
                )}

                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>NIP/NIPPPK</th>
                                <th>Nama Lengkap</th>
                                <th>Jabatan</th>
                                <th>Status</th>
                                <th>Terdaftar</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {employees.map(emp => (
                                <tr key={emp.id}>
                                    <td>{emp.employee_code}</td>
                                    <td>{emp.full_name}</td>
                                    <td>{emp.department || '-'}</td>
                                    <td>
                                        <span className={`badge ${emp.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                                            {emp.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                                        </span>
                                    </td>
                                    <td>{new Date(emp.created_at).toLocaleDateString('id-ID')}</td>
                                    <td>
                                        <button
                                            onClick={async () => {
                                                if (confirm(`Yakin ingin menghapus pegawai ${emp.full_name}?`)) {
                                                    setLoading(true);
                                                    try {
                                                        const response = await fetch(`/api/inventory/employees?id=${emp.id}`, {
                                                            method: 'DELETE'
                                                        });
                                                        const data = await response.json();
                                                        if (response.ok) {
                                                            alert('Pegawai berhasil dihapus');
                                                            fetchEmployees();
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
