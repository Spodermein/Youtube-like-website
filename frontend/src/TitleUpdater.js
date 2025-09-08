// TitleUpdater.js - Updates the document title based on the current route

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const TitleUpdater = () => {
  const location = useLocation();

  useEffect(() => {
    const titles = {
      '/': 'Home - Skills Development',
      '/login': 'Login - Skills Development',
      '/register': 'Register - Skills Development',
      '/Profile': 'Profile - Skills Development',
      '/registered-videosearchpage': 'Search - Skills Development',
      '/reset-password': 'Reset Password - Skills Development',
      '/video-page': 'Video - Skills Development',
      '/upload': 'Upload - Skills Development',
    };

    document.title = titles[location.pathname] || 'Skills Development';
  }, [location]);

  return null;
};

export default TitleUpdater;