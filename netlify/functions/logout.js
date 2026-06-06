import { json, clearCookieHeader } from './_auth.js';

export async function handler() {
  return json(200, { ok: true }, { 'Set-Cookie': clearCookieHeader() });
}
