// commentsRoute.js

const express = require('express');
const router = express.Router();
const pool = require('../db');  // MySQL connection

// Save a new comment
router.post('/save', async (req, res) => {
    const { userId, videoId, comment } = req.body;

    if (!userId || !videoId || !comment) {
        return res.status(400).json({ error: 'User ID, Video ID, and comment text are required.' });
    }

    try {
        const [result] = await pool.query(
            'INSERT INTO comments (user_id, video_id, comment) VALUES (?, ?, ?)',
            [userId, videoId, comment]
        );

        const newComment = {
            comment_id: result.insertId,
            user_id: userId,
            video_id: videoId,
            comment: comment,
            created_at: new Date().toISOString(),
            likes: 0,
            dislikes: 0,
            reactions: {}, // Empty initial reactions
        };

        res.status(200).json({ success: true, newComment });
    } catch (err) {
        console.error('Error saving comment:', err);
        res.status(500).json({ error: 'Failed to save comment.' });
    }
});

// Fetch comments for a specific video by videoId
router.get('/:videoId', async (req, res) => {
    const { videoId } = req.params;

    try {
        const [comments] = await pool.query(
            'SELECT c.comment_id, c.user_id, c.video_id, c.comment, c.created_at, u.username ' +
            'FROM comments c ' +
            'JOIN users u ON c.user_id = u.user_id ' +
            'WHERE c.video_id = ? ' +
            'ORDER BY c.created_at DESC',
            [videoId]
        );

        // Calculate likes and dislikes for each comment
        for (let comment of comments) {
            // Get the total likes and dislikes for this comment
            const [likes] = await pool.query(
                'SELECT COUNT(*) AS totalLikes FROM comment_reactions WHERE comment_id = ? AND type = "like"',
                [comment.comment_id]
            );

            const [dislikes] = await pool.query(
                'SELECT COUNT(*) AS totalDislikes FROM comment_reactions WHERE comment_id = ? AND type = "dislike"',
                [comment.comment_id]
            );

            // Add likes and dislikes to the comment object
            comment.likes = likes[0].totalLikes;
            comment.dislikes = dislikes[0].totalDislikes;
        }

        res.json(comments);
    } catch (err) {
        console.error('Error fetching comments:', err);
        res.status(500).json({ error: 'Failed to fetch comments.' });
    }
});



// Handle reaction (like/dislike) for a comment
router.post('/reaction', async (req, res) => {
    const { userId, commentId, type } = req.body;

    if (!userId || !commentId || !type || !['like', 'dislike'].includes(type)) {
        return res.status(400).json({ error: 'Invalid request. User ID, Comment ID, and Reaction type (like/dislike) are required.' });
    }

    try {
        // Check if the user has already reacted
        const [existingReaction] = await pool.query(
            'SELECT * FROM comment_reactions WHERE user_id = ? AND comment_id = ?',
            [userId, commentId]
        );

        if (existingReaction.length > 0) {
            // If the user already reacted, update their reaction
            await pool.query(
                'UPDATE comment_reactions SET type = ? WHERE user_id = ? AND comment_id = ?',
                [type, userId, commentId]
            );
        } else {
            // If the user hasn't reacted yet, insert a new reaction
            await pool.query(
                'INSERT INTO comment_reactions (user_id, comment_id, type) VALUES (?, ?, ?)',
                [userId, commentId, type]
            );
        }

        // Fetch the updated like/dislike counts
        const [likes] = await pool.query(
            'SELECT COUNT(*) AS totalLikes FROM comment_reactions WHERE comment_id = ? AND type = "like"',
            [commentId]
        );
        const [dislikes] = await pool.query(
            'SELECT COUNT(*) AS totalDislikes FROM comment_reactions WHERE comment_id = ? AND type = "dislike"',
            [commentId]
        );

        res.status(200).json({ success: true, likes: likes[0].totalLikes, dislikes: dislikes[0].totalDislikes });
    } catch (err) {
        console.error('Error handling comment reaction:', err);
        res.status(500).json({ error: 'Failed to handle comment reaction.' });
    }
});






// Delete a comment
router.delete('/:commentId', async (req, res) => {
    const { commentId } = req.params;

    try {
        // Check if the comment exists and belongs to the user
        const [existingComment] = await pool.query(
            'SELECT * FROM comments WHERE comment_id = ? AND user_id = ?',
            [commentId, req.body.userId]
        );

        if (existingComment.length === 0) {
            return res.status(403).json({ error: 'You can only delete your own comments.' });
        }

        // Delete the comment from the database
        const [result] = await pool.query('DELETE FROM comments WHERE comment_id = ?', [commentId]);

        // Delete the reactions from the comment_reactions table as well
        await pool.query('DELETE FROM comment_reactions WHERE comment_id = ?', [commentId]);

        if (result.affectedRows > 0) {
            res.status(200).json({ success: true, message: 'Comment deleted successfully.' });
        } else {
            res.status(404).json({ error: 'Comment not found.' });
        }
    } catch (err) {
        console.error('Error deleting comment:', err);
        res.status(500).json({ error: 'Failed to delete comment.' });
    }
});





// Handle comment update
router.put('/update/:commentId', async (req, res) => {
    const { commentId } = req.params;
    const { comment, userId } = req.body;

    if (!comment) {
        return res.status(400).json({ error: 'Comment text is required.' });
    }

    try {
        // Check if the user owns the comment
        const [existingComment] = await pool.query(
            'SELECT * FROM comments WHERE comment_id = ? AND user_id = ?',
            [commentId, userId]
        );

        if (existingComment.length === 0) {
            return res.status(403).json({ error: 'You can only edit your own comments.' });
        }

        const [result] = await pool.query(
            'UPDATE comments SET comment = ? WHERE comment_id = ?',
            [comment, commentId]
        );

        if (result.affectedRows > 0) {
            res.status(200).json({ success: true });
        } else {
            res.status(404).json({ error: 'Comment not found.' });
        }
    } catch (err) {
        console.error('Error updating comment:', err);
        res.status(500).json({ error: 'Failed to update comment.' });
    }
});



module.exports = router;
