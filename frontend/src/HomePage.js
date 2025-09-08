import React from 'react';
import './styles/HomePage.css';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faVideo, faChalkboardTeacher, faCertificate,
  faUpload, faLaptopCode, faUsers, faChartLine
} from '@fortawesome/free-solid-svg-icons';

const HomePage = () => {
  return (
    <div className="homepage">
      <header className="hero-section">
        <div className="hero-content animate-fade-in">
          <h1>Unlock Your Digital Future</h1>
          <p className="subtitle">
            Master technology with expert-led video lessons, real-world projects, and community support to help you learn, grow, and thrive in today’s digital economy.
          </p>
          <div className="cta-buttons">
            <Link to="/videosearch" className="btn primary">Explore Courses</Link>
            <Link to="/login" className="btn secondary">Join Now</Link>
          </div>
        </div>
      </header>

      {/* New Interactive Section */}
      <section className="how-it-works animate-slide-up">
        <h2 className="section-title">How It Works</h2>
        <div className="steps">
          <div className="step-card">
            <FontAwesomeIcon icon={faUsers} className="icon" />
            <h3>Join Our Platform</h3>
            <p>Create a free account and join a community of tech learners.</p>
          </div>
          <div className="step-card">
            <FontAwesomeIcon icon={faLaptopCode} className="icon" />
            <h3>Learn at Your Pace</h3>
            <p>Watch videos, follow tutorials, and track your progress.</p>
          </div>
          <div className="step-card">
            <FontAwesomeIcon icon={faChartLine} className="icon" />
            <h3>Level Up Your Career</h3>
            <p>Build in-demand skills and earn certifications for job readiness.</p>
          </div>
        </div>
      </section>

      <section className="features animate-fade-in">
        <h2 className="section-title">Why Choose Us?</h2>
        <div className="feature-grid">
          <div className="feature-card">
            <FontAwesomeIcon icon={faVideo} className="icon" />
            <h3>Beginner-Friendly Courses</h3>
            <p>Start from scratch and build your digital skills step by step.</p>
          </div>
          <div className="feature-card">
            <FontAwesomeIcon icon={faChalkboardTeacher} className="icon" />
            <h3>Expert Tutors</h3>
            <p>Learn from professionals with real industry experience.</p>
          </div>
          <div className="feature-card">
            <FontAwesomeIcon icon={faCertificate} className="icon" />
            <h3>Earn Certifications</h3>
            <p>Track your progress and get certified to boost your resume.</p>
          </div>
          <div className="feature-card">
            <FontAwesomeIcon icon={faLaptopCode} className="icon" />
            <h3>Project-Based Learning</h3>
            <p>Build real-world projects that demonstrate your skills.</p>
          </div>
          <div className="feature-card">
            <FontAwesomeIcon icon={faUsers} className="icon" />
            <h3>Supportive Community</h3>
            <p>Get help from peers and mentors in our learning community.</p>
          </div>
          <div className="feature-card">
            <FontAwesomeIcon icon={faChartLine} className="icon" />
            <h3>Career Growth</h3>
            <p>Gain skills aligned with the job market to boost your future.</p>
          </div>
        </div>
      </section>

      <section className="community">
        <h2>Become a Tutor</h2>
        <p>Share your expertise and empower others on their learning journey.</p>
        <Link to="/upload" className="btn outline">
          <FontAwesomeIcon icon={faUpload} style={{ marginRight: '6px' }} />
          Upload a Course
        </Link>
      </section>

      <footer className="homepage-footer">
        <p>© 2025 Skills Development. Empowering learners globally.</p>
      </footer>
    </div>
  );
};

export default HomePage;
