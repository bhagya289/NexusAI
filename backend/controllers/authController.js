const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const secretKey = process.env.JWT_SECRET || 'super_secret_jwt_key_change_in_production_2026';

// In-Memory fallback store for offline MongoDB mode
const memoryUsers = [];

const generateToken = (userId, email, name) => {
  return jwt.sign({ id: userId, email, name }, secretKey, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    // Try MongoDB first
    try {
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'Email already registered' });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const user = await User.create({
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
      });

      const token = generateToken(user._id, user.email, user.name);

      return res.status(201).json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          theme: user.theme,
        },
      });
    } catch (dbErr) {
      // Fallback in-memory handler if DB is not connected
      console.log('[Auth Fallback] Database offline, processing registration in memory fallback store');
      const existingMemUser = memoryUsers.find((u) => u.email === email.toLowerCase());
      if (existingMemUser) {
        return res.status(400).json({ success: false, message: 'Email already registered' });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const newUser = {
        id: 'user_' + Date.now(),
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        theme: 'dark',
      };

      memoryUsers.push(newUser);
      const token = generateToken(newUser.id, newUser.email, newUser.name);

      return res.status(201).json({
        success: true,
        token,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          theme: newUser.theme,
        },
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Login user & get token
// @route   POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    try {
      const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
      if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      const token = generateToken(user._id, user.email, user.name);

      return res.json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          theme: user.theme,
        },
      });
    } catch (dbErr) {
      // In-memory fallback check
      const memUser = memoryUsers.find((u) => u.email === email.toLowerCase());
      if (memUser) {
        const isMatch = await bcrypt.compare(password, memUser.password);
        if (isMatch) {
          const token = generateToken(memUser.id, memUser.email, memUser.name);
          return res.json({
            success: true,
            token,
            user: {
              id: memUser.id,
              name: memUser.name,
              email: memUser.email,
              theme: memUser.theme,
            },
          });
        }
      }

      // Default demo user fallback for interview presentation if DB is offline
      if (email === 'demo@example.com' && password === 'password123') {
        const demoUser = { id: 'user_demo', name: 'Demo Developer', email: 'demo@example.com', theme: 'dark' };
        const token = generateToken(demoUser.id, demoUser.email, demoUser.name);
        return res.json({
          success: true,
          token,
          user: demoUser,
        });
      }

      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    try {
      const user = await User.findById(req.user.id);
      if (user) {
        return res.json({
          success: true,
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            theme: user.theme,
          },
        });
      }
    } catch (dbErr) {
      // Ignore
    }

    return res.json({
      success: true,
      user: {
        id: req.user.id,
        name: req.user.name || 'Developer',
        email: req.user.email || 'user@example.com',
        theme: 'dark',
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
