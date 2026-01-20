'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';

export default function UsersPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        fullName: '',
        role: 'user',
        email: ''
    });
    const [error, setError] = useState('');

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login');
        } else if (status === 'authenticated') {
            if (session.user.role !== 'admin') {
                router.push('/dashboard');
            } else {
                fetchUsers();
            }
        }
    }, [status, session, router]);

    const fetchUsers = async () => {
        try {
            const response = await fetch('/api/users');
            const data = await response.json();

            if (data.users) {
                setUsers(data.users);
            }
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                alert('Pengguna berhasil ditambahkan!');
                setShowModal(false);
                setFormData({ username: '', password: '', fullName: '', role: 'user', email: '' });
                fetchUsers();
            } else {
                setError(data.error || 'Gagal menambahkan pengguna');
            }
        } catch (error) {
            console.error('Error creating user:', error);
            setError('Terjadi kesalahan');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Apakah Anda yakin ingin menghapus pengguna ini?')) return;

        try {
            const response = await fetch(`/api/users/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                alert('Pengguna berhasil dihapus');
                fetchUsers();
            } else {
                const data = await response.json();
                alert(data.error || 'Gagal menghapus pengguna');
            }
        } catch (error) {
            console.error('Error deleting user:', error);
            alert('Terjadi kesalahan');
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getRoleBadgeClass = (role) => {
        switch (role) {
            case 'admin': return 'badge-error';
            case 'operator': return 'badge-warning';
            default: return 'badge-primary';
        }
    };

    if (status === 'loading' || loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    if (!session || session.user.role !== 'admin') return null;

    return (

        <div className="container" style={{ paddingTop: 'var(--spacing-2xl)' }}>
            <div className="documents-header">
                <div>
                    <h1>👥 Manajemen Pengguna</h1>
                    <p className="text-gray-600">Kelola pengguna dan hak akses sistem</p>
                </div>
                <button onClick={() => setShowModal(true)} className="btn btn-primary">
                    ➕ Tambah Pengguna
                </button>
            </div>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Username</th>
                            <th>Nama Lengkap</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Tanggal Dibuat</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((user) => (
                            <tr key={user.id}>
                                <td><strong>{user.username}</strong></td>
                                <td>{user.full_name}</td>
                                <td>{user.email || '-'}</td>
                                <td>
                                    <span className={`badge ${getRoleBadgeClass(user.role)}`}>
                                        {user.role}
                                    </span>
                                </td>
                                <td className="text-sm">{formatDate(user.created_at)}</td>
                                <td>
                                    <button
                                        onClick={() => handleDelete(user.id)}
                                        className="btn btn-danger btn-sm"
                                        disabled={user.id === parseInt(session.user.id)}
                                    >
                                        🗑️ Hapus
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Tambah Pengguna Baru</h2>
                            <button onClick={() => setShowModal(false)} className="btn btn-secondary btn-sm">
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                {error && (
                                    <div className="alert alert-error">
                                        {error}
                                    </div>
                                )}

                                <div className="form-group">
                                    <label htmlFor="username" className="form-label">Username *</label>
                                    <input
                                        id="username"
                                        type="text"
                                        className="form-input"
                                        value={formData.username}
                                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="fullName" className="form-label">Nama Lengkap *</label>
                                    <input
                                        id="fullName"
                                        type="text"
                                        className="form-input"
                                        value={formData.fullName}
                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="email" className="form-label">Email (Opsional)</label>
                                    <input
                                        id="email"
                                        type="email"
                                        className="form-input"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        placeholder="user@example.com"
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="password" className="form-label">Password *</label>
                                    <input
                                        id="password"
                                        type="password"
                                        className="form-input"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="role" className="form-label">Role *</label>
                                    <select
                                        id="role"
                                        className="form-select"
                                        value={formData.role}
                                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                        required
                                    >
                                        <option value="user">User (Read Only)</option>
                                        <option value="operator">Operator (CRUD Dokumen)</option>
                                        <option value="admin">Admin (Full Access)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
                                    Batal
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Tambah Pengguna
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>

    );
}
