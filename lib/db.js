import mysql from 'mysql2/promise';

// Use global variable to cache pool in development to avoid "Too many connections"
let pool;

export function getPool() {
    if (!pool) {
        // Check if we have a global pool (for development hot-reload)
        if (process.env.NODE_ENV === 'development' && global.mysqlPool) {
            pool = global.mysqlPool;
        } else {
            pool = mysql.createPool({
                host: process.env.DB_HOST || 'localhost',
                user: process.env.DB_USER || 'root',
                password: process.env.DB_PASSWORD || '',
                database: process.env.DB_NAME || 'panduan_kinerja_db',
                waitForConnections: true,
                connectionLimit: 10,
                queueLimit: 0,
                enableKeepAlive: true,
                keepAliveInitialDelay: 0
            });

            // Save to global in development
            if (process.env.NODE_ENV === 'development') {
                global.mysqlPool = pool;
            }
        }
    }
    return pool;
}

export async function query(sql, params) {
    const pool = getPool();
    const [results] = await pool.execute(sql, params);
    return results;
}

export async function transaction(callback) {
    const pool = getPool();
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();
        const result = await callback(connection);
        await connection.commit();
        return result;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

export default { getPool, query, transaction };
