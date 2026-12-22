const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

const router = express.Router();

const User = require('../models/User');
const Post = require('../models/Post');
const upload = require('../config/upload');
const { requireAuthApi, optionalAuthApi } = require('../middleware/auth');
const { issueToken, clearTokenCookie } = require('../utils/token');
const {
  isMailerConfigured,
  sendLoginOtpEmail,
  sendPasswordResetOtpEmail,
  sendWelcomeEmail,
} = require('../utils/mailer');

const UPLOAD_DIR = path.resolve(__dirname, '..', 'public', 'uploads');

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function removeUploadIfLocal(relativePath) {
  if (!relativePath || typeof relativePath !== 'string') return;
  if (!relativePath.startsWith('/uploads/')) return;
  const filename = path.basename(relativePath);
  const resolved = path.resolve(UPLOAD_DIR, filename);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep)) return;
  if (fs.existsSync(resolved)) {
    try {
      fs.unlinkSync(resolved);
    } catch (err) {
      console.warn('Could not remove old upload:', err.message);
    }
  }
}

function parseTags(raw) {
  if (Array.isArray(raw)) {
    return [...new Set(raw.map((t) => String(t).trim()).filter(Boolean))];
  }
  if (typeof raw === 'string') {
    return [...new Set(raw.split(',').map((t) => t.trim()).filter(Boolean))];
  }
  return [];
}

function parseBoolean(val, fallback = false) {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') {
    if (val === 'true' || val === 'on' || val === '1') return true;
    if (val === 'false' || val === 'off' || val === '0' || val === '') return false;
  }
  return fallback;
}

