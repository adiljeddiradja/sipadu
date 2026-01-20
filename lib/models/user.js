import { query } from '../db';
import bcrypt from 'bcryptjs';

export async function createUser(username, password, fullName, role = 'user', email = null) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await query(
        'INSERT INTO users (username, password, full_name, role, email) VALUES (?, ?, ?, ?, ?)',
        [username, hashedPassword, fullName, role, email]
    );
    return result.insertId;
}

export async function getUserByUsername(username) {
    const users = await query(
        'SELECT * FROM users WHERE username = ?',
        [username]
    );
    return users[0];
}

export async function getUserById(id) {
    const users = await query(
        'SELECT id, username, full_name, role, created_at FROM users WHERE id = ?',
        [id]
    );
    return users[0];
}

export async function getAllUsers() {
    return await query(
        'SELECT id, username, full_name, role, email, created_at FROM users ORDER BY created_at DESC'
    );
}

export async function updateUser(id, data) {
    const fields = [];
    const values = [];

    if (data.fullName) {
        fields.push('full_name = ?');
        values.push(data.fullName);
    }
    if (data.role) {
        fields.push('role = ?');
        values.push(data.role);
    }
    if (data.email) {
        fields.push('email = ?');
        values.push(data.email);
    }
    if (data.password) {
        const hashedPassword = await bcrypt.hash(data.password, 10);
        fields.push('password = ?');
        values.push(hashedPassword);
    }

    if (fields.length === 0) return;

    values.push(id);
    await query(
        `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
        values
    );
}

export async function deleteUser(id) {
    await query('DELETE FROM users WHERE id = ?', [id]);
}

export async function verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
}

// ============= AUTH FEATURE (OTP) =============

export async function getUserByEmail(email) {
    const users = await query('SELECT * FROM users WHERE email = ?', [email]);
    return users[0];
}

export async function saveOTP(userId, otp) {
    // Expiry 15 minutes from now
    const expiry = new Date(Date.now() + 15 * 60 * 1000);

    await query(
        'UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE id = ?',
        [otp, expiry, userId]
    );
}

export async function verifyOTP(email, otp) {
    const user = await getUserByEmail(email);
    if (!user) return { valid: false, message: 'Email tidak ditemukan' };

    if (user.reset_token !== otp) {
        return { valid: false, message: 'Kode OTP salah' };
    }

    if (new Date() > new Date(user.reset_token_expiry)) {
        return { valid: false, message: 'Kode OTP sudah kadaluarsa' };
    }

    return { valid: true, user };
}

export async function resetPassword(userId, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await query(
        'UPDATE users SET password = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?',
        [hashedPassword, userId]
    );
}
