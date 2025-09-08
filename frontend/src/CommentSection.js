// CommentSection.js

import React, { useState, useEffect } from 'react';
import { useUser } from './UserContext';

const CommentSection = ({ videoId }) => {
    const { currentUser } = useUser();

    const [comments, setComments] = useState([]);
    const [comment, setComment] = useState('');
    const [error, setError] = useState('');
    const [editingCommentId, setEditingCommentId] = useState(null);
    const [editedText, setEditedText] = useState('');
    const [userReactions, setUserReactions] = useState({});
    const [profilePictures, setProfilePictures] = useState({});

    const canComment = currentUser && (currentUser.role === 'student' || currentUser.role === 'admin');

    useEffect(() => {
        const fetchComments = async () => {
            try {
                // const res = await fetch(`http://3.26.156.175:5051/api/comments/${videoId}`);
                const res = await fetch(`${process.env.REACT_APP_API_URL}/api/comments/${videoId}`);
                const data = await res.json();
                setComments(data);

                data.forEach(async (comment) => {
                    // const userRes = await fetch(`http://3.26.156.175:5051/api/users/${comment.user_id}`);
                    const userRes = await fetch(`${process.env.REACT_APP_API_URL}/api/users/${comment.user_id}`);
                    const userData = await userRes.json();
                    // const url = `http://3.26.156.175:5051${userData.profile_picture || '/uploads/profiles/default.jpg'}`;
                    const url = `${process.env.REACT_APP_API_URL}${userData.profile_picture || '/uploads/profiles/default.jpg'}`;
                    setProfilePictures(prev => ({ ...prev, [comment.user_id]: url }));
                });

                const reactions = {};
                data.forEach(comment => {
                    if (comment.user_reactions?.[currentUser.user_id]) {
                        reactions[comment.comment_id] = comment.user_reactions[currentUser.user_id];
                    }
                });
                setUserReactions(reactions);

            } catch (err) {
                console.error('Fetch error:', err);
            }
        };

        fetchComments();
    }, [videoId, currentUser]);

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if (!comment.trim()) return setError('Comment cannot be empty.');

        try {
            // const res = await fetch('http://3.26.156.175:5051/api/comments/save', {
            const res = await fetch(`${process.env.REACT_APP_API_URL}/api/comments/save`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: currentUser.user_id, videoId, comment })
            });
            const data = await res.json();
            if (data.success) {
                setComments([data.newComment, ...comments]);
                setComment('');
                setError('');
            } else {
                setError('Failed to post comment.');
            }
        } catch (err) {
            console.error('Post error:', err);
            setError('Server error.');
        }
    };

    const handleDeleteComment = async (id) => {
        try {
            // await fetch(`http://3.26.156.175:5051/api/comments/${id}`, {
            await fetch(`${process.env.REACT_APP_API_URL}/api/comments/${id}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: currentUser.user_id }),
            });
            setComments(prev => prev.filter(c => c.comment_id !== id));
        } catch (err) {
            console.error('Delete error:', err);
        }
    };

    const handleUpdateComment = async (id) => {
        try {
            // await fetch(`http://3.26.156.175:5051/api/comments/update/${id}`, {
            await fetch(`${process.env.REACT_APP_API_URL}/api/comments/update/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ comment: editedText, userId: currentUser.user_id })
            });
            setComments(prev => prev.map(c => (c.comment_id === id ? { ...c, comment: editedText } : c)));
            setEditingCommentId(null);
            setEditedText('');
        } catch (err) {
            console.error('Update error:', err);
        }
    };

    const handleReaction = async (id, type) => {
        try {
            // await fetch('http://3.26.156.175:5051/api/comments/reaction', {
            await fetch(`${process.env.REACT_APP_API_URL}/api/comments/reaction`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: currentUser.user_id, commentId: id, type })
            });

            // const res = await fetch(`http://3.26.156.175:5051/api/comments/${videoId}`);
            const res = await fetch(`${process.env.REACT_APP_API_URL}/api/comments/${videoId}`);
            const updated = await res.json();
            setComments(updated);
            setUserReactions(prev => ({ ...prev, [id]: type }));
        } catch (err) {
            console.error('Reaction error:', err);
        }
    };

    return (
        <div style={{ width: '95%', maxWidth: '900px', margin: '40px auto', padding: '36px', background: 'linear-gradient(135deg, #fdfdfd, #f0f0f0)', border: '2px solid #000', borderRadius: '18px', boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)', fontFamily: 'Poppins, Segoe UI, sans-serif' }}>
            <h2 style={{ textAlign: 'center', fontSize: '28px', color: '#111', marginBottom: '25px', paddingBottom: '12px', borderBottom: '3px dashed #000', fontWeight: '700' }}>💬 Community Comments</h2>

            {currentUser ? (
                <>
                    {canComment && (
                        <form onSubmit={handleCommentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
                            <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="Write your comment..."
                                style={{ minHeight: '150px', padding: '18px', fontSize: '16px', lineHeight: '1.6', borderRadius: '12px', border: '2px solid #000', backgroundColor: '#fffaf0', fontFamily: 'Segoe UI, sans-serif', transition: 'all 0.3s ease' }}
                            />
                            <button style={{ alignSelf: 'flex-end', padding: '12px 24px', background: 'linear-gradient(135deg, #007BFF, #0056b3)', color: 'white', fontWeight: '600', fontSize: '15px', border: '2px solid #000', borderRadius: '10px', cursor: 'pointer', transition: 'all 0.3s ease' }}>Post</button>
                        </form>
                    )}
                    {error && <p style={{ color: 'red' }}>{error}</p>}
                    {comments.length === 0 ? (
                        <p style={{ textAlign: 'center', fontStyle: 'italic', color: '#777' }}>No comments yet. Be the first to comment!</p>
                    ) : (
                        comments.map((comment) => (
                            <div key={comment.comment_id} style={{ marginBottom: '22px', padding: '20px', background: 'linear-gradient(135deg, #ffffff, #f2f2f2)', border: '2px solid #000', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0, 0, 0, 0.08)', transition: 'box-shadow 0.3s ease' }}>
                                <p style={{ margin: 0, fontWeight: '500' }}>{comment.username} • <span style={{ fontWeight: 'normal', fontSize: '13px', color: '#666' }}>{new Date(comment.created_at).toLocaleString()}</span></p>
                                {editingCommentId === comment.comment_id ? (
                                    <>
                                        <textarea
                                            value={editedText}
                                            onChange={(e) => setEditedText(e.target.value)}
                                            style={{ width: '100%', minHeight: '80px', borderRadius: '12px', marginTop: '8px', border: '2px solid #000', padding: '18px', fontSize: '16px', fontFamily: 'Segoe UI, sans-serif' }}
                                        />
                                        <div style={{ marginTop: '10px', display: 'flex', gap: '14px' }}>
                                            <button onClick={() => handleUpdateComment(comment.comment_id)} style={{ backgroundColor: '#28a745', color: '#fff', padding: '10px 16px', borderRadius: '10px', border: '2px solid #000' }}>Save</button>
                                            <button onClick={() => setEditingCommentId(null)} style={{ backgroundColor: '#6c757d', color: '#fff', padding: '10px 16px', borderRadius: '10px', border: '2px solid #000' }}>Cancel</button>
                                        </div>
                                    </>
                                ) : (
                                    <p style={{ fontSize: '15px', marginTop: '6px', color: '#111', lineHeight: '1.6' }}>{comment.comment}</p>
                                )}
                                <div style={{ marginTop: '14px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                    <button onClick={() => handleReaction(comment.comment_id, 'like')} style={{ padding: '6px 12px', fontSize: '13px', fontWeight: '600', borderRadius: '8px', backgroundColor: userReactions[comment.comment_id] === 'like' ? '#28a745' : '#f0f0f0', color: userReactions[comment.comment_id] === 'like' ? 'white' : '#333', border: '2px solid #000' }}>👍 {comment.likes || 0}</button>
                                    <button onClick={() => handleReaction(comment.comment_id, 'dislike')} style={{ padding: '6px 12px', fontSize: '13px', fontWeight: '600', borderRadius: '8px', backgroundColor: userReactions[comment.comment_id] === 'dislike' ? '#dc3545' : '#f0f0f0', color: userReactions[comment.comment_id] === 'dislike' ? 'white' : '#333', border: '2px solid #000' }}>👎 {comment.dislikes || 0}</button>
                                    {currentUser.username === comment.username && (
                                        <>
                                            <button onClick={() => { setEditingCommentId(comment.comment_id); setEditedText(comment.comment); }} style={{ padding: '8px 16px', fontSize: '14px', fontWeight: '600', borderRadius: '8px', backgroundColor: '#ffc107', color: '#111', border: '2px solid #000' }}>Edit</button>
                                            <button onClick={() => handleDeleteComment(comment.comment_id)} style={{ padding: '8px 16px', fontSize: '14px', fontWeight: '600', borderRadius: '8px', backgroundColor: '#dc3545', color: 'white', border: '2px solid #000' }}>Delete</button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </>
            ) : (
                <p style={{ textAlign: 'center', fontFamily: 'Segoe UI, sans-serif', fontSize: '15px', color: '#999' }}>You must be logged in to comment. <a href="/login" style={{ color: '#007BFF', textDecoration: 'none' }}>Log in</a></p>
            )}
        </div>
    );
};

export default CommentSection;