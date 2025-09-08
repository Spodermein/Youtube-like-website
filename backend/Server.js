// Server.js

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sgMail = require('@sendgrid/mail');
const testRoute = require('./routes/testRoute');
const usersRoute = require('./routes/usersRoute');
const videosRoute = require('./routes/videosRoute'); // Import the videos route
const certificatesRoute = require('./routes/certificatesRoute');
const commentsRoute = require('./routes/commentsRoute');
const coursesRoute = require('./routes/coursesRoute');
const contentRoute = require('./routes/contentRoute');
const pool = require('./db');
require('dotenv').config();
const path = require('path');
const fs = require('fs');

const app = express();
const port = 5051;

// Ensure the certificates folder exists
const certificatesDir = path.join(__dirname, 'certificates');
if (!fs.existsSync(certificatesDir)) {
    fs.mkdirSync(certificatesDir, { recursive: true });
}

// Middleware
app.use(cors({
  origin: [
    'http://localhost:3000',
    // 'https://bucolic-melomakarona-1ed4c6.netlify.app',
    // 'https://skillsdevelopment.netlify.app/'
    'https://mellow-sundae-f688a8.netlify.app'
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
  credentials: true
}));
app.use(bodyParser.json());

// Set API key
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

// Store OTPs in memory
const otpStore = {};

// Send OTP endpoint
app.post('/send-otp', async (req, res) => {
  const { email } = req.body;
  const otp = Math.floor(100000 + Math.random() * 900000);

  otpStore[email] = {
    otp,
    expires: Date.now() + 5 * 60 * 1000,
  };

  console.log(`Generated OTP for ${email}: ${otp}`);

  const msg = {
    to: email,
    from: process.env.SENDER_EMAIL, // your verified sender
    subject: 'Your OTP Code',
    text: `Your OTP code is: ${otp}`,
  };

  try {
    await sgMail.send(msg);
    console.log(`OTP sent to ${email}`);
    res.json({ success: true });
  } catch (err) {
    console.error('SendGrid error:', err.response?.body || err.message);
    res.status(500).json({ success: false, message: 'Failed to send OTP.' });
  }
});

// Verify OTP endpoint
app.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;
  const entry = otpStore[email];

  console.log('Incoming verify-otp:', { email, otp, entry }); // log this

  if (!entry || entry.otp != otp || Date.now() > entry.expires) {
    return res.status(400).json({ success: false, message: 'Invalid or expired OTP.' });
  }

  try {
      console.log(`Verifying email ${email} in DB`); // confirmation log

    const [result] = await pool.query(
      'UPDATE users SET is_verified = 1 WHERE email = ?',
      [email]
    );

    console.log('DB Update Result:', result); // see affectedRows

    delete otpStore[email];
    res.json({ success: true, message: 'Email verified successfully.' });
  } catch (err) {
    console.error('Verification DB error:', err);
    res.status(500).json({ success: false, message: 'Failed to update verification status.' });
  }
});


app.use('/uploads', express.static(path.join(__dirname, 'uploads')), (req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");  // Allow all origins
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    next();
});
app.use('/certificates', express.static(path.join(__dirname, 'certificates')));  // Serve certificates

app.use('/api/videos', videosRoute);
app.use('/api/test', testRoute);
app.use('/api/users', usersRoute);
// Mount the certificates route
app.use('/api/certificates', certificatesRoute);
app.use('/api/comments', commentsRoute);
app.use('/uploads', express.static('uploads', {
    setHeaders: (res, path) => {
        console.log(`Serving file from path: ${path}`);  // Logs the file being served
    }
}));
app.use('/api/courses', coursesRoute);
app.use('/api/content', contentRoute);

console.log('usersRoute is mounted at /api/users');

// Allow preflight checks
app.options('*', cors());

app.listen(port, () => {
// Replace IP address if needed
    console.log(`OTP server running at http://3.26.156.175:${port}`);
});