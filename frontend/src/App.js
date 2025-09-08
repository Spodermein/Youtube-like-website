// App.js - Main component of the application

import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { UserProvider } from './UserContext';
import Login from './Login';
import Register from './Register';
import RegularVideoSearchPage from './RegularVideoSearchPage';
import RegisteredVideoSearchPage from './RegisteredVideoSearchPage';
import ResetPassword from './ResetPassword';
import Profile from './Profile';
import VideoPage from './VideoPage'; 
import Navbar from './Navbar';
import Dashboard from './Dashboard';
import Upload from './Upload';
import CertificatePage from './CertificatePage';
import TitleUpdater from './TitleUpdater';
import WatchLaterPage from './WatchLaterPage';
import HomePage from './HomePage';
import CoursePage from './CoursePage';

function App() {
    const [videos, setVideos] = useState();

    const addVideo = (newVideo) => {
        setVideos((prev) => [...prev, newVideo]);
    };

    return (
     <UserProvider> 
        <Router>
          <Navbar /> {/* Added Navbar so it appears on every page */}
          <TitleUpdater /> {/* Updates the document title based on the current location */}
      
          <Routes>
              <Route path="/" element={<HomePage />} /> {/* Homepage loads first */}
          <Route path="/videosearch" element={<RegularVideoSearchPage />} /> {/* Moved video search here */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/registered-videosearchpage" element={<RegisteredVideoSearchPage />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/video/:id" element={<VideoPage />} />
          <Route path="/upload" element={<Upload addVideo={(video) => videos.push(video)} />} />
          <Route path="/certificate/:id" element={<CertificatePage />} />
          <Route path="/watch-later" element={<WatchLaterPage />} />
          <Route path="/course/:courseId" element={<CoursePage />} />
          </Routes>
        </Router>
    </UserProvider>
  );
}

export default App;
