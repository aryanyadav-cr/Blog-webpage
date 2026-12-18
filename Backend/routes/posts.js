const express = require('express');
const path = require('path');
const fs = require('fs');
const router = express.Router();

const Post = require('../models/Post');
const User = require('../models/User');
const { isLoggedIn, optionalAuth } = require('../middleware/auth');
const upload = require('../config/upload');

// Create Post - GET
router.get('/posts/create', isLoggedIn, async (req, res) => {
  const user = await User.findById(req.user.id);
  res.render('create-post', {
    user,
    post: null,
    error: null,
    success: null
  });
});

// Create Post - POST
router.post('/posts/create', isLoggedIn, upload.single('coverImage'), async (req, res) => {
  try {
    const { title, content, status, category, tags } = req.body;

    if (!title || !title.trim() || !content || !content.trim()) {
      const user = await User.findById(req.user.id);

      return res.render('create-post', {
        user,
        post: null,
        error: 'Title and content are required.',
        success: null
      });
    }

    const coverImage = req.file ? '/uploads/' + req.file.filename : '';
    const tagList = tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [];

    await Post.create({
      title: title.trim(),
      content: content.trim(),
      status: status || 'published',
      category: category || 'Other',
      tags: tagList,
      coverImage,
      author: req.user.id,
      authorName: req.user.fullname
    });

    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error creating post.');
  }
});

// Edit Post - GET
router.get('/posts/:id/edit', isLoggedIn, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    const user = await User.findById(req.user.id);

    if (!post) return res.status(404).send('Post not found.');

    if (post.author.toString() !== req.user.id) {
      return res.status(403).send('Not authorized.');
    }

    res.render('create-post', {
      user,
      post,
      error: null,
      success: null
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading post.');
  }
});

// Edit Post - POST
router.post('/posts/:id/edit', isLoggedIn, upload.single('coverImage'), async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) return res.status(404).send('Post not found.');

    if (post.author.toString() !== req.user.id) {
      return res.status(403).send('Not authorized.');
    }

    const { title, content, status, category, tags } = req.body;

    post.title = title.trim();
    post.content = content.trim();
    post.status = status || post.status;
    post.category = category || post.category;
    post.tags = tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : post.tags;

    if (req.file) {
      post.coverImage = '/uploads/' + req.file.filename;
    }

    await post.save();
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error updating post.');
  }
});

// Show Post
router.get('/posts/:id', optionalAuth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'fullname username avatar bio');

    if (!post) return res.status(404).send('Post not found.');

    res.render('show', {
      user: req.user || null,
      post
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading post.');
  }
});

// Delete Post
router.post('/posts/:id/delete', isLoggedIn, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) return res.status(404).send('Post not found.');

    if (post.author.toString() !== req.user.id) {
      return res.status(403).send('Not authorized.');
    }

    if (post.coverImage && post.coverImage.startsWith('/uploads/')) {
      const filePath = path.join(__dirname, '..', 'public', post.coverImage);

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await Post.findByIdAndDelete(req.params.id);
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error deleting post.');
  }
});

module.exports = router;