// Dashboard.js

import React, { useEffect, useState } from 'react';
import { useUser } from './UserContext';
import { Container, Paper, Typography, Avatar, CircularProgress } from '@mui/material';
import { Link } from 'react-router-dom';
import './styles/Dashboard.css';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

function Dashboard() {
    const { currentUser } = useUser();
    const [profile, setProfile] = useState(null);
    const [certificates, setCertificates] = useState([]);
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dailyProgress, setDailyProgress] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            if (!currentUser?.user_id) return;
            try {
                const [userRes, certRes] = await Promise.all([
                    // Replace IP address if needed
                    // fetch(`http://3.26.156.175:5051/api/users/${currentUser.user_id}`),
                    fetch(`${process.env.REACT_APP_API_URL}/api/users/${currentUser.user_id}`),
                    // Replace IP address if needed
                    // fetch(`http://3.26.156.175:5051/api/certificates/by-user/${currentUser.user_id}`)
                    fetch(`${process.env.REACT_APP_API_URL}/api/certificates/by-user/${currentUser.user_id}`)
                ]);

                const userData = await userRes.json();
                const certData = await certRes.json();

                setProfile(userData);
                setCertificates(certData);
                setDailyProgress(aggregateCertificatesByDay(certData));

                // Replace IP address if needed
                // const videoRes = await fetch('http://3.26.156.175:5051/api/videos');
                const videoRes = await fetch(`${process.env.REACT_APP_API_URL}/api/videos`);
                const videoData = await videoRes.json();
                setVideos(videoData.slice(0, 4)); // Show 3–4 videos

            } catch (error) {
                console.error('Dashboard fetch error:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [currentUser]);

    // Aggregation helper: count certificates per day
    function aggregateCertificatesByDay(certs) {
      const counts = {};
      certs.forEach(cert => {
        const day = new Date(cert.completed_at).toISOString().slice(0, 10);
        counts[day] = (counts[day] || 0) + 1;
      });
      return Object.entries(counts)
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => new Date(a.date) - new Date(b.date));
    }

    if (loading) return <div className="loading"><CircularProgress /></div>;

    if (!profile) return <div className="dashboard-container">Unable to load profile.</div>;

    return (
        <div className="dashboard-container">
            <Container maxWidth="md">
                <Paper elevation={6} className="dashboard-card">
                    <div className="user-info">
                        <Avatar
                        // Replace IP address if needed
                            // src={profile.profile_picture ? `http://3.26.156.175:5051${profile.profile_picture}` : 'https://via.placeholder.com/150'}
                            src={profile.profile_picture ? `${process.env.REACT_APP_API_URL}${profile.profile_picture}` : 'https://via.placeholder.com/150'}
                            className="profile-avatar"
                        />
                        <Typography variant="h5" gutterBottom>{profile.full_name}</Typography>
                        <Typography variant="body1" className="bio-text">{profile.bio}</Typography>
                        <Typography variant="subtitle2" color="textSecondary">Joined on: {new Date(profile.created_at).toLocaleDateString()}</Typography>
                    </div>

                    <div className="certificates-section">
                        <Typography variant="h6">Your Certificates</Typography>
                        {certificates.length > 0 ? (
                            <ul>
                                {certificates.map(cert => (
                                    <li key={cert.certificate_id}>
                                        <Link to={`/certificate/${cert.certificate_id}`}>
                                            {cert.title} – {new Date(cert.completed_at).toLocaleDateString()}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        ) : <Typography>No certificates yet.</Typography>}
                    </div>

                    {/* New chart section */}
                    <div className="progress-chart-section">
                      <Typography variant="h6">Daily Video Progress </Typography>
                      {dailyProgress.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                          <LineChart
                            data={dailyProgress}
                            margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis allowDecimals={false} />
                            <Tooltip />
                            <Line type="monotone" dataKey="count" stroke="#1976d2" strokeWidth={3} dot={{ r: 5 }} />
                          </LineChart>
                        </ResponsiveContainer>
                      ) : (
                        <Typography>No certificates earned yet.</Typography>
                      )}
                    </div>

                    <div className="interests-section">
                        <Typography variant="h6">Your Interests</Typography>
                        {profile.categories?.length ? (
                            <ul>
                                {profile.categories.map((cat, i) => <li key={i}>{cat}</li>)}
                            </ul>
                        ) : <Typography>No interests selected.</Typography>}
                    </div>

                    <div className="videos-section">
                        <Typography variant="h6">Recommended Videos</Typography>
                        <div className="video-gallery">
                            {videos.map(video => (
                                <Link to={`/video/${video.video_id}`} key={video.video_id} className="video-card">
                                    {/* Replace IP address if needed */}
                                    <img 
                                        // src={`http://3.26.156.175:5051${video.thumbnail_url}`} 
                                        src={`${process.env.REACT_APP_API_URL}${video.thumbnail_url}`} 
                                        alt={video.title} 
                                    />
                                    <Typography className="video-title">{video.title}</Typography>
                                </Link>
                            ))}
                        </div>
                    </div>
                </Paper>
            </Container>
        </div>
    );
}

export default Dashboard;