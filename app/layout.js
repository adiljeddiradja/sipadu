import { Inter } from 'next/font/google';
import './globals.css';
import Providers from './providers';
import MainLayout from '@/components/MainLayout';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
    title: 'SIPADU ASN - UPT BKN Jambi',
    description: 'Sarana Integrasi Pengelolaan Administrasi & Data Unit UPT BKN Jambi',
};

export default function RootLayout({ children }) {
    return (
        <html lang="id">
            <body className={inter.className}>
                <Providers>
                    <MainLayout>
                        {children}
                    </MainLayout>
                </Providers>
            </body>
        </html>
    );
}
