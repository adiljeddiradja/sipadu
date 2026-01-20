'use client';

import { useSession, signOut } from 'next-auth/react';
import './TopBar.css';

export default function TopBar({ onMenuClick }) {
    const { data: session } = useSession();

    if (!session) return null;

    return (
        <header className="topbar">
            <button className="menu-toggle" onClick={onMenuClick}>
                ☰
            </button>

            <div className="topbar-spacer"></div>

            <div className="user-profile">
                <div className="user-info-text">
                    <span className="user-name">{session.user.name}</span>
                    <span className="user-role-badge">{session.user.role}</span>
                </div>
                <div className="user-avatar">
                    {session.user.name.charAt(0).toUpperCase()}
                </div>
                <button onClick={() => signOut({ callbackUrl: '/auth/login' })} className="btn-logout-icon" title="Logout">
                    🚪
                </button>
            </div>
        </header>
    );
}
