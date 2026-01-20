export { default } from 'next-auth/middleware';

export const config = {
    matcher: [
        '/dashboard/:path*',
        '/documents/:path*',
        '/archive/:path*',
        '/users/:path*',
        '/api/documents/:path*',
        '/api/archive/:path*',
        '/api/users/:path*',
    ]
};
