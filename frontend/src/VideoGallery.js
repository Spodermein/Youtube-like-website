// VideoGallery.js

// Imports
import React from 'react';
import VideoThumbnail from './VideoThumbnail'; // Individual video preview card
import { useNavigate } from 'react-router-dom'; // Used for redirection
import './styles/VideoGallery.css'; // Import the CSS file

// VideoGallery displays a list of videos in thumbnail format
const VideoGallery = ({ videos }) => {
    const navigate = useNavigate();

    // Navigate to video page when a thumbnail is clicked
    const handleVideoClick = (videoId) => {
        navigate(`/video/${videoId}`);
    };

    return (
        <div className="video-gallery">
            {videos && videos.length > 0 ? (
                videos.map((video) => (
                    <VideoThumbnail
                        key={video.video_id}
                        title={video.title}
                        thumbnail={video.thumbnail || ''} // Empty string will trigger thumbnail generation
                        url={video.video_url}  // URL to the video from MySQL
                        categories={JSON.parse(video.categories)}  // Ensure categories are passed as an array
                        onClick={() => handleVideoClick(video.video_id)}  // Navigate with video ID
                        likes={video.no_likes}
                        dislikes={video.no_dislikes}
                    />
                ))
            ) : (
                <p>No videos found.</p>
            )}
        </div>
    );
};

export default VideoGallery;
