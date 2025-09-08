// RegularVideoSearchPage.js

// Imports
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import VideoGallery from './VideoGallery';
import './styles/VideoSearchPage.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faRightToBracket, faUserPlus } from '@fortawesome/free-solid-svg-icons';

const RegularVideoSearchPage = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [sortOrder, setSortOrder] = useState('default');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [videos, setVideos] = useState([]); // Store videos fetched from backend
    const [loading, setLoading] = useState(true); // Loading state

    // Fetch videos from the backend API when the component mounts
    useEffect(() => {
        const fetchVideos = async () => {
            try {
                // Replace IP address if needed
                // const response = await fetch('http://3.26.156.175:5051/api/videos');
                const response = await fetch(`${process.env.REACT_APP_API_URL}/api/videos`);
                const data = await response.json();
                setVideos(data); // Store the fetched videos in the state
                setLoading(false); // Set loading to false once data is fetched
            } catch (error) {
                console.error('Error fetching videos:', error);
                setLoading(false); // Set loading to false even if there's an error
            }
        };

        fetchVideos();
    }, []);

    // Filter videos based on search input
    const filteredVideos = videos.filter((video) =>
        (selectedCategory === 'all' || video.categories.includes(selectedCategory)) &&
        video.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Apply sorting only if sortOrder is not default
    const sortedVideos = [...filteredVideos];
    if (sortOrder === 'az') {
        sortedVideos.sort((a, b) => a.title.toLowerCase().localeCompare(b.title.toLowerCase()));
    } else if (sortOrder === 'za') {
        sortedVideos.sort((a, b) => b.title.toLowerCase().localeCompare(a.title.toLowerCase()));
    } else if (sortOrder === 'newest') {
        // Sort by newest (descending)
        sortedVideos.sort((a, b) => new Date(b.uploaded_at) - new Date(a.uploaded_at));  // Ensure the date is properly parsed
    } else if (sortOrder === 'oldest') {
        // Sort by oldest (ascending)
        sortedVideos.sort((a, b) => new Date(a.uploaded_at) - new Date(b.uploaded_at));  // Ensure the date is properly parsed
    }

    return (
        <div>
            <div className="content">
                <h2>Welcome! Start Learning Practical Skills Today</h2>

                {/* Links for login and registration */}
                <div className="button-container">
                    <Link to="/login" className="button login-button">
                        <FontAwesomeIcon icon={faRightToBracket} style={{ marginRight: '6px' }} />
                        Login
                    </Link>
                    <Link to="/register" className="button homepage-register-button">
                        <FontAwesomeIcon icon={faUserPlus} style={{ marginRight: '6px' }} />
                        Register
                    </Link>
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

                {/* Video Gallery with sorted + filtered videos */}
                {loading ? (
                    <p>Loading videos...</p> // Show loading message while videos are being fetched
                ) : (
                    <VideoGallery videos={sortedVideos} />
                )}
            </div>
        </div>
    );
};

export default RegularVideoSearchPage;