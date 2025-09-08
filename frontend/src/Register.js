// Register.js

// Imports
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa'; // Import the icons
import './styles/Register.css'; // Import the CSS file
import PasswordRules from './PasswordRules'; // Password rules component
import PasswordStrengthMeter from './PasswordStrengthMeter'; // Password strength meter component
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUserPlus } from '@fortawesome/free-solid-svg-icons';
import Notification from './Notification';

function Register() {
    // Form state
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState(''); // e.g., tutor/student/etc.
    const [otp, setOtp] = useState('');
    const [isOtpStep, setIsOtpStep] = useState(false); // Track if we're on OTP step
    
    const navigate = useNavigate();

    const [notification, setNotification] = useState('');

    // State for password strength and feedback
    const [passwordStrength, setPasswordStrength] = useState(0);
    const [passwordFeedback, setPasswordFeedback] = useState('');

    // Regular expression for email, username and password validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const usernameRegex = /^(?=.{3,20}$)[a-zA-Z0-9_.]+$/;
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{6,20}$/;

    const passwordsMatch = password && confirmPassword && password === confirmPassword;

    // Password strength checker
    const calculatePasswordStrength = (password) => {
        let strength = 0;

        if (password.length >= 6) strength++;
        if (password.length >= 8) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/\d/.test(password)) strength++;
        if (/[@$!%*?&]/.test(password)) strength++;

        // Feedback string based on strength
        const feedback = strength < 3 ? "Weak" : strength < 5 ? "Medium" : "Strong";
        setPasswordStrength(strength);
        setPasswordFeedback(feedback);
    };

    // STEP 1: Register user in DB with is_verified = 0, and send OTP
    const handleRegister = async (e) => {
        e.preventDefault();

        // Validate inputs
        if (!emailRegex.test(email)) {
            setNotification('Please enter a valid email address.');
            return;
        }
    
        if (!usernameRegex.test(username)) {
            setNotification('Username must be 3–20 characters, using only letters, numbers, underscores, or periods.');
            return;
        }

        if (!passwordsMatch) {
            setNotification('Passwords do not match.');
            return;
        }

        if (passwordStrength < 3) {
            setNotification('Password is too weak.');
            return;
        }

        if (!passwordRegex.test(password)) {
            setNotification('Password must be 6–20 characters long, include uppercase, lowercase, number, and a special character.');
            return;
        }

        if (!role) {
            setNotification('Please select a role.');
            return;
        }

        try {
            // Register user with is_verified = 0
            // const registerRes = await fetch('http://localhost:5050/api/users/register', {
            // Replace IP address if needed
            // const registerRes = await fetch('http://3.26.156.175:5051/api/users/register', {
            const registerRes = await fetch(`${process.env.REACT_APP_API_URL}/api/users/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, username, password, role }),
            });

            const registerData = await registerRes.json();

            if (!registerRes.ok) {
                setNotification(registerData.error || 'Registration failed.');
            }

            // Send OTP after user is registered
            // const otpRes = await fetch('http://localhost:5050/send-otp', {
            // Replace IP address if needed
            // const otpRes = await fetch('http://3.26.156.175:5051/send-otp', {
            const otpRes = await fetch(`${process.env.REACT_APP_API_URL}/send-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            if (otpRes.ok) {
                setIsOtpStep(true);
                setNotification('OTP sent to your email. Please verify to complete registration.');
            } else {
                setNotification('Failed to send OTP.');
            }
        } catch (err) {
            console.error('Registration error:', err);
            setNotification('An error occurred during registration.');
        }
    };

    // STEP 2: Verify OTP and update is_verified = 1
    const handleOtpVerification = async (e) => {
        e.preventDefault();

        // Send OTP to email
        try {
            //const otpRes = await fetch('http://localhost:5050/verify-otp', {
            // Replace IP address if needed
            // const otpRes = await fetch('http://3.26.156.175:5051/verify-otp', {
            const otpRes = await fetch(`${process.env.REACT_APP_API_URL}/verify-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp }),
            });

            const otpData = await otpRes.json();

            if (otpRes.ok && otpData.success) {
                setNotification('Email verified! You can now log in.');
                navigate('/login');
            } else {
                setNotification(otpData.message || '❌ Incorrect OTP. Please try again.');
            }
        } catch (err) {
            console.error('OTP verification error:', err);
            setNotification('An error occurred while verifying OTP.');
        }
    };

    // Render the registration form or OTP verification form
    return (
        <div className="register-container">
            {!isOtpStep ? (
                <form onSubmit={handleRegister} className="register-form">
                    <h2>Register</h2>
                    <p style={{ fontSize: '0.85rem', color: '#aaa' }}>
                        ⚠️ <strong>Note:</strong> Email and username cannot be changed later.
                    </p>

                    <PasswordRules password={password} />

                    {/* Email and Username */}
                    <div className="input-row">
                        <div>
                            <label>Email</label>
                            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="register-input" />
                        </div>
        
                        <div>
                            <label>Username</label>
                            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required className="register-input" />
                        </div>
                    </div>

                    {/* Passwords Section */}
                    <div className="input-row">
                    {/* Password Field */}
                    <div>
                        <label>Password</label>

                        {/* This div wraps the input and character count */}
                        <div className="password-input-with-counter">
                        {/* User types password here */}
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                calculatePasswordStrength(e.target.value); // updates strength meter
                            }}
                            required
                            className="register-input"
                        />

                        {/* Live character count displayed inside the input field (styled by CSS) */}
                        <span 
                            className="char-count"
                            style={{
                                color:
                                    password.length === 0
                                        ? '#888' // default gray
                                        : password.length < 6 || password.length > 20
                                        ? 'red'
                                        : password.length < 10
                                        ? 'orange'
                                        : 'green',
                                    }}
                                >
                                    {password.length}
                        </span>
                        </div>
                    </div>

                    {/* Confirm Password Field */}
                    <div>
                        <label>Confirm Password</label>

                        {/* This wraps the confirm field + check icon */}
                        <div className="confirm-password-container">
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            className="register-input"
                        />

                        {/* Match check or red cross icon */}
                        {confirmPassword && (
                            <span className="password-match-icon">
                            {passwordsMatch
                                ? <FaCheckCircle color="green" />
                                : <FaTimesCircle color="red" />}
                            </span>
                        )}
                        </div>
                    </div>
                    </div>

                    {/* Password Strength */}
                    <div className="password-strength-wrapper">
                        <PasswordStrengthMeter strength={passwordStrength} feedback={passwordFeedback} />
                    </div>

                    {/* Role */}
                    <div className="select-role">
                        <label>Role</label>
                        <select value={role} onChange={(e) => setRole(e.target.value)} required className="register-input">
                            <option value="" disabled hidden>Select role</option>
                            {/* <option value="admin">Admin</option> */}
                            <option value="student">Student</option>
                            <option value="tutor">Tutor</option>
                        </select>
                        <p style={{
                            fontSize: '0.85rem', color: '#aaa',
                            marginTop: '12px', marginBottom: '30px',
                            lineHeight: '1.6', textAlign: 'left'
                        }}>
                            ⚠️ <strong>Role Disclaimer:</strong><br />
                            <strong>Students</strong>: can watch videos, earn certificates, like/dislike, and comment.<br />
                            <strong>Tutors</strong>: can upload/manage videos but cannot comment, like/dislike, or earn certificates.
                        </p>
                    </div>

                    <button type="submit" className="register-button">
                        <FontAwesomeIcon icon={faUserPlus} style={{ marginRight: '6px' }} /> Register
                    </button>

                    <p style={{ textAlign: 'center', marginTop: '15px' }}>
                        Already have an account? <a href="/login">Login</a>
                    </p>
                </form>
            ) : (
                <form onSubmit={handleOtpVerification} className="register-form">
                    <h2>Enter OTP</h2>
                    <div>
                        <label>OTP</label>
                        <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} required className="register-input" />
                    </div>
                    <button type="submit" className="register-button">Verify OTP</button>
                </form>
            )}

                <Notification 
                    message={notification}
                    onClose={() => setNotification('')}
                />
        </div>
    );
}

export default Register;