function computeReadTime(content) {
  const trimmed = String(content || '').trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

function makeExcerpt(content, maxLen = 170) {
  const clean = String(content || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen).replace(/\s+\S*$/, '') + '…';
}

function sanitizeUser(user) {
  if (!user) return null;
  return {
    _id: user._id.toString(),
    id: user._id.toString(),
    fullname: user.fullname || '',
    email: user.email || '',
    username: user.username || '',
    bio: user.bio || '',
    topic: user.topic || '',
    website: user.website || '',
    twitter: user.twitter || '',
    avatar: user.avatar || '',
    notif_comments: Boolean(user.notif_comments),
    notif_follows: Boolean(user.notif_follows),
    notif_digest: Boolean(user.notif_digest),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function sanitizePublicUser(user) {
  if (!user) return null;
  return {
    _id: user._id.toString(),
    id: user._id.toString(),
    fullname: user.fullname || '',
    username: user.username || '',
    bio: user.bio || '',
    topic: user.topic || '',
    website: user.website || '',
    twitter: user.twitter || '',
    avatar: user.avatar || '',
    createdAt: user.createdAt,
  };
}

function formatPost(post) {
  const populatedAuthor =
    post.author && typeof post.author === 'object' && post.author.fullname !== undefined
      ? sanitizePublicUser(post.author)
      : null;

  const authorId = populatedAuthor
    ? populatedAuthor._id
    : post.author
      ? post.author.toString()
      : '';

  return {
    _id: post._id.toString(),
    id: post._id.toString(),
    title: post.title,
    subtitle: post.subtitle || '',
    description: post.subtitle || makeExcerpt(post.content),
    content: post.content,
    category: post.category || 'Other',
    tags: Array.isArray(post.tags) ? post.tags : [],
    status: post.status || 'published',
    coverImage: post.coverImage || '',
    views: Number(post.views || 0),
    readTime: computeReadTime(post.content),
    author: populatedAuthor,
    authorId,
    authorName: populatedAuthor?.fullname || post.authorName || 'Unknown author',
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ---------- Health ----------
router.get('/health', (req, res) => {
  res.json({
    ok: true,
    dbState: mongoose.connection.readyState,
  });
});

// ---------- Auth ----------
router.get('/auth/me', optionalAuthApi, async (req, res) => {
  try {
    if (!req.user) {
      return res.json({ user: null });
    }
    const user = await User.findById(req.user.id);
    if (!user) {
      clearTokenCookie(res);
      return res.json({ user: null });
    }
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error('GET /api/auth/me error:', err);
    return res.status(500).json({ error: 'Unable to verify session.' });
  }
});

router.post('/auth/signup', async (req, res) => {
  const fullname = (req.body.fullname ?? req.body.fullName ?? '').trim();
  const email = (req.body.email ?? '').trim().toLowerCase();
  const password = req.body.password ?? '';
  const confirmPassword = req.body.confirmPassword ?? req.body.confirmpassword ?? '';
  const username = (req.body.username ?? '').trim();
  const topic = (req.body.topic ?? '').trim();

  if (!fullname || !email || !password || !confirmPassword) {
    return res.status(400).json({ error: 'Please fill in all required fields.' });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  try {
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: 'This email is already registered.' });
    }

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      fullname,
      email,
      password: hash,
      username,
      topic,
    });

    issueToken(res, user);
    sendWelcomeEmail({ to: user.email, fullname: user.fullname }).catch((err) =>
      console.warn('Welcome email failed:', err.message)
    );
    return res.status(201).json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error('POST /api/auth/signup error:', err);
    if (err.code === 11000) {
      return res.status(409).json({ error: 'This email is already registered.' });
    }
    return res.status(500).json({ error: 'Could not create account. Please try again.' });
  }
});

router.post('/auth/login', async (req, res) => {
  const email = (req.body.email ?? '').trim().toLowerCase();
  const password = req.body.password ?? '';

  if (!email || !password) {
    return res.status(400).json({ error: 'Please provide both email and password.' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'No account found with that email.' });
    }

    if (!user.password) {
      return res.status(401).json({
        error: 'This account uses Google Sign-In. Please continue with Google.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Incorrect password.' });
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    user.loginOtpHash = hashOtp(otp);
    user.loginOtpExpires = new Date(Date.now() + OTP_EXPIRY_MS);
    user.loginOtpAttempts = 0;
    await user.save();

    if (!isMailerConfigured()) {
      console.warn('Mailer not configured. Set EMAIL_USER/EMAIL_PASS or SMTP_* in Backend/.env.');
      if (process.env.NODE_ENV !== 'production') {
        console.log(`[Dev] Login OTP for ${user.email}: ${otp}`);
      }
      return res.json({
        requiresOtp: true,
        email: user.email,
        message: 'A 6-digit verification code has been generated. Check your email (or backend terminal in dev).',
      });
    }

    try {
      await sendLoginOtpEmail({
        to: user.email,
        fullname: user.fullname,
        otp,
      });
    } catch (mailErr) {
      console.error('Failed to send login OTP:', mailErr);
      user.loginOtpHash = undefined;
      user.loginOtpExpires = undefined;
      user.loginOtpAttempts = 0;
      await user.save();
      return res.status(500).json({
        error: 'Could not send OTP email right now. Please try again later.',
      });
    }

    return res.json({
      requiresOtp: true,
      email: user.email,
      message: 'A 6-digit verification code has been sent to your email.',
    });
  } catch (err) {
    console.error('POST /api/auth/login error:', err);
    return res.status(500).json({ error: 'Could not sign in. Please try again.' });
  }
});

router.post('/auth/login/verify-otp', async (req, res) => {
  const email = (req.body?.email ?? '').trim().toLowerCase();
  const otp = String(req.body?.otp ?? '').trim();

  if (!email || !/^\d{6}$/.test(otp)) {
    return res.status(400).json({ error: 'Please enter the 6-digit OTP.' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user || !user.loginOtpHash || !user.loginOtpExpires) {
      return res.status(400).json({ error: 'Invalid or expired OTP. Please sign in again.' });
    }

    if (user.loginOtpExpires.getTime() < Date.now()) {
      user.loginOtpHash = undefined;
      user.loginOtpExpires = undefined;
      user.loginOtpAttempts = 0;
      await user.save();
      return res.status(400).json({ error: 'This OTP has expired. Please request a new one.' });
    }

    if ((user.loginOtpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
      user.loginOtpHash = undefined;
      user.loginOtpExpires = undefined;
      user.loginOtpAttempts = 0;
      await user.save();
      return res.status(429).json({
        error: 'Too many invalid attempts. Please request a new OTP.',
      });
    }

    if (!otpMatches(otp, user.loginOtpHash)) {
      user.loginOtpAttempts = (user.loginOtpAttempts || 0) + 1;
      await user.save();
      return res.status(400).json({ error: 'Incorrect OTP. Please try again.' });
    }

    user.loginOtpHash = undefined;
    user.loginOtpExpires = undefined;
    user.loginOtpAttempts = 0;
    await user.save();

    issueToken(res, user);
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error('POST /api/auth/login/verify-otp error:', err);
    return res.status(500).json({ error: 'Could not verify OTP.' });
  }
});

router.post('/auth/logout', (req, res) => {
  clearTokenCookie(res);
  return res.json({ message: 'Signed out.' });
});

const OTP_EXPIRY_MS = 10 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

function hashOtp(otp) {
  return crypto.createHash('sha256').update(String(otp)).digest('hex');
}

function otpMatches(providedOtp, storedHash) {
  if (!providedOtp || !storedHash) return false;
  const providedBuf = Buffer.from(hashOtp(providedOtp), 'hex');
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (providedBuf.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(providedBuf, storedBuf);
}

router.post('/auth/forgot-password', async (req, res) => {
  const email = (req.body?.email ?? '').trim().toLowerCase();
  if (!email) {
    return res.status(400).json({ error: 'Please enter your email address.' });
  }

  const genericMessage =
    'If an account exists for that email, a 6-digit OTP has been sent.';

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ message: genericMessage });
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    user.resetOtpHash = hashOtp(otp);
    user.resetOtpExpires = new Date(Date.now() + OTP_EXPIRY_MS);
    user.resetOtpAttempts = 0;
    await user.save();

    if (!isMailerConfigured()) {
      console.warn('Mailer not configured. Set EMAIL_USER/EMAIL_PASS or SMTP_* in Backend/.env.');
      if (process.env.NODE_ENV !== 'production') {
        console.log(`[Dev] Password reset OTP for ${user.email}: ${otp}`);
      }
      return res.json({ message: genericMessage });
    }

    try {
      await sendPasswordResetOtpEmail({
        to: user.email,
        fullname: user.fullname,
        otp,
      });
    } catch (mailErr) {
      console.error('Failed to send password reset OTP:', mailErr);
      user.resetOtpHash = undefined;
      user.resetOtpExpires = undefined;
      user.resetOtpAttempts = 0;
      await user.save();
      return res.status(500).json({
        error: 'Could not send OTP email right now. Please try again later.',
      });
    }

    return res.json({ message: genericMessage });
  } catch (err) {
    console.error('POST /api/auth/forgot-password error:', err);
    return res.status(500).json({ error: 'Could not process OTP request.' });
  }
});

router.post('/auth/verify-otp', async (req, res) => {
  const email = (req.body?.email ?? '').trim().toLowerCase();
  const otp = String(req.body?.otp ?? '').trim();

  if (!email || !/^\d{6}$/.test(otp)) {
    return res.status(400).json({ error: 'Please enter your email and the 6-digit OTP.' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user || !user.resetOtpHash || !user.resetOtpExpires) {
      return res.status(400).json({ error: 'Invalid or expired OTP.' });
    }

    if (user.resetOtpExpires.getTime() < Date.now()) {
      user.resetOtpHash = undefined;
      user.resetOtpExpires = undefined;
      user.resetOtpAttempts = 0;
      await user.save();
      return res.status(400).json({ error: 'This OTP has expired. Please request a new one.' });
    }

    if ((user.resetOtpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
      user.resetOtpHash = undefined;
      user.resetOtpExpires = undefined;
      user.resetOtpAttempts = 0;
      await user.save();
      return res.status(429).json({
        error: 'Too many invalid attempts. Please request a new OTP.',
      });
    }

    if (!otpMatches(otp, user.resetOtpHash)) {
      user.resetOtpAttempts = (user.resetOtpAttempts || 0) + 1;
      await user.save();
      return res.status(400).json({ error: 'Incorrect OTP. Please try again.' });
    }

    return res.json({ message: 'OTP verified.' });
  } catch (err) {
    console.error('POST /api/auth/verify-otp error:', err);
    return res.status(500).json({ error: 'Could not verify OTP.' });
  }
});

router.post('/auth/reset-password', async (req, res) => {
  const email = (req.body?.email ?? '').trim().toLowerCase();
  const otp = String(req.body?.otp ?? '').trim();
  const password = req.body?.password ?? '';
  const confirmPassword =
    req.body?.confirmPassword ?? req.body?.confirmpassword ?? '';

  if (!email || !/^\d{6}$/.test(otp) || !password || !confirmPassword) {
    return res.status(400).json({ error: 'Please fill in all required fields.' });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user || !user.resetOtpHash || !user.resetOtpExpires) {
      return res.status(400).json({ error: 'Invalid or expired OTP.' });
    }

    if (user.resetOtpExpires.getTime() < Date.now()) {
      user.resetOtpHash = undefined;
      user.resetOtpExpires = undefined;
      user.resetOtpAttempts = 0;
      await user.save();
      return res.status(400).json({ error: 'This OTP has expired. Please request a new one.' });
    }

    if ((user.resetOtpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
      user.resetOtpHash = undefined;
      user.resetOtpExpires = undefined;
      user.resetOtpAttempts = 0;
      await user.save();
      return res.status(429).json({
        error: 'Too many invalid attempts. Please request a new OTP.',
      });
    }

    if (!otpMatches(otp, user.resetOtpHash)) {
      user.resetOtpAttempts = (user.resetOtpAttempts || 0) + 1;
      await user.save();
      return res.status(400).json({ error: 'Incorrect OTP. Please try again.' });
    }

    user.password = await bcrypt.hash(password, 10);
    user.resetOtpHash = undefined;
    user.resetOtpExpires = undefined;
    user.resetOtpAttempts = 0;
    await user.save();

    return res.json({ message: 'Password updated successfully. You can now sign in.' });
  } catch (err) {
    console.error('POST /api/auth/reset-password error:', err);
    return res.status(500).json({ error: 'Could not reset password.' });
  }
});

// ---------- Public Posts ----------
router.get('/posts', async (req, res) => {
  try {
    const { category, q, author } = req.query;
    const query = { status: 'published' };

    if (category && category !== 'All') {
      query.category = category;
    }

    if (author && isValidId(author)) {
      query.author = author;
    }

    if (q && String(q).trim()) {
      const regex = new RegExp(escapeRegex(String(q).trim()), 'i');
      query.$or = [
        { title: regex },
        { subtitle: regex },
        { content: regex },
        { category: regex },
        { authorName: regex },
        { tags: regex },
      ];
    }

    const [rawPosts, categoryAgg] = await Promise.all([
      Post.find(query)
        .populate('author', 'fullname username bio topic website twitter avatar createdAt')
        .sort({ createdAt: -1 })
        .limit(100),
      Post.aggregate([
        { $match: { status: 'published' } },
        { $group: { _id: { $ifNull: ['$category', 'Other'] }, count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
      ]),
    ]);

    const totalPublished = categoryAgg.reduce((sum, item) => sum + item.count, 0);
    const categories = [
      { name: 'All', count: totalPublished },
      ...categoryAgg.map((item) => ({ name: item._id || 'Other', count: item.count })),
    ];

    return res.json({
      posts: rawPosts.map(formatPost),
      categories,
    });
  } catch (err) {
    console.error('GET /api/posts error:', err);
    return res.status(500).json({ error: 'Could not load stories.' });
  }
});

router.get('/posts/:id', optionalAuthApi, async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ error: 'Story not found.' });
    }

    let post = await Post.findById(req.params.id).populate(
      'author',
      'fullname username bio topic website twitter avatar createdAt'
    );

    if (!post) {
      return res.status(404).json({ error: 'Story not found.' });
    }

    const isAuthor =
      req.user && post.author && post.author._id.toString() === req.user.id;

    if (post.status === 'draft' && !isAuthor) {
      return res.status(404).json({ error: 'Story not found.' });
    }

    // Increment reads count for published stories (unless author explicitly skips via ?trackView=false)
    if (post.status === 'published' && req.query.trackView !== 'false') {
      post = await Post.findByIdAndUpdate(
        req.params.id,
        { $inc: { views: 1 } },
        { new: true }
      ).populate('author', 'fullname username bio topic website twitter avatar createdAt');
    }

    const relatedSameCat = await Post.find({
      _id: { $ne: post._id },
      status: 'published',
      category: post.category,
    })
      .populate('author', 'fullname username bio topic website twitter avatar createdAt')
      .sort({ createdAt: -1 })
      .limit(2);

    let relatedDocs = relatedSameCat;
    if (relatedDocs.length < 2) {
      const excludeIds = [post._id, ...relatedDocs.map((p) => p._id)];
      const fallback = await Post.find({
        _id: { $nin: excludeIds },
        status: 'published',
      })
        .populate('author', 'fullname username bio topic website twitter avatar createdAt')
        .sort({ createdAt: -1 })
        .limit(2 - relatedDocs.length);
      relatedDocs = [...relatedDocs, ...fallback];
    }

    return res.json({
      post: formatPost(post),
      related: relatedDocs.map(formatPost),
    });
  } catch (err) {
    console.error('GET /api/posts/:id error:', err);
    return res.status(500).json({ error: 'Could not load story.' });
  }
});

