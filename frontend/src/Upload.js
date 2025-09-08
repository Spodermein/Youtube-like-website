// Upload.js

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from './UserContext';
import './styles/Upload.css';
import Notification from './Notification';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUpload, faArrowLeft } from '@fortawesome/free-solid-svg-icons';

const Upload = () => {
    const { currentUser } = useUser();
    const navigate = useNavigate();

    const [file, setFile] = useState(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [courseTitle, setCourseTitle] = useState('');
    const [uploadType, setUploadType] = useState('single');
    const [categories, setCategories] = useState([]);
    const [notification, setNotification] = useState('');
    const [uploadedVideos, setUploadedVideos] = useState([]);
    const [selectedVideoIds, setSelectedVideoIds] = useState([]);

    const allCategories = [
        "Book Binding", "Cooking", "Concreting", "Language", "Photography", "Tailoring",
        "Technology", "Sewing", "Science", "Wildlife", "Zoology"
    ];

    useEffect(() => {
        if (uploadType === 'course' && currentUser?.user_id) {
            // Replace IP address if needed
            // fetch(`http://3.26.156.175:5051/api/videos/by-tutor/${currentUser.user_id}`)
            fetch(`${process.env.REACT_APP_API_URL}/api/videos/by-tutor/${currentUser.user_id}`)
                .then(res => res.json())
                .then(data => setUploadedVideos(data))
                .catch(() => setNotification("❌ Failed to load existing videos."));
        }
    }, [uploadType, currentUser?.user_id]);

    const handleCategoryChange = (e) => {
        const value = e.target.value;
        const isChecked = e.target.checked;
        if (isChecked && categories.length >= 3) {
            setNotification("You can only select up to 3 categories.");
            return;
        }
        setCategories(prev => isChecked ? [...prev, value] : prev.filter(cat => cat !== value));
    };

    const toggleVideoSelection = (videoId) => {
        setSelectedVideoIds(prev =>
            prev.includes(videoId)
                ? prev.filter(id => id !== videoId)
                : prev.length < 5
                ? [...prev, videoId]
                : (setNotification("You can only select up to 5 videos."), prev)
        );
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (categories.length === 0) {
            setNotification('Please select 1–3 categories.');
            return;
        }

        const formData = new FormData();
        formData.append('tutor_id', currentUser.user_id);
        formData.append('categories', JSON.stringify(categories));

        if (uploadType === 'single') {
            if (!file || !title || !description) {
                setNotification('Please make sure you selected a file, title, and description.');
                return;
            }
            formData.append('videoFile', file);
            formData.append('title', title);
            formData.append('description', description);

            try {
                // Replace IP address if needed
                // const response = await fetch('http://3.26.156.175:5051/api/videos/upload', {
                const response = await fetch(`${process.env.REACT_APP_API_URL}/api/videos/upload`, {
                    method: 'POST',
                    body: formData,
                });
                const data = await response.json();
                if (response.ok) {
                    setNotification('✅ Upload successful!');
                    setTimeout(() => navigate('/registered-videosearchpage'), 2000);
                } else {
                    setNotification(`❌ Upload failed: ${data.message}`);
                }
            } catch {
                setNotification('An unexpected error occurred during upload.');
            }

        } else {
            if (!courseTitle || selectedVideoIds.length < 2 || selectedVideoIds.length > 5) {
                setNotification('Please complete all fields and select 2–5 videos.');
                return;
            }
            formData.append('courseTitle', courseTitle);
            formData.append('videoIds', JSON.stringify(selectedVideoIds));

            try {
                // Replace IP address if needed
                // const response = await fetch('http://3.26.156.175:5051/api/courses/upload', {
                const response = await fetch(`${process.env.REACT_APP_API_URL}/api/courses/upload`, {
                    method: 'POST',
                    body: formData,
                });
                const data = await response.json();
                if (response.ok) {
                    setNotification('✅ Course uploaded successfully!');
                    setTimeout(() => navigate('/registered-videosearchpage'), 2000);
                } else {
                    setNotification(`❌ Upload failed: ${data.message}`);
                }
            } catch {
                setNotification('An unexpected error occurred during course upload.');
            }
        }
    };

    if (!currentUser) return <p>You must be logged in to upload videos.</p>;

    return (
        <div className="upload-container">
            <h2>{uploadType === 'single' ? 'Upload Video' : 'Create Course'}</h2>
            <div className="upload-toggle">
                <label>
                    <input type="radio" value="single" checked={uploadType === 'single'} onChange={() => setUploadType('single')} />
                    Single Video
                </label>
                <label>
                    <input type="radio" value="course" checked={uploadType === 'course'} onChange={() => setUploadType('course')} />
                    Course (From Existing Videos)
                </label>
            </div>
            <button
                className="back-button"
                onClick={() => navigate('/registered-videosearchpage')}
                style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
                <FontAwesomeIcon icon={faArrowLeft} />
                Back to Search Page
            </button>

            <form className="upload-form" onSubmit={handleUpload}>
                {uploadType === 'single' ? (
                    <>
                        <div>
                            <label>Choose MP4 File:</label>
                            <input type="file" accept="video/mp4" onChange={(e) => setFile(e.target.files[0])} required />
                        </div>
                        <div>
                            <label>Video Title:</label>
                            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. How to make a cake..." maxLength={50} required />
                        </div>
                        <div>
                            <label>Video Description:</label>
                            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. In this video, I will show you how to make a cake..." rows={5} maxLength={300} required className="text-input" />
                        </div>
                    </>
                ) : (
                    <>
                        <div>
                            <label>Course Title:</label>
                            <input type="text" value={courseTitle} onChange={(e) => setCourseTitle(e.target.value)} placeholder="e.g. Complete Sewing Basics" required />
                        </div>
                        <div>
                            <label>Select Videos from Your Uploads (2–5):</label>
                            <ul className="video-list">
                                {uploadedVideos.map(video => (
                                    <li key={video.video_id} style={{ marginBottom: '15px' }}>
                                        <div style={{ border: '1px solid #ccc', borderRadius: '5px', padding: '10px' }}>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedVideoIds.includes(video.video_id)}
                                                    onChange={() => toggleVideoSelection(video.video_id)}
                                                    disabled={!selectedVideoIds.includes(video.video_id) && selectedVideoIds.length >= 5}
                                                />
                                                <strong>{video.title}</strong>
                                            </label>
                                            {video.description && (
                                                <p style={{ marginTop: '6px', marginLeft: '26px', whiteSpace: 'pre-line' }}>{video.description}</p>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                            <p>Selected: {selectedVideoIds.length} / 5</p>
                        </div>
                    </>
                )}
                <div>
                    <label>Categories (Select 1–3):</label>
                    <p className="category-counter">Selected: {categories.length} / 3</p>
                    <div className="checkbox-group">
                        {allCategories.map((cat, i) => {
                            const isChecked = categories.includes(cat);
                            const isDisabled = !isChecked && categories.length >= 3;
                            return (
                                <label key={i} className={`checkbox-label ${isDisabled ? 'disabled' : ''}`}>
                                    <input type="checkbox" value={cat} checked={isChecked} onChange={handleCategoryChange} disabled={isDisabled} />
                                    {cat}
                                </label>
                            );
                        })}
                    </div>
                </div>
                <button type="submit">
                    <FontAwesomeIcon icon={faUpload} style={{ marginRight: '6px' }} />
                    Upload
                </button>
            </form>
            <Notification message={notification} onClose={() => setNotification('')} />
        </div>
    );
};

export default Upload;