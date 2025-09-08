// Notification.js

import React from 'react';
import './styles/Notification.css';

const Notification = ({ message, onClose }) => {
    if (!message) return null;

    return (
        <div className="notification-overlay">
            <div className="notification-box">
                <p>{message}</p>
                <button onClick={onClose}>OK</button>
            </div>
        </div>
    );
};

export default Notification;