'use client';

import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import './Navbar.css';

export default function Navbar() {
    const { data: session } = useSession();
    const pathname = usePathname();

    if (!session) return null;

    const isActive = (path) => pathname?.startsWith(path);

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link href="/dashboard" className="navbar-brand">
                    <span className="navbar-logo">🚀 SIPADU ASN</span>
                </Link>

                <div className="navbar-menu">
                    <Link
                        href="/dashboard"
                        className={`navbar-link ${isActive('/dashboard') ? 'active' : ''}`}
                    >
                        🏠 Dashboard
                    </Link>

                    <Link
                        href="/documents"
                        className={`navbar-link ${isActive('/documents') ? 'active' : ''}`}
                    >
                        📚 Panduan Pegawai
                    </Link>

                    <Link
                        href="/lost-found"
                        className={`navbar-link ${isActive('/lost-found') ? 'active' : ''}`}
                    >
                        🔍 Lost & Found
                    </Link>

                    <Link
                        href="/inventory"
                        className={`navbar-link ${isActive('/inventory') ? 'active' : ''}`}
                    >
                        📦 Manajemen BHP
                    </Link>

                    {(session.user.role === 'admin' || session.user.role === 'operator') && (
                        <Link
                            href="/users"
                            className={`navbar-link ${isActive('/users') ? 'active' : ''}`}
                        >
                            👥 Users
                        </Link>
                    )}

                    <a
                        href="https://docs.google.com/spreadsheets/d/1ZeApczfP47H5BZRTI3p4AbJKOqn3VJiunqCSCSbylMY/edit?gid=1995360154#gid=1995360154"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="navbar-link"
                    >
                        📊 BESI
                    </a>
                </div>

                <div className="navbar-user">
                    <div className="user-info">
                        <span className="user-name">{session.user.name}</span>
                        <span className="user-role">{session.user.role}</span>
                    </div>
                    <button onClick={() => signOut({ callbackUrl: '/auth/login' })} className="btn-logout">
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
}
