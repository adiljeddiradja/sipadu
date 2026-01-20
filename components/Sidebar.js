'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import './Sidebar.css';

export default function Sidebar({ isOpen, setIsOpen }) {
    const pathname = usePathname();
    const { data: session } = useSession();

    if (!session) return null;

    const isActive = (path) => pathname?.startsWith(path);
    const isAdminOrOperator = session.user.role === 'admin' || session.user.role === 'operator';

    const menuItems = [
        { href: '/dashboard', label: 'Dashboard', icon: '🏠' },
        { href: '/documents', label: 'Panduan Pegawai', icon: '📚' },
        { href: '/lost-found', label: 'Lost & Found', icon: '🔍' },
        { href: '/inventory', label: 'Manajemen BHP', icon: '📦' },
    ];

    if (isAdminOrOperator) {
        menuItems.push({ href: '/users', label: 'Users', icon: '👥' });
    }

    // Admin-only items
    if (session?.user?.role === 'admin') {
        menuItems.push({ href: '/admin/audit-log', label: 'Audit Log', icon: '📜' });
    }

    return (
        <>
            <div className={`sidebar-overlay ${isOpen ? 'open' : ''}`} onClick={() => setIsOpen(false)} />
            <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <span className="sidebar-logo">🚀 SIPADU ASN</span>
                </div>

                <div className="sidebar-menu">
                    {menuItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`sidebar-link ${isActive(item.href) ? 'active' : ''}`}
                            onClick={() => setIsOpen(false)}
                        >
                            <span className="link-icon">{item.icon}</span>
                            <span className="link-text">{item.label}</span>
                        </Link>
                    ))}

                    <div className="sidebar-divider"></div>

                    <a
                        href="https://docs.google.com/spreadsheets/d/1ZeApczfP47H5BZRTI3p4AbJKOqn3VJiunqCSCSbylMY/edit?gid=1995360154#gid=1995360154"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sidebar-link"
                    >
                        <span className="link-icon">📊</span>
                        <span className="link-text">BESI</span>
                    </a>
                </div>

                <div className="sidebar-footer">
                    <p className="footer-text">© 2026 UPT BKN Jambi</p>
                </div>
            </aside>
        </>
    );
}
