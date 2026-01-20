const crypto = require('crypto');

// Generate random secret for NextAuth
const secret = crypto.randomBytes(32).toString('hex');

console.log('='.repeat(60));
console.log('NextAuth Secret Generator');
console.log('='.repeat(60));
console.log('\nGenerated Secret:');
console.log(secret);
console.log('\nTambahkan ke file .env.local:');
console.log(`NEXTAUTH_SECRET=${secret}`);
console.log('='.repeat(60));
