import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUser } from './UserContext';
import CommentSection from './CommentSection';
import LikeDislikeChart from './LikeDislikeChart';
import Notification from './Notification';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClock } from '@fortawesome/free-solid-svg-icons';
import VideoPlayer from './VideoPlayer';
import KeyLearningNotes from './KeyLearningNotes';

const VideoPage = () => {
    const { id, videoId } = useParams();
    const { currentUser } = useUser();
    const navigate = useNavigate();

    const [video, setVideo] = useState(null);
    const [notification, setNotification] = useState('');
    const [alreadyAdded, setAlreadyAdded] = useState(false);
    const [updateChart, setUpdateChart] = useState(0);
    const [userReaction, setUserReaction] = useState(null);
    const [clickedButton, setClickedButton] = useState(null);

    const videoRef = useRef(null);

    useEffect(() => {
        const fetchVideoData = async () => {
            try {
                // const res = await fetch(`http://3.26.156.175:5051/api/videos/${id}`);
                const res = await fetch(`${process.env.REACT_APP_API_URL}/api/videos/${id}`);
                const data = await res.json();
                setVideo(data);
                if (data.user_reactions && data.user_reactions[currentUser?.user_id]) {
                    setUserReaction(data.user_reactions[currentUser.user_id]);
                }
            } catch (err) {
                console.error('Failed to fetch video:', err);
            }
        };
        fetchVideoData();
    }, [id, currentUser]);

    const handleVideoReaction = async (type) => {
        if (!currentUser || !video) return;
        if (userReaction === type) return;

        try {
            // const res = await fetch('http://3.26.156.175:5051/api/videos/reaction', {
            const res = await fetch(`${process.env.REACT_APP_API_URL}/api/videos/reaction`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: currentUser.user_id,
                    videoId: video.video_id,
                    type: type,
                }),
            });

            const data = await res.json();
            if (res.ok) {
                setUserReaction(type);
                setClickedButton(type);
                setVideo((prevVideo) => ({
                    ...prevVideo,
                    no_likes: data.likes,
                    no_dislikes: data.dislikes,
                }));
            } else {
                alert(data.error);
                console.error('Failed to react:', data.error);
            }
        } catch (err) {
            console.error('Error handling video reaction:', err);
        }
    };

    const handleAddToWatchLater = () => {
        if (!currentUser) return;
        const storedPlaylists = JSON.parse(localStorage.getItem('watchLaterPlaylists') || '{}');
        const userPlaylist = storedPlaylists[currentUser.username] || [];
        const alreadyExists = userPlaylist.find((item) => item.id === video.video_id);

        if (alreadyExists) {
            setNotification('This video is already in your Watch Later playlist.');
            setAlreadyAdded(true);
            return;
        }

        const updatedPlaylist = [...userPlaylist, {
            id: video.video_id,
            title: video.title,
            url: video.video_url,
            timestamp: video.timestamp,
        }];

        storedPlaylists[currentUser.username] = updatedPlaylist;
        localStorage.setItem('watchLaterPlaylists', JSON.stringify(storedPlaylists));
        setNotification('Video added to your Watch Later playlist.');
        setAlreadyAdded(true);
    };

    if (!video) return <p>Loading video...</p>;

    const filename = video.video_url.split('/').pop();
    // const videoUrl = `http://3.26.156.175:5051/uploads/${filename}`;
    const videoUrl = `${process.env.REACT_APP_API_URL}/uploads/${filename}`;

    return (
        <div style={styles.pageBackground}>
            <div style={styles.topSectionWrapper}>
                <div style={styles.backButtonContainer}>
                    <button
                        onClick={() =>
                            currentUser
                                ? navigate('/registered-videosearchpage')
                                : navigate('/videosearch')
                        }
                        style={styles.backButton}
                    >
                        ← Back
                    </button>
                </div>

                <div style={styles.videoHeader}>
                    <h1 style={styles.videoTitle}>{video.title}</h1>
                    {video.description && (
                        <p style={styles.description}><strong>Description:</strong> {video.description}</p>
                    )}
                    {video.username && (
                        <p style={styles.uploaderText}>Uploaded by: {video.username}</p>
                    )}
                    {video.timestamp && (
                        <p style={styles.timestamp}>
                            Uploaded on: {new Date(video.timestamp).toLocaleString()}
                        </p>
                    )}
                </div>

                <div style={styles.videoReactionWrapper}>
                    <div style={styles.videoContainer}>
                        <VideoPlayer videoSrc={videoUrl} courseTitle={video.title} videoId={video.video_id} />
                        {currentUser && (
                            <button
                                onClick={handleAddToWatchLater}
                                disabled={alreadyAdded}
                                style={styles.button}
                            >
                                <FontAwesomeIcon icon={faClock} />{' '}
                                {alreadyAdded ? 'Added to Watch Later' : 'Add to Watch Later'}
                            </button>
                        )}
                    </div>

                    <div style={styles.chartContainer}>
                        <h2 style={styles.sectionHeading}>Reactions</h2>
                        <LikeDislikeChart
                            likes={video.no_likes}
                            dislikes={video.no_dislikes}
                            updateChart={updateChart}
                            setUpdateChart={setUpdateChart}
                        />
                        <div style={{ marginTop: '10px', fontWeight: 'bold', textAlign: 'center' }}>
                            {video.no_likes + video.no_dislikes > 0
                                ? `${Math.round((video.no_likes / (video.no_likes + video.no_dislikes)) * 100)}% of users liked this video`
                                : 'No reactions yet'}
                        </div>
                        {currentUser && (
                            <div style={styles.reactionContainer}>
                                <button style={styles.reactionButton} onClick={() => handleVideoReaction('like')}>
                                    👍 {video.no_likes}
                                </button>
                                <button style={styles.reactionButton} onClick={() => handleVideoReaction('dislike')}>
                                    👎 {video.no_dislikes}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {currentUser?.role === 'student' && (
                <div style={styles.keyLearningWrapper}>
                    <div style={styles.keyLearningSection}>
                        <h2 style={styles.sectionHeading}>Write what you think</h2>
                        <KeyLearningNotes videoId={id} videoTitle={video.title} />
                    </div>
                </div>
            )}

            <div style={styles.commentSection}>
                <h2 style={styles.sectionHeading}>Tell us your thoughts</h2>
                {currentUser ? (
                    <CommentSection
                        videoId={id}
                        video={video}
                        onReact={() => setUpdateChart((prev) => prev + 1)}
                    />
                ) : (
                    <p style={styles.centeredText}>Comments are only available for registered users.</p>
                )}
            </div>

            {notification && (
                <div style={{ marginBottom: '0px' }}>
                    <Notification message={notification} onClose={() => setNotification('')} />
                </div>
            )}
        </div>
    );
};

const styles = {
    pageBackground: {
        background: 'linear-gradient(to bottom right, #a1c4fd, #ffffff, #c2e9fb, #d4a5ff)',
        minHeight: '100vh',
        padding: '0',
        margin: '0',
        overflow: 'hidden',
    },
    topSectionWrapper: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
    },
    videoHeader: {
        textAlign: 'center',
        fontFamily: `'Segoe UI', Tahoma, Geneva, Verdana, sans-serif`,
        padding: '10px 20px',
    },
    videoTitle: {
        fontSize: '42px',
        fontWeight: 'bold',
        margin: '10px 0',
        color: '#1e1e1e',
    },
    description: {
        fontSize: '16px',
        color: '#333',
    },
    uploaderText: {
        fontStyle: 'italic',
        color: '#555',
        marginTop: '6px',
    },
    timestamp: {
        fontStyle: 'italic',
        color: '#888',
        fontSize: '14px',
        marginBottom: '10px',
    },
    videoReactionWrapper: {
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '30px',
        padding: '20px',
    },
    videoContainer: {
        flex: '1 1 58%',
        minWidth: '430px',
    },
    chartContainer: {
        flex: '1 1 35%',
        minWidth: '260px',
        backgroundColor: '#fef6e4',
        padding: '20px',
        borderRadius: '12px',
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.08)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
    },
    button: {
        padding: '10px 16px',
        backgroundColor: '#1e90ff',
        color: '#fff',
        fontSize: '14px',
        fontWeight: 'bold',
        border: '2px solid #005cbf',
        borderRadius: '8px',
        cursor: 'pointer',
        marginTop: '16px',
        display: 'block',
        marginLeft: 'auto',
        marginRight: 'auto',
    },
    reactionContainer: {
        display: 'flex',
        justifyContent: 'center',
        gap: '10px',
        marginTop: '14px',
    },
    reactionButton: {
        padding: '6px 12px',
        borderRadius: '8px',
        border: '1px solid #ccc',
        cursor: 'pointer',
        fontSize: '14px',
        backgroundColor: '#fff',
        transition: 'all 0.3s ease',
    },
    backButtonContainer: {
        paddingLeft: '20px',
    },
    backButton: {
        backgroundColor: '#1e90ff',
        color: '#fff',
        border: '2px solid #005cbf',
        padding: '10px 18px',
        borderRadius: '8px',
        fontSize: '15px',
        fontWeight: 'bold',
        cursor: 'pointer',
        transition: 'background-color 0.3s ease, transform 0.2s',
    },
    centeredText: {
        textAlign: 'center',
        fontStyle: 'italic',
        color: '#666',
        marginTop: '12px',
    },
    keyLearningWrapper: {
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        backgroundColor: '#e9f7ef',
        padding: '30px 0',
    },
    keyLearningSection: {
        width: '85%',
    },
    commentSection: {
        width: '100%',
        padding: '30px 20px',
        backgroundColor: '#f3e9ff',
        borderRadius: '12px',
        boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
        marginBottom: '0px',
    },
    sectionHeading: {
        fontSize: '30px',
        fontWeight: 'bold',
        marginBottom: '20px',
        textAlign: 'center',
        color: '#222',
        fontFamily: `'Segoe UI', Tahoma, Geneva, Verdana, sans-serif`,
    },
};

export default VideoPage;
