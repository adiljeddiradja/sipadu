'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function MainLayout({ children }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const pathname = usePathname();

    // Don't show layout on auth pages
    if (pathname && pathname.startsWith('/auth')) {
        return <>{children}</>;
    }

    return (
        <div style={{ display: 'flex', minHeight: '100vh', flexDirection: 'column' }}>
            {/* Sidebar (Fixed) */}
            <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 1000 }}>
                <div style={{ pointerEvents: 'auto' }}>
                    <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
                </div>
            </div>

            {/* Main Content Area */}
            <div style={{
                flex: 1,
                marginLeft: '0',
                transition: 'margin-left 0.3s ease',
                display: 'flex',
                flexDirection: 'column'
            }} className="main-wrapper">
                <style jsx global>{`
                    @media (min-width: 769px) {
                        .main-wrapper {
                            margin-left: 260px !important;
                        }
                    }
                `}</style>

                <TopBar onMenuClick={() => setSidebarOpen(true)} />

                <main style={{ padding: '2rem', flex: 1, background: '#f4f5fa' }}>
                    {children}
                </main>
            </div>
        </div>
    );
}
