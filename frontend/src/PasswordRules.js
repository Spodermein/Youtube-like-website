// PasswordRules.js

import React from 'react';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import './styles/Register.css';

const PasswordRules = ({ password }) => {
  const rules = [
    { test: /^.{6,20}$/, label: '6–20 characters' },
    { test: /[A-Z]/, label: '1 uppercase letter' },
    { test: /[a-z]/, label: '1 lowercase letter' },
    { test: /\d/, label: '1 number' },
    { test: /[!@#$%^&*]/, label: '1 special character (e.g. !@#$%^&*)' },
  ];

  return (
    <div className="password-rules">
      <p className="rules-heading">Your password must include the following:</p>
      <ul className="password-rule-list">
        {rules.map((rule, index) => (
          <li key={index}>
            {rule.test.test(password) ? (
              <FaCheckCircle className="rule-icon pass" />
            ) : (
              <FaTimesCircle className="rule-icon fail" />
            )}
            {rule.label}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PasswordRules;