// ---------- Dashboard ----------
router.get('/dashboard', requireAuthApi, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      clearTokenCookie(res);
      return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    }

    const allPosts = await Post.find({ author: req.user.id })
      .populate('author', 'fullname username bio topic website twitter avatar createdAt')
      .sort({ updatedAt: -1, createdAt: -1 });

    const published = allPosts.filter((p) => p.status === 'published').length;
    const drafts = allPosts.length - published;
    const totalReads = allPosts.reduce((sum, p) => sum + Number(p.views || 0), 0);

    const filter = String(req.query.filter || 'all').toLowerCase();
    const q = String(req.query.q || '').trim().toLowerCase();

    const filtered = allPosts.filter((post) => {
      const matchesStatus =
        filter === 'all' ||
        (filter === 'published' && post.status === 'published') ||
        ((filter === 'draft' || filter === 'drafts') && post.status === 'draft');
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        (post.category || '').toLowerCase().includes(q) ||
        (post.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });

    return res.json({
      user: sanitizeUser(user),
      posts: filtered.map(formatPost),
      stats: {
        total: allPosts.length,
        published,
        drafts,
        totalReads,
      },
    });
  } catch (err) {
    console.error('GET /api/dashboard error:', err);
    return res.status(500).json({ error: 'Could not load dashboard.' });
  }
});

