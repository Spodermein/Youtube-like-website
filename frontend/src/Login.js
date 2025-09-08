import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from './UserContext';
import './styles/Login.css';
import Notification from './Notification';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSignInAlt } from '@fortawesome/free-solid-svg-icons';

function Login() {
    const [usernameOrEmail, setUsernameOrEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [animationClass, setAnimationClass] = useState('fade-in');
    const [notification, setNotification] = useState('');

    const navigate = useNavigate();
    const { login } = useUser();

    const handleLogin = async (event) => {
        event.preventDefault();
        setError('');
        setNotification('');

        try {
            // Replace IP address if needed
            // const response = await fetch('http://3.26.156.175:5051/api/users/login', {
            const response = await fetch(`${process.env.REACT_APP_API_URL}/api/users/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    usernameOrEmail,
                    password
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || 'Login failed.');
                return;
            }

            login(data.user); // Save user to context
            setNotification('✅ Login successful!');
            setAnimationClass('fade-out'); // Trigger fade-out

            setTimeout(() => {
                navigate('/registered-videosearchpage');
            }, 500); // Wait for fade-out to complete

        } catch (err) {
            console.error('Login error:', err);
            setError('An unexpected error occurred. Please try again.');
        }
    };

    return (
        <div className="login-container">
            <form onSubmit={handleLogin} className={`login-form ${animationClass}`}>
                <h2 className="login-title">Login</h2>
                {error && <p className="error-message">{error}</p>}

                <div>
                    <input
                        type="text"
                        value={usernameOrEmail}
                        onChange={(e) => setUsernameOrEmail(e.target.value)}
                        placeholder="Username or Email"
                        className="login-input"
                        required
                    />
                </div>

                <div className="password-container">
                    <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                        className="login-input"
                        required
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="password-toggle"
                    >
                        {showPassword ? '🙈' : '👁️'}
                    </button>
                </div>

                <button type="submit" className="login-button">
                    <FontAwesomeIcon icon={faSignInAlt} style={{ marginRight: '6px' }} /> Login
                </button>

                <p className="register-text">
                    Don't have an account? <a href="/register" className="register-link">Sign up</a>
                </p>

                <p>
                    <button
                        type="button"
                        onClick={() => navigate('/reset-password')}
                        className="forgot-password-button"
                    >
                        Forgot Password?
                    </button>
                </p>
            </form>

            {notification && (
                <Notification message={notification} onClose={() => setNotification('')} />
            )}
        </div>
    );
}

export default Login;