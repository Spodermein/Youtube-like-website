// testRoute.js

const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/ping', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS result');
    res.json({ message: 'Connected!', result: rows[0].result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;