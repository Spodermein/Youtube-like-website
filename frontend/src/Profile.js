// Profile.js

// Imports
import React, { useState, useEffect } from 'react';
import { Container, TextField, Button, Avatar, Typography, Paper, MenuItem, Box } from '@mui/material';
import './styles/Profile.css'; // Styling for the profile page
import { Link, useNavigate } from 'react-router-dom';
import { useUser } from './UserContext';    
import Notification from './Notification'; // adjust path
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSave, faRotateLeft, faTrashAlt } from '@fortawesome/free-solid-svg-icons';

function Profile() {
    const navigate = useNavigate(); // for redirection
    const { currentUser, setCurrentUser } = useUser(); // Get logged-in user

    // Hooks and State
    const [profile, setProfile] = useState({
        fullName: '',
        bio: '',
        profilePicture: '',
        // dob: '',
        role: '',
        categories: []
    });
    
    const [notification, setNotification] = useState('');
    const [certificates, setCertificates] = useState([]);
    const [uploadedVideos, setUploadedVideos] = useState([]);
    const [uploadedCourses, setUploadedCourses] = useState([]);
    const [loading, setLoading] = useState(false); // for loading state

    useEffect(() => {
        if (!currentUser) {
            setNotification('❌ You must be logged in to view your profile.');
        }
    }, [currentUser]);


    // Fetch profile data and certificates from the backend
    useEffect(() => {
        if (!currentUser?.user_id) return;

        const fetchProfileData = async () => {
            try {
                // Fetch user profile data from backend
                // Replace IP address if needed
                // const res = await fetch(`http://3.26.156.175:5051/api/users/${currentUser.user_id}`);
                const res = await fetch(`${process.env.REACT_APP_API_URL}/api/users/${currentUser.user_id}`);
                const userData = await res.json();

                if (!res.ok) {
                    setNotification('❌ Failed to load user data.');
                    return;
                }

                // Update profile data from the backend
                setProfile({
                    fullName: userData.full_name || '',
                    bio: userData.bio || '',
                    dob: userData.dob || '',
                    profilePicture: userData.profile_picture || '',
                    role: userData.role || '',
                    categories: userData.categories || []
                });

                // Fetch certificates for the user
                // Replace IP address if needed
                // const certRes = await fetch(`http://3.26.156.175:5051/api/certificates/by-user/${currentUser.user_id}`);
                const certRes = await fetch(`${process.env.REACT_APP_API_URL}/api/certificates/by-user/${currentUser.user_id}`);
                const certificatesData = await certRes.json();
                setCertificates(certificatesData);

                // Fetch uploaded videos if user is a tutor or admin
                if (userData.role === 'tutor' || userData.role === 'admin') {
                    // Replace IP address if needed
                    // const videosRes = await fetch(`http://3.26.156.175:5051/api/videos/by-tutor/${currentUser.user_id}`);
                    const videosRes = await fetch(`${process.env.REACT_APP_API_URL}/api/videos/by-tutor/${currentUser.user_id}`);
                    const videosData = await videosRes.json();
                    setUploadedVideos(videosData);

                    // Replace IP address if needed
                    // const coursesRes = await fetch(`http://3.26.156.175:5051/api/courses/by-tutor/${currentUser.user_id}`);
                    const coursesRes = await fetch(`${process.env.REACT_APP_API_URL}/api/courses/by-tutor/${currentUser.user_id}`);
                    const coursesData = await coursesRes.json();
                    setUploadedCourses(coursesData);
                }

            } catch (err) {
                console.error('Error fetching profile data:', err);
                setNotification('❌ Failed to fetch profile data.');
            }
        };

        fetchProfileData();
    }, [currentUser?.user_id]);
    
    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;
        setProfile(prevProfile => ({
            ...prevProfile,
            [name]: value
        }));
    };

    // Handle profile picture upload
    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (file) {
            const formData = new FormData();
            formData.append('profilePicture', file);

            try {
                setLoading(true); // Show loading spinner
                // Replace IP address if needed
                // const res = await fetch(`http://3.26.156.175:5051/api/users/upload-profile-picture/${currentUser.user_id}`, {
                const res = await fetch(`${process.env.REACT_APP_API_URL}/api/users/upload-profile-picture/${currentUser.user_id}`, {
                    method: 'POST',
                    body: formData,
                });

                if (!res.ok) {
                    throw new Error('Failed to upload image.');
                }

                const updatedUser = await res.json();
                setProfile(prev => ({ ...prev, profilePicture: updatedUser.profile_picture }));
                setLoading(false); // Hide loading spinner

            } catch (err) {
                console.error('Error uploading profile picture:', err);
                setNotification('❌ Failed to upload profile picture.');
                setLoading(false); // Hide loading spinner
            }
        }
    };

    // Handle removing profile picture
    const handleRemoveImage = async () => {
        try {
            // Replace IP address if needed
            // const res = await fetch(`http://3.26.156.175:5051/api/users/remove-profile-picture/${currentUser.user_id}`, {
            const res = await fetch(`${process.env.REACT_APP_API_URL}/api/users/remove-profile-picture/${currentUser.user_id}`, {
                method: 'DELETE',
            });

            if (!res.ok) {
                throw new Error('Failed to remove image.');
            }

            setProfile(prev => ({ ...prev, profilePicture: '' }));
            setNotification('✅ Profile picture removed!');
        } catch (err) {
            console.error('Error removing profile picture:', err);
            setNotification('❌ Failed to remove profile picture.');
        }
    };

    // Save profile to the backend
    const handleSave = async () => {
        if (!currentUser || !currentUser.user_id) {
            setNotification('❌ You must be logged in to save your profile.');
            return;
        }

        try {
            // Replace IP address if needed
            // const response = await fetch(`http://3.26.156.175:5051/api/users/${currentUser.user_id}`, {
            const response = await fetch(`${process.env.REACT_APP_API_URL}/api/users/${currentUser.user_id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    full_name: profile.fullName,
                    bio: profile.bio,
                    // dob: profile.dob || null,
                    role: profile.role,
                    categories: profile.categories
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to update profile.');
            }

            const updatedUser = {
                ...currentUser,
                full_name: profile.fullName,
                bio: profile.bio,
                // dob: profile.dob,
                role: profile.role,
                categories: profile.categories
            };

            setCurrentUser(updatedUser);
            setNotification('✅ Profile updated successfully!');
        } catch (err) {
            console.error('Save error:', err);
            setNotification('❌ Failed to save profile. Please try again.');
        }
    };


    // Reset profile
    const handleReset = () => {
        setProfile({
            fullName: '',
            bio: '',
            profilePicture: '',
            dob: '',
            role: '',
            categories: []
        });
        setCertificates([]); 
        setNotification('Profile reset successfully!');
    };

    return (
        <div className="profile-container">
            <Container maxWidth="sm">
                <Paper elevation={6} className="profile-card">
                    <Typography variant="h4" align="center" className="profile-header">
                        Your Profile
                    </Typography>

                    {currentUser?.username && (
                        <>
                            <Typography
                                variant="subtitle1"
                                align="center"
                                style={{ marginTop: '8px', color: '#555' }}
                            >
                                Logged in as <strong>{currentUser.username}</strong>
                            </Typography>

                            {typeof currentUser?.is_verified !== 'undefined' && (
                                <Typography
                                    variant="subtitle2"
                                    align="center"
                                    style={{
                                        marginTop: '4px',
                                        color: currentUser.is_verified ? 'green' : 'red',
                                        fontWeight: 'bold'
                                    }}
                                >
                                    {currentUser.is_verified ? '✔️ Verified Account' : '❌ Not Verified'}
                                </Typography>
                            )}
                        </>
                    )}

                    <Box className="profile-avatar-container">
                        <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} id="profile-upload" />
                        <label htmlFor="profile-upload">
                            {/* Replace IP address if needed */}
                            <Avatar
                                // src={profile.profilePicture ? `http://3.26.156.175:5051${profile.profilePicture}` : 'https://via.placeholder.com/150'}
                                src={profile.profilePicture ? `${process.env.REACT_APP_API_URL}${profile.profilePicture}` : 'https://via.placeholder.com/150'}
                                alt="Profile"
                                className="profile-avatar"
                            />
                        </label>

                        <Button 
                            variant="contained" 
                            color="error" 
                            onClick={handleRemoveImage} 
                            className="remove-image-button" 
                            style={{ marginTop: '10px' }}
                            startIcon={<FontAwesomeIcon icon={faTrashAlt} />}
                        >
                            Remove Picture
                        </Button>
                    </Box>

                    <TextField
                        fullWidth
                        // select
                        label="Role"
                        name="role"
                        value={profile.role}
                        onChange={handleChange}
                        margin="normal"
                        variant="outlined"
                        InputProps={{
                            readOnly: true,
                        }}
                    >

                        {/* <MenuItem value="admin">Admin</MenuItem> */}
                        <MenuItem value="tutor">Tutor</MenuItem>
                        <MenuItem value="student">Student</MenuItem>
                    </TextField>

                    <TextField
                        fullWidth
                        label="Username"
                        value={currentUser?.username || ''}
                        margin="normal"
                        variant="outlined"
                        InputProps={{
                            readOnly: true,
                        }}
                    />

                    <TextField fullWidth label="Full Name" name="fullName" value={profile.fullName} onChange={handleChange} margin="normal" variant="outlined" />
                    <TextField fullWidth multiline rows={3} label="Bio" name="bio" value={profile.bio} onChange={handleChange} margin="normal" variant="outlined" />
                    {/* <TextField fullWidth type="date" label="Date of Birth" name="dob" value={profile.dob} onChange={handleChange} margin="normal" variant="outlined" InputLabelProps={{ shrink: true }} /> */}

                    {/* Interests Multi-select */}
                    <TextField
                        fullWidth
                        select
                        SelectProps={{
                            multiple: true
                        }}
                        label="Interests"
                        name="categories"
                        value={profile.categories}
                        onChange={(e) =>
                            setProfile(prev => ({
                                ...prev,
                                categories: e.target.value
                            }))
                        }
                        margin="normal"
                        variant="outlined"
                    >
                        <MenuItem value="Book Binding">Book Binding</MenuItem>
                        <MenuItem value="Cooking">Cooking</MenuItem>
                        <MenuItem value="Concreting">Concreting</MenuItem>
                        <MenuItem value="Language">Language</MenuItem>
                        <MenuItem value="Photography">Photography</MenuItem>
                        <MenuItem value="Tailoring">Tailoring</MenuItem>    
                        <MenuItem value="Technology">Technology</MenuItem>
                        <MenuItem value="Sewing">Sewing</MenuItem>
                        <MenuItem value="Science">Science</MenuItem>
                        <MenuItem value="Wildlife">Wildlife</MenuItem>
                        <MenuItem value="Zoology">Zoology</MenuItem>
                    </TextField>

                    {/* Info note about Personalised filtering */}
                    <Box sx={{ marginBottom: 3 }}>
                        <Typography 
                            variant="body2" 
                            className="interests-helper-text"
                        >
                        These interests will be used when selecting "Personalised" filtering on the homepage.
                        </Typography>
                    </Box>

                    {/* Certificate Display */}
                    <div className="certificates-container">
                        <Typography variant="h6">Your Certificates</Typography>
                        {certificates.length > 0 ? (
                            <ul style={{ listStyleType: 'none', padding: 0 }}>
                                {certificates.map((cert, index) => (
                                    <li key={index} style={{ marginBottom: '10px' }}>
                                        <Link to={`/certificate/${cert.certificate_id}`} className="btn btn-primary">
                                            {cert.title} - {new Date(cert.completed_at).toLocaleDateString()}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <Typography>No certificates earned yet.</Typography>
                        )}
                    </div>

                    {/* Uploaded Videos Display */}
                    {(profile.role === 'tutor' || profile.role === 'admin') && (
                        <div className="uploaded-videos-container" style={{ marginTop: '30px' }}>
                            <Typography variant="h6">Uploaded Videos</Typography>
                            {uploadedVideos.length > 0 ? (
                                <ul style={{ listStyleType: 'none', padding: 0 }}>
                                    {uploadedVideos.map((video) => (
                                        <li key={video.video_id} style={{ marginBottom: '10px' }}>
                                            <Link to={`/video/${video.video_id}`} className="btn btn-secondary">
                                                {video.title} – {new Date(video.uploaded_at).toLocaleDateString()}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <Typography>No videos uploaded yet.</Typography>
                            )}
                        </div>
                    )}

                    {/* Uploaded Courses Display */}
                    {(profile.role === 'tutor' || profile.role === 'admin') && (
                        <div className="uploaded-courses-container" style={{ marginTop: '30px' }}>
                            <Typography variant="h6">Uploaded Courses</Typography>
                            {uploadedCourses.length > 0 ? (
                                <ul style={{ listStyleType: 'none', padding: 0 }}>
                                    {uploadedCourses.map((course) => (
                                        <li key={course.course_id} style={{ marginBottom: '10px' }}>
                                            <Link to={`/course/${course.course_id}`} className="btn btn-tertiary">
                                                📘 {course.title} – {new Date(course.created_at).toLocaleDateString()}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <Typography>No courses uploaded yet.</Typography>
                            )}
                        </div>
                    )}
 
                    <Button 
                    fullWidth 
                    variant="contained" 
                    color="primary" 
                    onClick={handleSave} 
                    className="save-button" 
                    startIcon={<FontAwesomeIcon icon={faSave} />}>
                        Save Profile
                    </Button>
                    
                    <Button 
                    fullWidth 
                    variant="outlined" 
                    color="secondary" 
                    onClick={handleReset} 
                    className="reset-button" 
                    style={{ marginTop: '10px' }} 
                    startIcon={<FontAwesomeIcon icon={faRotateLeft} />}>
                        Reset Profile
                    </Button>
                </Paper>
            </Container>

            {/* ✅ Notification Renderer */}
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
}

export default Profile;