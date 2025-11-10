const jwt = require('jsonwebtoken');
const User = require('../models/User');

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;

async function authMiddleware(req, res, next) {
  try {
    const { accessToken } = req.cookies;
    if (!accessToken) return res.status(401).json({ message: 'Not authenticated' });
    let payload;
    try {
      payload = jwt.verify(accessToken, ACCESS_SECRET);
    } catch(e) {
      return res.status(401).json({ message: 'Access token invalid or expired' });
    }
    const user = await User.findById(payload.sub).select('-passwordHash');
    if (!user) return res.status(401).json({ message: 'User not found' });
    req.user = user;
    next();
  } catch(err) {
    next(err);
  }
}

module.exports = { authMiddleware };
