import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useUser } from './UserContext';
import './styles/Navbar.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faTachometerAlt, faUser, faClock, faVideo } from '@fortawesome/free-solid-svg-icons';
import Logo from './Skills-development-logo.svg'; // Make sure this path matches your project structure

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const { currentUser, logout } = useUser();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth > 768) setMenuOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => setMenuOpen(!menuOpen);
  const closeSidebar = () => setMenuOpen(false);
  const handleLogout = () => logout();

  return (
    <>
      <nav className="navbar">
        {/* Logo for Desktop */}
        <Link to="/" className="logo-link">
          <img src={Logo} alt="Skills Development Logo" className="navbar-logo" />
        </Link>

        {!isMobile ? (
          <ul className="nav-links">
            <li>
              <Link to="/" className="nav-button">
                <FontAwesomeIcon icon={faHome} /> Home
              </Link>
            </li>
            <li>
              <Link to="/videosearch" className="nav-button">
                <FontAwesomeIcon icon={faVideo} /> Videos
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="nav-button">
                <FontAwesomeIcon icon={faTachometerAlt} /> Dashboard
              </Link>
            </li>
            <li>
              <Link to="/profile" className="nav-button">
                <FontAwesomeIcon icon={faUser} /> Profile
              </Link>
            </li>
            <li>
              <Link to="/watch-later" className="nav-button">
                <FontAwesomeIcon icon={faClock} /> Watch Later
              </Link>
            </li>
            {currentUser && (
              <li>
                <button onClick={handleLogout} className="nav-button">Logout</button>
              </li>
            )}
          </ul>
        ) : (
          <button className="hamburger" onClick={toggleSidebar}>
            ☰
          </button>
        )}
      </nav>

      {/* Mobile Sidebar */}
      {isMobile && (
        <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
          <div className="mobile-header">
            {/* Logo for Mobile Sidebar */}
            <Link to="/" onClick={closeSidebar}>
              <img src={Logo} alt="Skills Development Logo" className="mobile-navbar-logo" />
            </Link>
            <button className="close-btn" onClick={closeSidebar}>×</button>
          </div>

          <ul className="mobile-nav-links">
            <li>
              <Link to="/" onClick={closeSidebar} className="nav-button">
                <FontAwesomeIcon icon={faHome} /> Home
              </Link>
            </li>
            <li>
              <Link to="/videosearch" onClick={closeSidebar} className="nav-button">
                <FontAwesomeIcon icon={faVideo} /> Videos
              </Link>
            </li>
            <li>
              <Link to="/dashboard" onClick={closeSidebar} className="nav-button">
                <FontAwesomeIcon icon={faTachometerAlt} /> Dashboard
              </Link>
            </li>
            <li>
              <Link to="/profile" onClick={closeSidebar} className="nav-button">
                <FontAwesomeIcon icon={faUser} /> Profile
              </Link>
            </li>
            <li>
              <Link to="/watch-later" onClick={closeSidebar} className="nav-button">
                <FontAwesomeIcon icon={faClock} /> Watch Later
              </Link>
            </li>
            {currentUser && (
              <li>
                <button onClick={() => { handleLogout(); closeSidebar(); }} className="nav-button">Logout</button>
              </li>
            )}
          </ul>
        </div>
      )}

      {menuOpen && <div className="overlay" onClick={closeSidebar}></div>}
    </>
  );
};

export default Navbar;
