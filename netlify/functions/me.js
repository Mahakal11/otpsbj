import { json, getUser } from './_auth.js';

export async function handler(event) {
  const user = getUser(event);
  return json(200, { user: user ? { email: user.email } : null });
}
