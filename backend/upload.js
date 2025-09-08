const express = require('express');
const multer = require('multer');
const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs');
const path = require('path');
const app = express();
const upload = multer({ dest: 'uploads/videos/' });

// Function to generate thumbnail from the first frame
const generateThumbnail = (videoPath, thumbnailPath) => {
    return new Promise((resolve, reject) => {
        ffmpeg(videoPath)
            .screenshots({
                count: 1,
                folder: path.dirname(thumbnailPath),
                filename: path.basename(thumbnailPath),
            })
            .on('end', () => resolve(thumbnailPath))
            .on('error', (err) => reject(err));
    });
};

// Video upload route
app.post('/upload', upload.single('video'), async (req, res) => {
    try {
        const videoFile = req.file; // The uploaded video
        const videoPath = path.join(__dirname, 'uploads', 'videos', videoFile.filename);
        const thumbnailPath = path.join(__dirname, 'uploads', 'thumbnails', `${videoFile.filename}.jpg`);

        // Generate thumbnail
        await generateThumbnail(videoPath, thumbnailPath);

        // Save video details (mock saving to DB here)
        const newVideo = {
            title: req.body.title,
            video_url: `/uploads/videos/${videoFile.filename}`,
            thumbnail: `/uploads/thumbnails/${videoFile.filename}.jpg`,
            categories: req.body.categories,
        };

        // Here you would save the `newVideo` to your database

        res.status(201).json(newVideo); // Send the video details (including thumbnail) back
    } catch (err) {
        console.error('Error uploading video:', err);
        res.status(500).json({ error: 'Failed to upload video or generate thumbnail' });
    }
});

app.listen(5051, () => {
    console.log('Server is running on port 5051');
});
