// routes/contentRoute.js

const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/content
router.get('/', async (req, res) => {
  try {
    const [videos] = await db.execute(`
      SELECT video_id, title, categories, uploaded_at, tutor_id, description
      FROM videos
    `);

    const [courses] = await db.execute(`
      SELECT course_id, title, categories, created_at, tutor_id, description
      FROM courses
    `);

    const videoItems = videos.map(video => ({
      ...video,
      type: 'video'
    }));

    const courseItems = courses.map(course => ({
      ...course,
      type: 'course'
    }));

    const merged = [...videoItems, ...courseItems].sort((a, b) => {
      const dateA = new Date(a.uploaded_at || a.created_at);
      const dateB = new Date(b.uploaded_at || b.created_at);
      return dateB - dateA;
    });

    res.json(merged);
  } catch (err) {
    console.error('❌ Failed to fetch content:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
