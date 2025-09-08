const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: '3.26.156.175', // Replace IP address if needed
    user: 'appuser',
    password: 'YourSecurePassword123!',
    database: 'skills_dev_db',
    waitForConnections: true,
    connectionLimit: 10,
});

module.exports = pool;
