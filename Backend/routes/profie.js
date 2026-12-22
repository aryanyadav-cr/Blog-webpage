const express = require('express');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcrypt');
const router = express.Router();

const User = require('../models/User');
const Post = require('../models/Post');
const { isLoggedIn } = require('../middleware/auth');
const upload = require('../config/upload');
const { issueToken } = require('../utils/token');

// Edit Profile - GET
router.get('/profile/edit', isLoggedIn, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.render('edit-profile', {
      user,
      error: null,
      success: null
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading profile.');
  }
});

// Edit Profile - POST
router.post('/profile/edit', isLoggedIn, upload.single('avatar'), async (req, res) => {
  try {
    const { fullname, username, bio, topic, website, twitter } = req.body;

    if (!fullname || !fullname.trim()) {
      const user = await User.findById(req.user.id);

      return res.render('edit-profile', {
        user,
        error: 'Full name cannot be empty.',
        success: null
      });
    }

    const updateData = {
      fullname: fullname.trim(),
      username: username ? username.trim() : '',
      bio: bio ? bio.trim() : '',
      topic: topic || '',
      website: website ? website.trim() : '',
      twitter: twitter ? twitter.trim() : ''
    };

    if (req.file) {
      const existing = await User.findById(req.user.id);

      if (
        existing.avatar &&
        existing.avatar.startsWith('/uploads/')
      ) {
        const oldPath = path.join(__dirname, '..', 'public', existing.avatar);

        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }

      updateData.avatar = '/uploads/' + req.file.filename;
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true }
    );

    issueToken(res, user);

    res.render('edit-profile', {
      user,
      error: null,
      success: 'Profile updated successfully.'
    });
  } catch (err) {
    console.error('Profile edit error:', err);

    const user = await User.findById(req.user.id);

    res.render('edit-profile', {
      user,
      error: 'Something went wrong. Please try again.',
      success: null
    });
  }
});

// Edit Account (email + notifications)
router.post('/profile/edit/account', isLoggedIn, async (req, res) => {
  try {
    const { email, notif_comments, notif_follows, notif_digest } = req.body;

    if (!email || !email.trim()) {
      const user = await User.findById(req.user.id);

      return res.render('edit-profile', {
        user,
        error: 'Email cannot be empty.',
        success: null
      });
    }

    const newEmail = email.trim().toLowerCase();

    const existing = await User.findOne({ email: newEmail });

    if (existing && existing._id.toString() !== req.user.id) {
      const user = await User.findById(req.user.id);

      return res.render('edit-profile', {
        user,
        error: 'That email is already in use.',
        success: null
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        email: newEmail,
        notif_comments: !!notif_comments,
        notif_follows: !!notif_follows,
        notif_digest: !!notif_digest
      },
      { new: true }
    );

    issueToken(res, user);

    res.render('edit-profile', {
      user,
      error: null,
      success: 'Account settings saved.'
    });
  } catch (err) {
    console.error(err);

    const user = await User.findById(req.user.id);

    res.render('edit-profile', {
      user,
      error: 'Something went wrong.',
      success: null
    });
  }
});

// Change Password
router.post('/profile/edit/password', isLoggedIn, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmNewPassword } = req.body;
    const user = await User.findById(req.user.id);

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      return res.render('edit-profile', {
        user,
        error: 'Please fill in all password fields.',
        success: null
      });
    }

    if (!user.password) {
      return res.render('edit-profile', {
        user,
        error: 'This account uses Google Sign-In and does not have a password set.',
        success: null
      });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.render('edit-profile', {
        user,
        error: 'Current password is incorrect.',
        success: null
      });
    }

    if (newPassword.length < 8) {
      return res.render('edit-profile', {
        user,
        error: 'New password must be at least 8 characters.',
        success: null
      });
    }

    if (newPassword !== confirmNewPassword) {
      return res.render('edit-profile', {
        user,
        error: 'New passwords do not match.',
        success: null
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.render('edit-profile', {
      user,
      error: null,
      success: 'Password updated successfully.'
    });
  } catch (err) {
    console.error(err);

    const user = await User.findById(req.user.id);

    res.render('edit-profile', {
      user,
      error: 'Something went wrong.',
      success: null
    });
  }
});

// Delete Account
router.post('/profile/delete', isLoggedIn, async (req, res) => {
  try {
    const { confirmEmail } = req.body;
    const user = await User.findById(req.user.id);

    if (!confirmEmail || confirmEmail.trim().toLowerCase() !== user.email) {
      return res.render('edit-profile', {
        user,
        error: 'Email confirmation did not match.',
        success: null
      });
    }

    const posts = await Post.find({ author: req.user.id });

    for (const post of posts) {
      if (post.coverImage && post.coverImage.startsWith('/uploads/')) {
        const filePath = path.join(__dirname, '..', 'public', post.coverImage);

        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
    }

    if (user.avatar && user.avatar.startsWith('/uploads/')) {
      const avatarPath = path.join(__dirname, '..', 'public', user.avatar);

      if (fs.existsSync(avatarPath)) {
        fs.unlinkSync(avatarPath);
      }
    }

    await Post.deleteMany({ author: req.user.id });
    await User.findByIdAndDelete(req.user.id);

    res.clearCookie('token');
    res.redirect('/signup');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error deleting account.');
  }
});

module.exports = router;