const jwt = require('jsonwebtoken');
const { getJwtSecret, clearTokenCookie } = require('../utils/token');

function extractToken(req) {
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

// Requires a valid logged-in user, otherwise redirects to /login (EJS routes)
function isLoggedIn(req, res, next) {
  const token = extractToken(req);

  if (!token) return res.redirect('/login');

  try {
    req.user = jwt.verify(token, getJwtSecret());
    next();
  } catch {
    clearTokenCookie(res);
    res.redirect('/login');
  }
}

// Attaches req.user if a valid token exists, but doesn't block access (EJS routes)
function optionalAuth(req, res, next) {
  const token = extractToken(req);

  if (token) {
    try {
      req.user = jwt.verify(token, getJwtSecret());
    } catch {
      clearTokenCookie(res);
    }
  }

  next();
}

// Requires a valid logged-in user for JSON API routes
function requireAuthApi(req, res, next) {
  const token = extractToken(req);

  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  try {
    req.user = jwt.verify(token, getJwtSecret());
    next();
  } catch {
    clearTokenCookie(res);
    return res.status(401).json({ error: 'Invalid or expired session.' });
  }
}

// Attaches req.user if a valid token exists for JSON API routes
function optionalAuthApi(req, res, next) {
  const token = extractToken(req);

  if (token) {
    try {
      req.user = jwt.verify(token, getJwtSecret());
    } catch {
      clearTokenCookie(res);
    }
  }

  next();
}

module.exports = { isLoggedIn, optionalAuth, requireAuthApi, optionalAuthApi };