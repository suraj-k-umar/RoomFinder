const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,          // MySQL server address, e.g. localhost
    user: process.env.DB_USER,          // MySQL username
    password: process.env.DB_PASSWORD,  // MySQL password
    database: process.env.DB_NAME,      // Database name to connect
    waitForConnections: true,           // Agar connections max ho gaye, toh wait kare
    connectionLimit: 10,                // Max 10 concurrent connections allowed
    queueLimit: 0                      // Unlimited queue length
});

const promisePool = pool.promise();

// Test DB connection on startup
promisePool.query('SELECT 1')
    .then(() => {
        console.log('✅ Database connected successfully');
    })
    .catch((err) => {
        console.error('❌ Database connection failed:', err.message);
        process.exit(1); // Exit process if DB connection fails
    });

module.exports = promisePool;
