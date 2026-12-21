const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();

const User = require('../models/User');
const { issueToken } = require('../utils/token');
const passport = require("passport")
// Signup - GET
router.get('/signup', (req, res) => {
  res.render('signup', {
    error: null,
    success: null,
    formData: {}
  });
});

// Signup - POST
router.post('/signup', async (req, res) => {
  const { fullname, email, password, confirmpassword, username, topic } = req.body;
  const formData = { fullname, email, username };

  if (!fullname || !email || !password || !confirmpassword) {
    return res.render('signup', {
      error: 'Please fill in all required fields.',
      success: null,
      formData
    });
  }

  if (password !== confirmpassword) {
    return res.render('signup', {
      error: 'Passwords do not match.',
      success: null,
      formData
    });
  }

  if (password.length < 8) {
    return res.render('signup', {
      error: 'Password must be at least 8 characters.',
      success: null,
      formData
    });
  }

  try {
    const existing = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (existing) {
      return res.render('signup', {
        error: 'This email is already registered.',
        success: null,
        formData
      });
    }

    const hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullname: fullname.trim(),
      email: email.trim().toLowerCase(),
      password: hash,
      username: username ? username.trim() : '',
      topic: topic || ''
    });

    issueToken(res, user);
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.render('signup', {
      error: 'Something went wrong.',
      success: null,
      formData
    });
  }
});

// Login - GET
router.get('/login', (req, res) => {
  res.render('login', {
    error: null,
    success: null,
    formData: {}
  });
});

// Login - POST
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const formData = { email };

  if (!email || !password) {
    return res.render('login', {
      error: 'Please provide both email and password.',
      success: null,
      formData
    });
  }

  try {
    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user) {
      return res.render('login', {
        error: 'No account found with that email.',
        success: null,
        formData
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.render('login', {
        error: 'Incorrect password.',
        success: null,
        formData
      });
    }

    issueToken(res, user);
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.render('login', {
      error: 'Something went wrong.',
      success: null,
      formData
    });
  }
});
//Google
router.get("/google/callback",
  passport.authentication("google",{})
)
// Logout
router.get('/logout', (req, res) => {
  res.clearCookie('token');
  res.redirect('/login');
});

module.exports = router;