// CoursePage.js

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const CoursePage = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [videos, setVideos] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchCourseVideos = async () => {
            try {
                // Replace IP address if needed
                // const res = await fetch(`http://3.26.156.175:5051/api/courses/${courseId}/videos`);
                const res = await fetch(`${process.env.REACT_APP_API_URL}/api/courses/${courseId}/videos`);
                const data = await res.json();

                if (!Array.isArray(data)) {
                    throw new Error('Invalid response format');
                }

                setVideos(data);
            } catch (err) {
                console.error('Failed to fetch videos:', err);
                setError('Could not load course videos. Please try again later.');
            }
        };

        fetchCourseVideos();
    }, [courseId]);

    return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}>
            <button
                onClick={() => navigate(-1)}
                style={{
                    backgroundColor: '#007BFF',
                    color: 'white',
                    padding: '8px 16px',
                    borderRadius: '5px',
                    border: 'none',
                    cursor: 'pointer',
                    marginBottom: '16px'
                }}
            >
                ← Back
            </button>

            <h2>Course Videos</h2>

            {error && <p style={{ color: 'red' }}>{error}</p>}

            {videos.length === 0 && !error && (
                <p>No videos found for this course.</p>
            )}

            {videos.map((video) => {
                // Replace IP address if needed
                // const videoSrc = `http://3.26.156.175:5051/uploads/${video.video_url}`;
                const videoSrc = `${process.env.REACT_APP_API_URL}/uploads/${video.video_url}`;
                return (
                    <div key={video.video_id} style={{ marginBottom: '30px' }}>
                        <h3>{video.title}</h3>
                        <video
                            width="100%"
                            controls
                            style={{ borderRadius: '12px', boxShadow: '0 0 10px rgba(0,0,0,0.2)' }}
                        >
                            <source src={videoSrc} type="video/mp4" />
                            Your browser does not support the video tag.
                        </video>
                        <p>{video.description || 'No description available.'}</p>
                    </div>
                );
            })}
        </div>
    );
};

export default CoursePage;