// ---------- Post Mutations ----------
router.post('/posts', requireAuthApi, upload.single('coverImage'), async (req, res) => {
  try {
    const title = (req.body.title ?? '').trim();
    const subtitle = (req.body.subtitle ?? '').trim();
    const content = (req.body.content ?? '').trim();
    const category = (req.body.category ?? 'Essay').trim() || 'Essay';
    const rawStatus = String(req.body.status || 'published').toLowerCase();
    const status = rawStatus === 'draft' ? 'draft' : 'published';
    const tags = parseTags(req.body.tags);

    if (!title || !content) {
      if (req.file) {
        removeUploadIfLocal('/uploads/' + req.file.filename);
      }
      return res.status(400).json({ error: 'Title and content are required.' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      if (req.file) {
        removeUploadIfLocal('/uploads/' + req.file.filename);
      }
      clearTokenCookie(res);
      return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    }

    const coverImage = req.file ? '/uploads/' + req.file.filename : '';

    const created = await Post.create({
      title,
      subtitle,
      content,
      category,
      tags,
      status,
      coverImage,
      author: user._id,
      authorName: user.fullname,
    });

    const populated = await Post.findById(created._id).populate(
      'author',
      'fullname username bio topic website twitter avatar createdAt'
    );

    return res.status(201).json({ post: formatPost(populated) });
  } catch (err) {
    console.error('POST /api/posts error:', err);
    return res.status(500).json({ error: 'Error creating story.' });
  }
});

router.put('/posts/:id', requireAuthApi, upload.single('coverImage'), async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      if (req.file) removeUploadIfLocal('/uploads/' + req.file.filename);
      return res.status(404).json({ error: 'Story not found.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      if (req.file) removeUploadIfLocal('/uploads/' + req.file.filename);
      return res.status(404).json({ error: 'Story not found.' });
    }

    if (post.author.toString() !== req.user.id) {
      if (req.file) removeUploadIfLocal('/uploads/' + req.file.filename);
      return res.status(403).json({ error: 'Not authorized to edit this story.' });
    }

    const title = req.body.title !== undefined ? String(req.body.title).trim() : post.title;
    const content = req.body.content !== undefined ? String(req.body.content).trim() : post.content;

    if (!title || !content) {
      if (req.file) removeUploadIfLocal('/uploads/' + req.file.filename);
      return res.status(400).json({ error: 'Title and content are required.' });
    }

    post.title = title;
    post.content = content;
    if (req.body.subtitle !== undefined) {
      post.subtitle = String(req.body.subtitle).trim();
    }
    if (req.body.category !== undefined) {
      post.category = String(req.body.category).trim() || 'Other';
    }
    if (req.body.tags !== undefined) {
      post.tags = parseTags(req.body.tags);
    }
    if (req.body.status !== undefined) {
      const nextStatus = String(req.body.status).toLowerCase();
      if (nextStatus === 'published' || nextStatus === 'draft') {
        post.status = nextStatus;
      }
    }

    if (req.file) {
      removeUploadIfLocal(post.coverImage);
      post.coverImage = '/uploads/' + req.file.filename;
    } else if (parseBoolean(req.body.removeCoverImage, false)) {
      removeUploadIfLocal(post.coverImage);
      post.coverImage = '';
    }

    await post.save();

    const populated = await Post.findById(post._id).populate(
      'author',
      'fullname username bio topic website twitter avatar createdAt'
    );

    return res.json({ post: formatPost(populated) });
  } catch (err) {
    console.error('PUT /api/posts/:id error:', err);
    return res.status(500).json({ error: 'Error updating story.' });
  }
});

router.patch('/posts/:id/status', requireAuthApi, async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ error: 'Story not found.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Story not found.' });
    }

    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to modify this story.' });
    }

    const requested = req.body?.status ? String(req.body.status).toLowerCase() : null;
    if (requested === 'published' || requested === 'draft') {
      post.status = requested;
    } else {
      post.status = post.status === 'published' ? 'draft' : 'published';
    }

    await post.save();

    const populated = await Post.findById(post._id).populate(
      'author',
      'fullname username bio topic website twitter avatar createdAt'
    );

    return res.json({ post: formatPost(populated) });
  } catch (err) {
    console.error('PATCH /api/posts/:id/status error:', err);
    return res.status(500).json({ error: 'Error updating story status.' });
  }
});

