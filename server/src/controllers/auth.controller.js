const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Session = require('../models/Session');

const ACCESS_EXPIRES = process.env.ACCESS_TOKEN_EXPIRES_IN || '15m';
const REFRESH_EXPIRES = process.env.REFRESH_TOKEN_EXPIRES_IN || '7d';
const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

function signAccess(user) {
  return jwt.sign({ sub: user._id, email: user.email }, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES });
}

function signRefresh(user) {
  return jwt.sign({ sub: user._id }, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES });
}

module.exports = {
  register: async (req, res, next) => {
    try {
      const { name, email, password, age, address, phoneNumber } = req.body;
      if (!name || !email || !password || !age || !address || !phoneNumber) return res.status(400).json({ message: 'Missing fields' });
      
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Invalid email format' });
      }
      
      // Validate age
      const ageNum = parseInt(age);
      if (isNaN(ageNum) || ageNum < 18) {
        return res.status(400).json({ message: 'You must be at least 18 years old to register' });
      }
      
      const exists = await User.findOne({ email });
      if (exists) return res.status(400).json({ message: 'Email already registered' });
      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({ name, email, passwordHash, age: ageNum, address, phoneNumber });
      return res.status(201).json({ message: 'User created', user: { id: user._id, name: user.name, email: user.email } });
    } catch(err) { next(err); }
  },

  login: async (req, res, next) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) return res.status(400).json({ message: 'Missing fields' });
      const user = await User.findOne({ email });
      if (!user) return res.status(401).json({ message: 'Invalid credentials' });
      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

      // Issue tokens
      const accessToken = signAccess(user);
      const refreshToken = signRefresh(user);

      // Save refresh token session (simple approach)
      await Session.create({
        userId: user._id,
        refreshToken,
        userAgent: req.get('User-Agent') || 'unknown',
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7) // 7 days
      });

      // Set cookies (httpOnly)
      res.cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 1000 * 60 * 15 // 15 minutes
      });
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 24 * 7 // 7 days
      });

      res.json({ message: 'Logged in', user: { id: user._id, name: user.name, email: user.email } });
    } catch(err) { next(err); }
  },

  refresh: async (req, res, next) => {
    try {
      const { refreshToken } = req.cookies;
      if (!refreshToken) return res.status(401).json({ message: 'No refresh token' });
      // verify
      let payload;
      try { payload = jwt.verify(refreshToken, REFRESH_SECRET); } catch(e) {
        return res.status(401).json({ message: 'Invalid refresh token' });
      }
      const session = await Session.findOne({ userId: payload.sub, refreshToken });
      if (!session) return res.status(401).json({ message: 'Session not found' });

      const user = await User.findById(payload.sub);
      if (!user) return res.status(401).json({ message: 'User not found' });

      // issue new access token (and optionally a new refresh token)
      const newAccess = signAccess(user);
      res.cookie('accessToken', newAccess, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 1000 * 60 * 15
      });

      res.json({ message: 'Access token refreshed', user: { id: user._id, name: user.name, email: user.email } });
    } catch(err) { next(err); }
  },

  me: async (req, res, next) => {
    try {
      const { accessToken } = req.cookies;
      if (!accessToken) return res.status(401).json({ message: 'Not authenticated' });
      let payload;
      try { payload = jwt.verify(accessToken, ACCESS_SECRET); } catch(e) {
        return res.status(401).json({ message: 'Access token invalid or expired' });
      }
      const user = await User.findById(payload.sub);
      if (!user) return res.status(401).json({ message: 'User not found' });
      res.json({ user: { id: user._id, name: user.name, email: user.email } });
    } catch(err) { next(err); }
  },

  logout: async (req, res, next) => {
    try {
      const { refreshToken } = req.cookies;
      if (refreshToken) {
        await Session.deleteOne({ refreshToken });
      }
      res.clearCookie('accessToken');
      res.clearCookie('refreshToken');
      res.json({ message: 'Logged out' });
    } catch(err) { next(err); }
  }
};
