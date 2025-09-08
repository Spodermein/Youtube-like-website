// PasswordStrengthMeter.js

import React from 'react';
import './styles/Register.css';

const PasswordStrengthMeter = ({ strength, feedback }) => {
  const getStrengthClass = () => {
    if (strength < 3) return 'weak';
    if (strength < 5) return 'medium';
    return 'strong';
  };

  return (
    <>
      <div className="password-strength-bar">
        <label>Password Strength</label>
        <div
          className={`password-strength-meter ${getStrengthClass()}`}
          style={{ width: `${(strength / 6) * 100}%` }}
        />
      </div>
      <p className="password-strength-text">{feedback}</p>
    </>
  );
};

export default PasswordStrengthMeter;