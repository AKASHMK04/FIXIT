const jwt = require('jsonwebtoken');

const COOKIE_NAME = 'fixit_token';

const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER);
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  };
};

const generateTokenAndSetCookie = (res, userId, role) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }

  const token = jwt.sign({ id: userId, role }, secret, {
    expiresIn: '7d',
  });

  res.cookie(COOKIE_NAME, token, {
    ...getCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return token;
};

const clearAuthCookie = (res) => {
  res.cookie(COOKIE_NAME, '', {
    ...getCookieOptions(),
    expires: new Date(0),
  });
};

module.exports = {
  COOKIE_NAME,
  generateTokenAndSetCookie,
  clearAuthCookie,
};
