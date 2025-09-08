// ResetPassword.js

// Imports
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Notification from './Notification';
import './styles/ResetPassword.css';

// Hooks and State
function ResetPassword() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [otpSent, setOtpSent] = useState(false); // Has OTP been requested
    const [otp, setOtp] = useState(''); // User-entered OTP
    const [verified, setVerified] = useState(false); // Was OTP successfully verified
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [notification, setNotification] = useState('');

    // Replace IP address if needed
    // const BASE_URL = 'http://3.26.156.175:5051';
    const BASE_URL = process.env.REACT_APP_API_URL; // Use environment variable for API URL

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{6,20}$/;

    // Step 1: Send OTP to email via backend
    const sendOTP = async () => {
      // Validate email format before proceeding
      if (!emailRegex.test(email)) {
            setNotification('Please enter a valid email address.');
            return;
      }
      
      try {
          const res = await fetch(`${BASE_URL}/send-otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
          });

          if (res.ok) {
              setNotification('OTP sent to your email!');
              setOtpSent(true);
          } else {
              setNotification('Failed to send OTP.');
          }
        } catch (err) {
            console.error(err);
            setNotification('An error occurred while sending OTP.');
        }
      };

      // Step 2: Verify the entered OTP using backend
      const verifyOTP = async () => {
        try {
          const res = await fetch(`${BASE_URL}/verify-otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, otp }),
          });
    
          const data = await res.json();
          if (data.success) {
            setNotification('OTP verified!');
            setVerified(true);
          } else {
            setNotification(data.message || 'OTP verification failed.');
          }
        } catch (err) {
          console.error(err);
          setNotification('An error occurred while verifying OTP.');
        }
      };

      // Step 3: Reset password using backend
      const resetPassword = async () => {
        if (newPassword !== confirmPassword) {
          setNotification("Passwords don't match.");
          return;
        }
      
        if (!passwordRegex.test(newPassword)) {
          setNotification("Password must be 6–20 characters long, include uppercase, lowercase, number, and a special character.");
          return;
        }
      
        try {
          const res = await fetch(`${BASE_URL}/api/users/reset-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, newPassword }),
          });
      
          const data = await res.json();
      
          if (res.ok && data.success) {
            setNotification('✅ Password reset successful! You can now log in.');
            setTimeout(() => navigate('/login'), 2000);
          } else {
            setNotification(data.error || '❌ Failed to reset password.');
          }
        } catch (err) {
          console.error('Reset error:', err);
          setNotification('❌ An error occurred while resetting password.');
        }
      };
      
      return (
        <div className="reset-container">
          <h2>Reset Your Password</h2>
    
          {!otpSent ? (
            <>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button onClick={sendOTP}>Send OTP</button>
            </>
          ) : !verified ? (
            <>
              <input
                type="text"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
              <button onClick={verifyOTP}>Verify OTP</button>
            </>
          ) : (
            <>
          <input
            type="password"
            placeholder="Enter new password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <button onClick={resetPassword}>Reset Password</button>
        </>
        )}
        <Notification message={notification} onClose={() => setNotification('')} />
    </div>
  );
};



export default ResetPassword;