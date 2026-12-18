const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_key';

function issueToken(res, user) {
  const token = jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      fullname: user.fullname
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.cookie('token', token, {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

module.exports = { issueToken };