router.delete('/posts/:id', requireAuthApi, async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ error: 'Story not found.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Story not found.' });
    }

    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to delete this story.' });
    }

    removeUploadIfLocal(post.coverImage);
    await Post.findByIdAndDelete(req.params.id);

    return res.json({ message: 'Story deleted.', id: req.params.id });
  } catch (err) {
    console.error('DELETE /api/posts/:id error:', err);
    return res.status(500).json({ error: 'Error deleting story.' });
  }
});

// ---------- Public User Profile ----------
router.get('/users/:id', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const posts = await Post.find({ author: user._id, status: 'published' })
      .populate('author', 'fullname username bio topic website twitter avatar createdAt')
      .sort({ createdAt: -1 });

    return res.json({
      profile: sanitizePublicUser(user),
      posts: posts.map(formatPost),
    });
  } catch (err) {
    console.error('GET /api/users/:id error:', err);
    return res.status(500).json({ error: 'Could not load profile.' });
  }
});

// ---------- Profile / Account Settings ----------
router.put('/profile', requireAuthApi, upload.single('avatar'), async (req, res) => {
  try {
    const fullname = (req.body.fullname ?? '').trim();
    const username = (req.body.username ?? '').trim();
    const bio = (req.body.bio ?? '').trim();
    const topic = (req.body.topic ?? '').trim();
    const website = (req.body.website ?? '').trim();
    const twitter = (req.body.twitter ?? '').trim();

    if (!fullname) {
      if (req.file) removeUploadIfLocal('/uploads/' + req.file.filename);
      return res.status(400).json({ error: 'Full name cannot be empty.' });
    }

    if (bio.length > 200) {
      if (req.file) removeUploadIfLocal('/uploads/' + req.file.filename);
      return res.status(400).json({ error: 'Bio must be 200 characters or fewer.' });
    }

    const existing = await User.findById(req.user.id);
    if (!existing) {
      if (req.file) removeUploadIfLocal('/uploads/' + req.file.filename);
      clearTokenCookie(res);
      return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    }

    const updateData = { fullname, username, bio, topic, website, twitter };

    if (req.file) {
      removeUploadIfLocal(existing.avatar);
      updateData.avatar = '/uploads/' + req.file.filename;
    } else if (parseBoolean(req.body.removeAvatar, false)) {
      removeUploadIfLocal(existing.avatar);
      updateData.avatar = '';
    }

    const user = await User.findByIdAndUpdate(req.user.id, updateData, { new: true });

    if (existing.fullname !== fullname) {
      await Post.updateMany({ author: user._id }, { $set: { authorName: fullname } });
    }

    issueToken(res, user);
    return res.json({
      user: sanitizeUser(user),
      message: 'Profile updated successfully.',
    });
  } catch (err) {
    console.error('PUT /api/profile error:', err);
    return res.status(500).json({ error: 'Could not update profile.' });
  }
});

