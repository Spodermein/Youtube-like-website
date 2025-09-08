const express = require('express');
const router = express.Router();
const pool = require('../db');  // MySQL connection
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure the uploads directory exists
const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Setup multer to handle file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);  // Store video files in "uploads" folder
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname)); // Ensure unique filenames
    }
});

const upload = multer({ storage: storage });

// Video Upload Route
router.post('/upload', upload.single('videoFile'), async (req, res) => {
    const { title, categories, tutor_id, description } = req.body;

    if (!req.file) {
        return res.status(400).json({ message: 'No video file uploaded' });
    }

    try {
        const videoUrl = req.file.path.replace('uploads/', '');  // Path to uploaded video (stored in 'uploads' folder)

        // Insert video metadata into the MySQL database
        const [result] = await pool.query(
            'INSERT INTO videos (tutor_id, title, description, categories, video_url) VALUES (?, ?, ?, ?, ?)',
            [tutor_id, title, description, JSON.stringify(categories), videoUrl]
        );

        res.status(200).json({
            success: true,
            message: 'Video uploaded successfully!',
            videoId: result.insertId
        });
    } catch (err) {
        console.error('Error uploading video:', err);
        res.status(500).json({ error: 'Error uploading video' });
    }
});

// Get all videos from the database
router.get('/', async (req, res) => {
    try {
        const [videos] = await pool.query('SELECT video_id, title, video_url, categories,uploaded_at, no_likes, no_dislikes FROM videos');

        // Prepend the server's URL to the video URL for correct video access
        const fullVideos = videos.map(video => ({
            ...video,
            // Replace IP address if needed
            video_url: `http://3.26.156.175:5051/${video.video_url}`
        }));

        // Send the video data as JSON
        res.json(fullVideos);
    } catch (err) {
        console.error('Error fetching videos:', err);
        res.status(500).json({ message: 'Failed to fetch videos from the database.' });
    }
});

// Get all videos uploaded by a specific tutor
router.get('/by-tutor/:tutor_id', async (req, res) => {
    const { tutor_id } = req.params;

    try {
        const [videos] = await pool.query(
            'SELECT * FROM videos WHERE tutor_id = ?',
            [tutor_id]
        );

        // Prepend full URL to video file path
        const fullVideos = videos.map(video => ({
            ...video,
            // Replace IP address if needed
            video_url: `http://3.26.156.175:5051/${video.video_url}`
        }));

        res.json(fullVideos);
    } catch (err) {
        console.error('Error fetching tutor videos:', err);
        res.status(500).json({ error: 'Failed to fetch tutor videos.' });
    }
});


// Fetch a specific video by ID
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        // const [rows] = await pool.query('SELECT * FROM videos WHERE video_id = ?', [id]);
        const [rows] = await pool.query(`
            SELECT videos.*, users.username 
            FROM videos 
            JOIN users ON videos.tutor_id = users.user_id 
            WHERE videos.video_id = ?
        `, [id]);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Video not found.' });
        }

        const video = rows[0];
        // Replace IP address if needed
        video.video_url = `http://3.26.156.175:5051/${video.video_url}`;  // Full URL to the video
        res.json(video);  // Respond with the specific video metadata
    } catch (err) {
        console.error('Error fetching video:', err);
        res.status(500).json({ error: 'Failed to fetch video.' });
    }
});

router.post('/reaction', async (req, res) => {
    const { userId, videoId, type } = req.body;

    try {
        // Check if the user has already reacted to this video
        const [existingReactionRows] = await pool.query(
            'SELECT * FROM video_reactions WHERE user_id = ? AND video_id = ?',
            [userId, videoId]
        );

        if (existingReactionRows.length > 0) {
            // If the user has already reacted, update their reaction
            await pool.query(
                'UPDATE video_reactions SET reaction = ? WHERE user_id = ? AND video_id = ?',
                [type, userId, videoId]
            );

            // Adjust like/dislike count
            if (type === 'like') {
                await pool.query('UPDATE videos SET no_likes = no_likes + 1, no_dislikes = no_dislikes - 1 WHERE video_id = ?', [videoId]);
            } else if (type === 'dislike') {
                await pool.query('UPDATE videos SET no_likes = no_likes - 1, no_dislikes = no_dislikes + 1 WHERE video_id = ?', [videoId]);
            }
        } else {
            // If the user hasn't reacted, insert a new reaction
            await pool.query(
                'INSERT INTO video_reactions (user_id, video_id, reaction) VALUES (?, ?, ?)',
                [userId, videoId, type]
            );

            // Increase the like or dislike count
            if (type === 'like') {
                await pool.query('UPDATE videos SET no_likes = no_likes + 1 WHERE video_id = ?', [videoId]);
            } else if (type === 'dislike') {
                await pool.query('UPDATE videos SET no_dislikes = no_dislikes + 1 WHERE video_id = ?', [videoId]);
            }
        }

        // Fetch updated video data
        const [updatedVideoRows] = await pool.query('SELECT no_likes, no_dislikes FROM videos WHERE video_id = ?', [videoId]);
        const updatedVideo = updatedVideoRows[0];

        // Send back the updated like and dislike counts
        res.json({
            likes: updatedVideo.no_likes,
            dislikes: updatedVideo.no_dislikes
        });
    } catch (err) {
        console.error('Error handling video reaction:', err);
        res.status(500).json({ error: 'An error occurred while processing your reaction.' });
    }
});

module.exports = router;
