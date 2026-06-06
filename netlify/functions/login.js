import { json, createSession, cookieHeader } from './_auth.js';

export async function handler(event) {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  try {
    const { email, password } = JSON.parse(event.body || '{}');
    const portalUser = process.env.PORTAL_USER || 'sbjotp@gmail.com';
    const portalPassword = process.env.PORTAL_PASSWORD || 'sbjotp@gmail.com';

    if (email !== portalUser || password !== portalPassword) {
      return json(401, { error: 'Invalid email or password' });
    }

    const token = createSession(email);
    return json(200, { user: { email } }, { 'Set-Cookie': cookieHeader(token) });
  } catch {
    return json(400, { error: 'Invalid request' });
  }
}
