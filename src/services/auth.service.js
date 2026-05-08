import { MOCK_USERS, delay } from '@/lib/mockData';

const TOKEN_KEY  = 'cbs_token';
const USER_KEY   = 'cbs_user';

const generateMockToken = (userId) => `mock_jwt_${userId}_${Date.now()}`;

const saveSession = (token, user) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};


/**
 * Login with email and password.
 * @returns {{ token: string, user: object }}
 */
export async function login({ email, password }) {
  await delay(800); // simulate network latency

  const user = MOCK_USERS.find(
    (u) => u.email === email && u.password === password
  );

  if (!user) {
    const err = new Error('Invalid email or password.');
    err.status = 401;
    throw err;
  }

  const { password: _pw, ...safeUser } = user;
  const token = generateMockToken(safeUser.id);

  saveSession(token, safeUser);

  return { token, user: safeUser };
}


export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

/**
 * Get the current session from localStorage (no network call).
 * @returns {{ token: string, user: object } | null}
 */
export function getSession() {
  if (typeof window === 'undefined') return null;
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const raw   = localStorage.getItem(USER_KEY);
    if (!token || !raw) return null;
    return { token, user: JSON.parse(raw) };
  } catch {
    return null;
  }
}


export async function verifyToken() {
  await delay(300);
  const session = getSession();
  if (!session) throw new Error('No active session.');
  return session.user;
}
