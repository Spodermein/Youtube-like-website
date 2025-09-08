// usersRoute.js

const express = require('express');
const router = express.Router();
const pool = require('../db');
const bcrypt = require('bcrypt');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

// Get all users
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT user_id, full_name, email, username, role FROM users');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Register a new user
router.post('/register', async (req, res) => {
    console.log('[DEBUG] /register payload:', req.body);
  
    const { email, username, password, role } = req.body;
  
    // Basic validation
    if (!email || !username || !password || !role) {
      return res.status(400).json({ error: 'All fields are required.' });
    }
  
    try {
      // Hash password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);
  
      // Try inserting new user (catch any SQL error like duplicates)
      const [result] = await pool.query(
        'INSERT INTO users (email, username, password_hash, role) VALUES (?, ?, ?, ?)',
        [email, username, hashedPassword, role]
      );
  
      res.status(201).json({ message: 'User registered successfully.', user_id: result.insertId });
    } catch (err) {
      console.error('Registration error:', err);
  
      if (err.code === 'ER_DUP_ENTRY') {
        if (err.sqlMessage.includes('email')) {
          return res.status(409).json({ error: 'Email is already registered.' });
        } else if (err.sqlMessage.includes('username')) {
          return res.status(409).json({ error: 'Username already taken.' });
        }
      }
  
      res.status(500).json({ error: 'Server error during registration.' });
    }
  });  

// Login route
router.post('/login', async (req, res) => {
    console.log('🔥 Login route hit');
  
    const { usernameOrEmail, password } = req.body;
  
    if (!usernameOrEmail || !password) {
      return res.status(400).json({ error: 'Username/email and password are required.' });
    }
  
    try {
      // Check by email or username
      const [rows] = await pool.query(
        'SELECT * FROM users WHERE email = ? OR username = ?',
        [usernameOrEmail, usernameOrEmail]
      );
  
      if (rows.length === 0) {
        return res.status(404).json({ error: 'User not found.' });
      }
  
      const user = rows[0];
  
      // 🔐 Check password
      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) {
        return res.status(401).json({ error: 'Incorrect password.' });
      }
  
      /*
      // ✅ New: Block login if not verified
      if (!user.is_verified) {
        return res.status(403).json({ error: 'Please verify your email before logging in.' });
      }
        */
  
      // Remove sensitive info before returning
      delete user.password_hash;
  
      res.status(200).json({ message: 'Login successful.', user });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ error: 'Server error during login.' });
    }
  });  

// Get user by ID
router.get('/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const [rows] = await pool.query('SELECT * FROM users WHERE user_id = ?', [userId]);
  
      if (rows.length === 0) {
        return res.status(404).json({ error: 'User not found.' });
      }
  
      const user = rows[0];
      delete user.password_hash; // Remove sensitive info
      res.json(user);
    } catch (err) {
      console.error('Error fetching user:', err);
      res.status(500).json({ error: 'Server error.' });
    }
  });

// Update user profile
router.put('/:userId', async (req, res) => {
  const { userId } = req.params;
  const { full_name, bio, dob, role, categories } = req.body;

  try {
    const [result] = await pool.query(
      'UPDATE users SET full_name = ?, bio = ?, dob = ?, role = ?, categories = ? WHERE user_id = ?',
  [
    full_name,
    bio,
    dob === '' ? null : dob,
    role,
    JSON.stringify(categories),
    userId
  ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({ message: 'Profile updated successfully.' });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Server error during profile update.' });
  }
});

// Reset user password after OTP verification
router.post('/reset-password', async (req, res) => {
  console.log('📥 Incoming password reset request:', req.body); //
  const { email, newPassword } = req.body;

  if (!email || !newPassword) {
    return res.status(400).json({ error: 'Missing email or new password.' });
  }

  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const [result] = await pool.query(
      'UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE email = ?',
      [hashedPassword, email]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({ success: true, message: 'Password updated successfully.' });
  } catch (err) {
    console.error('❌ Error resetting password:', err);
    res.status(500).json({ error: 'Internal server error during password reset.' });
  }
});

// Set up multer storage for file upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = 'uploads/profiles/';  // Changed directory to 'profiles'
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });  // Ensure the directory exists
        }
        cb(null, uploadDir);  // Store files in 'uploads/profiles/'
    },
    filename: (req, file, cb) => {
        const fileExt = path.extname(file.originalname);  // Get the file extension
        const filename = `${req.params.userId}${fileExt}`;  // Use userId as filename
        cb(null, filename);  // Save file as userId.extension
    }
});

const upload = multer({ storage: storage });

// Upload profile picture route
router.post('/upload-profile-picture/:userId', upload.single('profilePicture'), async (req, res) => {
    try {
        // Check if the file was uploaded successfully
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded.' });
        }

        // Construct the file URL (relative to the server's public directory)
        const fileUrl = `/uploads/profiles/${req.file.filename}`;

        // Save the file URL in the database
        await pool.query('UPDATE users SET profile_picture = ? WHERE user_id = ?', [fileUrl, req.params.userId]);

        // Respond with the uploaded file URL
        res.status(200).json({ profile_picture: fileUrl });
    } catch (err) {
        console.error('Error uploading profile picture:', err);
        res.status(500).json({ error: 'Failed to upload profile picture.' });
    }
});

// Remove profile picture route
router.delete('/remove-profile-picture/:userId', async (req, res) => {
    const { userId } = req.params;

    try {
        // Retrieve the current profile picture URL from the database
        const [rows] = await pool.query('SELECT profile_picture FROM users WHERE user_id = ?', [userId]);
        const profilePicturePath = rows[0]?.profile_picture;

        // If the user has a profile picture, delete the file from the server
        if (profilePicturePath) {
            const fullFilePath = path.join(__dirname, '..', 'public', profilePicturePath); // Full path to the file
            if (fs.existsSync(fullFilePath)) {
                fs.unlinkSync(fullFilePath);  // Delete the file from the server
                console.log('Profile picture removed:', fullFilePath);
            }
        }

        // Clear the profile_picture field in the database
        await pool.query('UPDATE users SET profile_picture = NULL WHERE user_id = ?', [userId]);

        res.status(200).json({ message: 'Profile picture removed successfully.' });
    } catch (err) {
        console.error('Error removing profile picture:', err);
        res.status(500).json({ error: 'Failed to remove profile picture.' });
    }
});


module.exports = router;