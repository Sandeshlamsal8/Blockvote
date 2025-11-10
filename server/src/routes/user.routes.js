const express = require('express');
const router = express.Router();

router.get('/dashboard', async (req, res) => {
  // Example protected endpoint returning user-specific data
  const user = req.user;
  res.json({
    message: 'Welcome to your dashboard',
    user: { id: user._id, name: user.name, email: user.email },
    stats: {
      logins: 5,
      projects: 2
    }
  });
});

router.get('/profile', async (req, res) => {
  const user = req.user;
  res.json({ id: user._id, name: user.name, email: user.email });
});

module.exports = router;
