// RegisteredVideoSearchPage.js

// Imports
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import VideoGallery from './VideoGallery'; // Assuming this component displays the videos
import './styles/VideoSearchPage.css';
import './styles/desktop.css';
import { useUser } from './UserContext'; // Import the useUser hook
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSignOutAlt, faUpload, faLock } from '@fortawesome/free-solid-svg-icons';

const RegisteredVideoSearchPage = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [sortOrder, setSortOrder] = useState('default');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();
    const { currentUser, logout } = useUser(); // Access logout function from context

    // const userInterests = userProfile?.categories || [];
    const userInterests = currentUser?.categories || [];

    // Fetch video data from the backend
    useEffect(() => {
        const fetchVideos = async () => {
            try {
                // Replace IP address if needed
                // const response = await fetch('http://3.26.156.175:5051/api/videos');
                const response = await fetch(`${process.env.REACT_APP_API_URL}/api/videos`);
                const data = await response.json();
                console.log("Fetched videos:", data); // Log the videos data
                setVideos(data); // Set the videos state with data from MySQL
                setLoading(false);
            } catch (err) {
                console.error('Failed to fetch videos:', err);
                setLoading(false);
            }
        };

        fetchVideos();
    }, []);

    // Filter videos based on selected category or personalised mode
    const filteredVideos = videos.filter((video) => {
        const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase());

        if (selectedCategory === 'personalised') {
            // If "Personalised" is selected, show videos matching any saved interest
            return userInterests.some(interest => video.categories.includes(interest)) && matchesSearch;
        } else {
            // Otherwise, use normal category filtering
            return (selectedCategory === 'all' || video.categories.includes(selectedCategory)) && matchesSearch;
        }
    });

    // Sort videos
    const sortedVideos = [...filteredVideos];
    if (sortOrder === 'az') {
        sortedVideos.sort((a, b) => a.title.toLowerCase().localeCompare(b.title.toLowerCase()));
    } else if (sortOrder === 'za') {
        sortedVideos.sort((a, b) => b.title.toLowerCase().localeCompare(a.title.toLowerCase()));
    } else if (sortOrder === 'newest') {
        // Sort by newest (descending)
        sortedVideos.sort((a, b) => new Date(b.uploaded_at) - new Date(a.uploaded_at));  // Assuming ' uploaded_at ' is the date field
    } else if (sortOrder === 'oldest') {
        // Sort by oldest (ascending)
        sortedVideos.sort((a, b) => new Date(a.uploaded_at) - new Date(b.uploaded_at));  // Assuming ' uploaded_at ' is the date field
    }

    // Handle Logout
    const handleLogout = () => {
        logout(); // Call logout from context to clear current user
        navigate('/'); // Redirect to home page
    };

    return (
        <div>
            <h2>
                {currentUser?.username
                    ? `Welcome back, ${currentUser.fullName || currentUser.username}!`
                    : 'Welcome back!'}
            </h2>

            {/* Logout + Upload Buttons */}
            <div className="button-container">
                <button onClick={handleLogout} className="button logout-button">
                    <FontAwesomeIcon icon={faSignOutAlt} style={{ marginRight: '6px' }} />
                    Logout
                </button>

                {/*
                {userProfile?.role === 'student' ? (
                    <button className="button upload-button disabled" disabled title="Students cannot upload videos">
                        <FontAwesomeIcon icon={faLock} style={{ marginRight: '6px' }} />
                        Upload
                    </button>
                ) : (
                    <Link to="/upload" className="button upload-button">
                        <FontAwesomeIcon icon={faUpload} style={{ marginRight: '6px' }} />
                        Upload
                    </Link>
                )}
                */}

                {currentUser?.role === 'student' ? (
                <button className="button upload-button disabled" disabled title="Students cannot upload videos">
                    <FontAwesomeIcon icon={faLock} style={{ marginRight: '6px' }} />
                    Upload
                </button>
                ) : (
                <Link to="/upload" className="button upload-button">
                    <FontAwesomeIcon icon={faUpload} style={{ marginRight: '6px' }} />
                    Upload
                </Link>
                )}
            </div>

            <div className="filter-bar">
                {/* Search Bar */}
                <input
                    type="text"
                    placeholder="Search videos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="search-input"
                />

                {/* Category Filter Dropdown */}
                <div className="dropdown-wrapper">
                    <label htmlFor="category">Filter by Category: </label>
                    <select
                        id="category"
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                        <option value="all">All</option>
                        <option value="personalised">Personalised</option>
                        <option value="Book Binding">Book Binding</option>
                        <option value="Cooking">Cooking</option>
                        <option value="Concreting">Concreting</option>
                        <option value="Language">Language</option>
                        <option value="Photography">Photography</option>
                        <option value="Tailoring">Tailoring</option>
                        <option value="Technology">Technology</option>
                        <option value="Sewing">Sewing</option>
                        <option value="Science">Science</option>
                        <option value="Wildlife">Wildlife</option>
                        <option value="Zoology">Zoology</option>
                    </select>
                </div>

                {/* Sort Dropdown */}
                <div className="dropdown-wrapper">
                    <label htmlFor="sort">Sort by: </label>
                    <select
                        id="sort"
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value)}
                    >
                        <option value="default">Default</option>
                        <option value="az">Title A–Z</option>
                        <option value="za">Title Z–A</option>
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                    </select>
                </div>
            </div>

            {/* Personalised message */}
            {selectedCategory === 'personalised' && (
                <p style={{ fontStyle: 'italic', color: '#555', textAlign: 'center' }}>
                    Showing videos based on your selected interests from your profile.
                </p>
            )}

            {/* Video Gallery */}
            {loading ? (
                <p>Loading videos...</p>
            ) : (
                <VideoGallery videos={sortedVideos} />
            )}

            
      <footer className="homepage-footer">
        <p>© 2025 Skills Development. Empowering learners globally.</p>
      </footer>
        </div>
        
    );
};

export default RegisteredVideoSearchPage;