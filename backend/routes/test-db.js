const db = require('../db'); // Adjust path if needed

(async () => {
    try {
        const [rows] = await db.query('SELECT NOW()');
        console.log('✅ Connection successful. Current time from DB:', rows[0]['NOW()']);
        process.exit(0);
    } catch (error) {
        console.error('❌ Connection failed:', error.message);
        process.exit(1);
    }
})();
