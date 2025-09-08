// WatchLaterPage.js

import React, { useEffect, useState } from 'react';
import { useUser } from './UserContext';
import { useNavigate } from 'react-router-dom';
import Notification from './Notification'; // make sure this path is correct
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlay, faTrashAlt } from '@fortawesome/free-solid-svg-icons';

const WatchLaterPage = () => {
    const { currentUser } = useUser();
    const [watchLaterList, setWatchLaterList] = useState([]);
    const [notification, setNotification] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        if (!currentUser) {
            setNotification('❌ You must be logged in to view your Watch Later playlist.');
        } else {
            const storedPlaylists = JSON.parse(localStorage.getItem('watchLaterPlaylists') || '{}');
            const userPlaylist = storedPlaylists[currentUser.username] || [];
            setWatchLaterList(userPlaylist);
        }
    }, [currentUser]);

    const handleRemove = (videoId) => {
        const storedPlaylists = JSON.parse(localStorage.getItem('watchLaterPlaylists') || '{}');
        const updatedPlaylist = watchLaterList.filter(video => video.id !== videoId);
        storedPlaylists[currentUser.username] = updatedPlaylist;
        localStorage.setItem('watchLaterPlaylists', JSON.stringify(storedPlaylists));
        setWatchLaterList(updatedPlaylist);
        setNotification('❌ Video removed from Watch Later.');
    };

    return (
        <div style={styles.container}>
            <h2>Your Watch Later Playlist</h2>

            {!currentUser ? (
                <p style={styles.message}>Redirecting to login...</p>
            ) : watchLaterList.length === 0 ? (
                <p style={styles.message}>You haven't added any videos yet.</p>
            ) : (
                <div style={styles.videoList}>
                    {watchLaterList.map(video => (
                        <div key={video.id} style={styles.videoCard}>
                            <h3>{video.title}</h3>
                            <p style={styles.timestamp}>Uploaded: {new Date(video.timestamp).toLocaleString()}</p>
                            <button
                                onClick={() => navigate(`/video/${video.id}`)}
                                style={styles.watchButton}
                            >
                                <FontAwesomeIcon icon={faPlay} /> Watch Now
                            </button>
                            
                            <button
                                onClick={() => handleRemove(video.id)}
                                style={styles.removeButton}
                            >
                                <FontAwesomeIcon icon={faTrashAlt} /> Remove
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Notification Component */}
            <Notification
                message={notification}
                onClose={() => {
                    setNotification('');
                    if (!currentUser) {
                        navigate('/login');
                    }
                }}
            />
        </div>
    );
};

const styles = {
    container: {
        padding: '20px',
        maxWidth: '800px',
        margin: '0 auto',
        textAlign: 'center',
    },
    videoList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        marginTop: '20px',
    },
    videoCard: {
        padding: '15px',
        border: '1px solid #ccc',
        borderRadius: '10px',
        backgroundColor: '#f9f9f9',
    },
    watchButton: {
        padding: '8px 12px',
        marginRight: '10px',
        backgroundColor: '#28a745',
        color: 'white',
        border: 'none',
        cursor: 'pointer',
        borderRadius: '5px',
    },
    removeButton: {
        padding: '8px 12px',
        backgroundColor: '#dc3545',
        color: 'white',
        border: 'none',
        cursor: 'pointer',
        borderRadius: '5px',
    },
    message: {
        fontStyle: 'italic',
        color: '#666',
        marginTop: '20px',
    },
    timestamp: {
        fontSize: '14px',
        color: '#888',
    }
};

export default WatchLaterPage;