router.put('/profile/account', requireAuthApi, async (req, res) => {
  try {
    const email = (req.body.email ?? '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ error: 'Email cannot be empty.' });
    }

    const existing = await User.findOne({ email });
    if (existing && existing._id.toString() !== req.user.id) {
      return res.status(409).json({ error: 'That email is already in use.' });
    }

    const currentUser = await User.findById(req.user.id);
    if (!currentUser) {
      clearTokenCookie(res);
      return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        email,
        notif_comments: parseBoolean(req.body.notif_comments, currentUser.notif_comments),
        notif_follows: parseBoolean(req.body.notif_follows, currentUser.notif_follows),
        notif_digest: parseBoolean(req.body.notif_digest, currentUser.notif_digest),
      },
      { new: true }
    );

    issueToken(res, user);
    return res.json({
      user: sanitizeUser(user),
      message: 'Account settings saved.',
    });
  } catch (err) {
    console.error('PUT /api/profile/account error:', err);
    return res.status(500).json({ error: 'Could not save account settings.' });
  }
});

router.put('/profile/password', requireAuthApi, async (req, res) => {
  try {
    const currentPassword = req.body.currentPassword ?? '';
    const newPassword = req.body.newPassword ?? '';
    const confirmNewPassword = req.body.confirmNewPassword ?? '';

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      return res.status(400).json({ error: 'Please fill in all password fields.' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      clearTokenCookie(res);
      return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    }

    if (!user.password) {
      return res.status(400).json({
        error: 'This account uses Google Sign-In and does not have a password set.',
      });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters.' });
    }

    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({ error: 'New passwords do not match.' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    console.error('PUT /api/profile/password error:', err);
    return res.status(500).json({ error: 'Could not update password.' });
  }
});

router.delete('/profile', requireAuthApi, async (req, res) => {
  try {
    const confirmEmail = (req.body?.confirmEmail ?? '').trim().toLowerCase();
    const user = await User.findById(req.user.id);
    if (!user) {
      clearTokenCookie(res);
      return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    }

    if (!confirmEmail || confirmEmail !== user.email) {
      return res.status(400).json({ error: 'Email confirmation did not match.' });
    }

    const posts = await Post.find({ author: req.user.id });
    for (const post of posts) {
      removeUploadIfLocal(post.coverImage);
    }
    removeUploadIfLocal(user.avatar);

    await Post.deleteMany({ author: req.user.id });
    await User.findByIdAndDelete(req.user.id);

    clearTokenCookie(res);
    return res.json({ message: 'Account deleted.' });
  } catch (err) {
    console.error('DELETE /api/profile error:', err);
    return res.status(500).json({ error: 'Error deleting account.' });
  }
});

module.exports = router;
