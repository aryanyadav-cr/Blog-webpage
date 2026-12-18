const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_key';

// Requires a valid logged-in user, otherwise redirects to /login
function isLoggedIn(req, res, next) {
  const token = req.cookies.token;

  if (!token) return res.redirect('/login');

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.clearCookie('token');
    res.redirect('/login');
  }
}

// Attaches req.user if a valid token exists, but doesn't block access
// Used for pages like home, show post, user profile — public but personalized if logged in
function optionalAuth(req, res, next) {
  const token = req.cookies.token;

  if (token) {
    try {
      req.user = jwt.verify(token, JWT_SECRET);
    } catch {
      res.clearCookie('token');
    }
  }

  next();
}

module.exports = { isLoggedIn, optionalAuth };