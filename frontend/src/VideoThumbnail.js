// VideoThumbnail.js

import React, { useState, useEffect } from 'react';
import './styles/VideoThumbnail.css'; // Import the CSS file

const VideoThumbnail = ({ title, thumbnail, url, onClick, categories, likes = 0, dislikes = 0 }) => {
    const [isHovered, setIsHovered] = useState(false); // Whether thumbnail is hovered
    const [duration, setDuration] = useState(null); // Extracted video duration (mm:ss)
    const [generatedThumbnail, setGeneratedThumbnail] = useState(null);

    const total = likes + dislikes;
    const likeRatio = total > 0 ? Math.round((likes / total) * 100) : 0;

    // Extract video duration
    const handleMetadata = (e) => {
        //console.log('onLoadedMetadata event triggered'); // Verify if the event triggers
        //console.log('Video metadata:', e.target); // Log the entire video element to check if it has duration

        const seconds = Math.floor(e.target.duration);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        const formattedDuration = `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;

        //console.log("Video duration in seconds:", e.target.duration); // Log the raw duration
        //console.log("Video duration set:", formattedDuration); // Log the formatted duration
        setDuration(formattedDuration); // Set the formatted duration
    };

    useEffect(() => {
        //console.log('Categories received:', categories);
        // If thumbnail already exists from backend, use it, else generate from the video
        if (!thumbnail) {
            const generateThumbnail = (url) => {
                //console.log('Starting thumbnail generation for URL:', url);

                // Split the URL to get the filename and prepend it with '/uploads/'
                const filename = url.split('/').pop();
                // Replace IP address if needed
                // const videoUrl = `http://3.26.156.175:5051/uploads/${filename}`;
                const videoUrl = `${process.env.REACT_APP_API_URL}/uploads/${filename}`;

                //console.log('Using video URL:', videoUrl);  // Log the final video URL for verification

                const videoElement = document.createElement('video');
                videoElement.src = videoUrl;
                videoElement.crossOrigin = 'anonymous'; // For CORS handling

                // Ensure the video loads
                videoElement.onloadeddata = () => {
                    //console.log('Video data loaded!'); // Check if this is triggered
                    const canvas = document.createElement('canvas');
                    const context = canvas.getContext('2d');

                    // Wait until the video is ready to play
                    videoElement.currentTime = 0;  // Go to the first frame

                    videoElement.onseeked = () => {
                        //console.log('First frame captured!');
                        canvas.width = videoElement.videoWidth;
                        canvas.height = videoElement.videoHeight;

                        // Draw the current frame from the video onto the canvas
                        context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

                        // Get the image URL from the canvas
                        const imageUrl = canvas.toDataURL();
                        //console.log('Thumbnail generated:', imageUrl);
                        setGeneratedThumbnail(imageUrl);  // Set the generated thumbnail
                    };
                };

                // Error handling for video loading
                videoElement.onerror = (error) => {
                    console.error('Error loading video:', error);
                };

                // Attach the metadata handler
                videoElement.onloadedmetadata = handleMetadata;  // Ensure this is correctly assigned
                videoElement.load();
            };

            // Generate the thumbnail for the provided video URL
            generateThumbnail(url);
        }
    }, [thumbnail, url, categories]);  // Only run if there's no thumbnail prop

    return (
        <div
            className="video-thumbnail"
            onClick={onClick}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div className="thumbnail-wrapper">
                <img
                    src={generatedThumbnail || thumbnail || 'https://via.placeholder.com/150'}
                    alt={title}
                    className="thumbnail-image"
                    style={{
                        transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                    }}
                />
                {duration && <span className="duration-overlay">{duration}</span>}
                {total > 0 && <span className="like-ratio-overlay">👍 {likeRatio}%</span>}
                <video
                    src={url}
                    preload="metadata"
                    onLoadedMetadata={handleMetadata}
                    style={{ display: 'none' }}
                />
            </div>

            {/* Title */}
            <p className="video-title">{title}</p>

            {/* Category tags */}
            {Array.isArray(categories) && categories.length > 0 && (
                <div className="category-list">
                    {categories.map((cat, idx) => (
                        <span key={idx} className="category-label">{cat}</span>
                    ))}
                </div>
            )}
        </div>
    );
};

export default VideoThumbnail;