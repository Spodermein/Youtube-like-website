// routes/coursesRoute.js
const express = require('express');
const router = express.Router();
const db = require('../db'); // update this if your DB connection is named differently
const multer = require('multer');
const upload = multer(); // no files, just form data

router.post('/upload', upload.none(), async (req, res) => {
  try {
    const {
      tutor_id,
      courseTitle,
      categories,
      videoIds
    } = req.body;

    const parsedVideoIds = JSON.parse(videoIds);
    const parsedCategories = JSON.parse(categories);

    if (!courseTitle || parsedVideoIds.length < 2) {
      return res.status(400).json({ message: 'Invalid input.' });
    }

    const [result] = await db.execute(`
      INSERT INTO courses (tutor_id, title, categories)
      VALUES (?, ?, ?)
    `, [
      tutor_id,
      courseTitle,
      JSON.stringify(parsedCategories),
    ]);

    const courseId = result.insertId;

    for (const videoId of parsedVideoIds) {
      await db.execute(`
        INSERT INTO course_videos (course_id, video_id)
        VALUES (?, ?)
      `, [courseId, videoId]);
    }

    res.status(200).json({ message: '✅ Course uploaded successfully.', courseId });
  } catch (err) {
    console.error('❌ Error uploading course:', err);
    res.status(500).json({ message: 'Internal server error.' });
  }
});

// GET /api/courses/by-tutor/:tutor_id
router.get('/by-tutor/:tutor_id', async (req, res) => {
  try {
    const [courses] = await db.execute(
      'SELECT * FROM courses WHERE tutor_id = ? ORDER BY created_at DESC',
      [req.params.tutor_id]
    );
    res.json(courses);
  } catch (err) {
    console.error('❌ Failed to fetch courses:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/courses - returns all courses
router.get('/', async (req, res) => {
  try {
    const [courses] = await db.execute(
      'SELECT * FROM courses ORDER BY created_at DESC'
    );
    res.json(courses);
  } catch (err) {
    console.error('❌ Failed to fetch all courses:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


// GET /api/courses/:courseId/videos - returns all videos in the course
router.get('/:courseId/videos', async (req, res) => {
  try {
    const [videos] = await db.execute(
      `SELECT v.*
       FROM videos v
       JOIN course_videos cv ON v.video_id = cv.video_id
       WHERE cv.course_id = ?`,
      [req.params.courseId]
    );
    res.json(videos);
  } catch (err) {
    console.error('❌ Failed to fetch course videos:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


module.exports = router;