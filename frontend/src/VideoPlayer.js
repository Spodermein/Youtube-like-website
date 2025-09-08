// VideoPlayer.js

import React, { useRef, useState, useEffect } from 'react';
import { useUser } from './UserContext';
import Notification from './Notification';
import { useNavigate } from 'react-router-dom';

const VideoPlayer = ({ videoSrc, courseTitle, videoId }) => {
    const videoRef = useRef(null);
    const { currentUser } = useUser();
    const navigate = useNavigate();
    const [notification, setNotification] = useState('');

    const handleVideoEnd = async () => {
        if (!currentUser) {
            alert("You're not logged in!");
            return;
        }

        const newCertificate = {
            userId: currentUser.user_id,
            videoId: videoId,  // Ensure this is correctly passed
        };

        console.log("Sending certificate data:", newCertificate);

        try {
            // Replace IP address if needed
            // const response = await fetch('http://3.26.156.175:5051/api/certificates/save-certificate', {
            const response = await fetch(`${process.env.REACT_APP_API_URL}/api/certificates/save-certificate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newCertificate),
            });

            const data = await response.json();
            console.log('Returned certificate response:', data);

            if (data.success && data.certificateId) {
                setNotification(`Congrats! You've earned a certificate for "${courseTitle}"`);
                setTimeout(() => navigate(`/certificate/${data.certificateId}`), 2000);
            } else if (data.error === 'Certificate already received for this video.') {
                // Replace IP address if needed
                // const existing = await fetch(`http://3.26.156.175:5051/api/certificates/by-user/${currentUser.user_id}`);
                const existing = await fetch(`${process.env.REACT_APP_API_URL}/api/certificates/by-user/${currentUser.user_id}`);
                const certs = await existing.json();
                const cert = certs.find(c => c.video_id === videoId);
                if (cert) {
                    setNotification(`You already received a certificate for "${courseTitle}".`);
                    setTimeout(() => navigate(`/certificate/${cert.certificate_id}`), 2000);
                } else {
                    setNotification('You already have this certificate.');
                }
            } else {
                setNotification(data.error || 'Failed to add certificate.');
            }
        } catch (err) {
            console.error('Error adding certificate:', err);
            setNotification('Error adding certificate.');
        }
    };



    useEffect(() => {
        const videoElement = videoRef.current;
        if (!videoElement) return;

        const onEnded = () => {
            console.log('Video ended');
            handleVideoEnd();
        };

        videoElement.addEventListener('ended', onEnded);
        return () => videoElement.removeEventListener('ended', onEnded);
    }, [currentUser, videoId]);

    return (
        <div style={{ textAlign: 'center' }}>
            {/* <h2>{courseTitle}</h2> */}
            <video
                ref={videoRef}
                width="720"
                controls
                style={{ borderRadius: '12px', boxShadow: '0 0 10px rgba(0,0,0,0.2)' }}
            >
                <source src={videoSrc} type="video/mp4" />
                Your browser does not support the video tag.
            </video>
            <Notification message={notification} onClose={() => setNotification('')} />
        </div>
    );
};

export default VideoPlayer;