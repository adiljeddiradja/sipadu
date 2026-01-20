import CredentialsProvider from 'next-auth/providers/credentials';
import { getUserByUsername, verifyPassword } from '@/lib/models/user';

export const authOptions = {
    providers: [
        CredentialsProvider({
            name: 'Credentials',
            credentials: {
                username: { label: "Username", type: "text" },
                password: { label: "Password", type: "password" },
                otp: { label: "OTP", type: "text" }
            },
            async authorize(credentials) {
                if (!credentials?.username || !credentials?.password) {
                    throw new Error('Username dan password harus diisi');
                }

                // Dynamically import to avoid init issues if any
                const { getUserByUsername, verifyPassword, saveOTP, verifyOTP } = await import('@/lib/models/user');
                const { sendOTPEmail } = await import('@/lib/email');

                const user = await getUserByUsername(credentials.username);

                if (!user) {
                    throw new Error('Username atau password salah');
                }

                const isValid = await verifyPassword(credentials.password, user.password);

                if (!isValid) {
                    throw new Error('Username atau password salah');
                }

                // === OTP HANDLING ===
                // If OTP is provided, verify it
                if (credentials.otp) {
                    // We verify using the user's email (stored in DB) and the provided OTP
                    if (!user.email) {
                        throw new Error('Akun ini belum memiliki email untuk verifikasi OTP');
                    }

                    const verification = await verifyOTP(user.email, credentials.otp);

                    if (!verification.valid) {
                        throw new Error('Kode OTP salah atau kadaluarsa');
                    }

                    // OTP Valid
                } else {
                    // OTP NOT provided - Generate and Send
                    if (!user.email) {
                        throw new Error('Akun ini belum memiliki email. Hubungi admin.');
                    }

                    const otp = Math.floor(100000 + Math.random() * 900000).toString();
                    await saveOTP(user.id, otp);
                    await sendOTPEmail(user.email, otp);

                    // Throw specific error to trigger UI to show OTP input
                    throw new Error('OTP_REQUIRED');
                }

                return {
                    id: user.id.toString(),
                    name: user.full_name,
                    email: user.username,
                    role: user.role
                };
            }
        })
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.role = user.role;
                token.id = user.id;
            }
            return token;
        },
        async session({ session, token }) {
            if (session?.user) {
                session.user.role = token.role;
                // Fallback to sub if id is missing (sub is standard JWT subject/ID)
                session.user.id = token.id || token.sub;
            }
            return session;
        }
    },
    pages: {
        signIn: '/auth/login',
    },
    session: {
        strategy: 'jwt',
        maxAge: 24 * 60 * 60, // 24 hours
    },
    secret: process.env.NEXTAUTH_SECRET,
};

// ============= PERMISSIONS & HELPERS =============
import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';

export const PERMISSIONS = {
    MANAGE_USERS: 'manage_users',
    MANAGE_DOCUMENTS: 'manage_documents',
    VIEW_DOCUMENTS: 'view_documents'
};

export async function requireAuth(requiredPermission = null) {
    const session = await getServerSession(authOptions);

    if (!session) {
        return { error: 'Unauthorized', status: 401 };
    }

    if (requiredPermission) {
        const role = session.user.role;

        // Admin has all permissions
        if (role === 'admin') {
            return { session };
        }

        switch (requiredPermission) {
            case PERMISSIONS.MANAGE_USERS:
                if (role !== 'admin') return { error: 'Forbidden', status: 403 };
                break;
            case PERMISSIONS.MANAGE_DOCUMENTS:
                if (role !== 'admin' && role !== 'operator') return { error: 'Forbidden', status: 403 };
                break;
            // VIEW_DOCUMENTS is allowed for all authenticated users (including generic 'user')
            case PERMISSIONS.VIEW_DOCUMENTS:
                break;
        }
    }

    return { session };
}

export function createSuccessResponse(data, status = 200) {
    return NextResponse.json(data, { status });
}

export function createErrorResponse(message, status = 500) {
    return NextResponse.json({ error: message }, { status });
}
