const jwt = require('jsonwebtoken');

function getJwtSecret() {
  return process.env.JWT_SECRET || 'your_super_secret_key';
}

function getCookieOptions() {
  const secure = process.env.COOKIE_SECURE === 'true';
  return {
    httpOnly: true,
    sameSite: secure ? 'none' : 'lax',
    secure,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

function issueToken(res, user) {
  const token = jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      fullname: user.fullname
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );

  res.cookie('token', token, getCookieOptions());
  return token;
}

function clearTokenCookie(res) {
  const { maxAge: _maxAge, ...options } = getCookieOptions();
  res.clearCookie('token', options);
}

module.exports = { issueToken, clearTokenCookie, getJwtSecret };