// certificatesRoute.js

const express = require('express');
const router = express.Router();
const pool = require('../db');  // MySQL connection



// certificatesRoute.js

router.post('/save-certificate', async (req, res) => {
    const { userId, videoId } = req.body;
    console.log('Received certificate request with:', { userId, videoId });

    if (!userId || !videoId) {
        return res.status(400).json({ error: 'User ID and Video ID are required.' });
    }

    try {
        // Check if certificate already exists for this user and video
        const [existingCerts] = await pool.query(
            'SELECT * FROM certificates WHERE user_id = ? AND video_id = ?',
            [userId, videoId]
        );

        if (existingCerts.length > 0) {
            // Certificate already exists
            return res.status(400).json({ error: 'Certificate already received for this video.' });
        }

        const completedAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
        const [result] = await pool.query(
            'INSERT INTO certificates (user_id, video_id, completed_at) VALUES (?, ?, ?)',
            [userId, videoId, completedAt]
        );
        console.log('Certificate inserted with ID:', result.insertId);
        res.status(200).json({ success: true, certificateId: result.insertId });
    } catch (err) {
        console.error('Error saving certificate:', err);
        res.status(500).json({ error: 'Failed to save certificate.' });
    }
});




// Fetch certificate by certificate_id
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    console.log(`Fetching certificate with ID: ${id}`);

    try {
        // Ensure the certificate query includes username and title
        const [rows] = await pool.query(
            'SELECT certificates.certificate_id, certificates.user_id, certificates.video_id, certificates.completed_at, users.username, videos.title ' +
            'FROM certificates ' +
            'JOIN users ON certificates.user_id = users.user_id ' +
            'JOIN videos ON certificates.video_id = videos.video_id ' +
            'WHERE certificates.certificate_id = ?',
            [id]
        );

        if (rows.length === 0) {
            console.log(`Certificate with ID ${id} not found.`);
            return res.status(404).json({ error: 'Certificate not found.' });
        }

        const certificate = rows[0];
        console.log(`Fetched certificate: ${JSON.stringify(certificate)}`);
        res.json(certificate);
    } catch (err) {
        console.error('Error fetching certificate:', err);
        res.status(500).json({ error: 'Failed to fetch certificate.' });
    }
});


// Fetch certificates by user_id
router.get('/by-user/:userId', async (req, res) => {
    const { userId } = req.params;
    try {
        const [rows] = await pool.query(
            'SELECT certificates.certificate_id, certificates.video_id, certificates.completed_at, videos.title ' +
            'FROM certificates ' +
            'JOIN videos ON certificates.video_id = videos.video_id ' +
            'WHERE certificates.user_id = ?',
            [userId]
        );
        if (rows.length === 0) {
            return res.status(404).json({ error: 'No certificates found for this user.' });
        }
        res.json(rows);  // Send all certificates for the user
    } catch (err) {
        console.error('Error fetching certificates:', err);
        res.status(500).json({ error: 'Failed to fetch certificates.' });
    }
});

module.exports = router;
