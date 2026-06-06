import jwt from 'jsonwebtoken';
import { parse, serialize } from 'cookie';

const COOKIE_NAME = 'sbj_otp_session';

export function json(statusCode, body, extraHeaders = {}) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      ...extraHeaders
    },
    body: JSON.stringify(body)
  };
}

export function createSession(email) {
  const secret = process.env.JWT_SECRET || 'dev_secret_change_me';
  return jwt.sign({ email }, secret, { expiresIn: '8h' });
}

export function cookieHeader(token) {
  return serialize(COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8
  });
}

export function clearCookieHeader() {
  return serialize(COOKIE_NAME, '', {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0
  });
}

export function getUser(event) {
  try {
    const cookies = parse(event.headers.cookie || '');
    const token = cookies[COOKIE_NAME];
    if (!token) return null;
    const secret = process.env.JWT_SECRET || 'dev_secret_change_me';
    return jwt.verify(token, secret);
  } catch {
    return null;
  }
}
