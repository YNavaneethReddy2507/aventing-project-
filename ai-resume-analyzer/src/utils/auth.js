import initialUsers from '../data/users.json';

const USERS_STORAGE_KEY = 'resume_ai_users_db';
const SESSION_STORAGE_KEY = 'resume_ai_session_user';

/**
 * Retrieves the stored list of users (combining demo users and local registrations).
 */
function getUsersDatabase() {
  const stored = localStorage.getItem(USERS_STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(initialUsers));
    return initialUsers;
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    console.error('Failed to parse users from localStorage', e);
    return initialUsers;
  }
}

/**
 * Checks if a user session is active.
 * @returns {boolean}
 */
export function isAuthenticated() {
  return !!getCurrentUser();
}

/**
 * Retrieves current logged-in user.
 * @returns {{ id: string|number, name: string, email: string } | null}
 */
export function getCurrentUser() {
  const sessionData = localStorage.getItem(SESSION_STORAGE_KEY);
  if (!sessionData) return null;
  try {
    return JSON.parse(sessionData);
  } catch (e) {
    return null;
  }
}

/**
 * Log in a user with email and password.
 * @param {string} email 
 * @param {string} password 
 * @returns {{ success: boolean, user?: object, error?: string }}
 */
export function loginUser(email, password) {
  const users = getUsersDatabase();
  const cleanEmail = email.trim().toLowerCase();
  const user = users.find(
    (u) => u.email.toLowerCase() === cleanEmail && u.password === password
  );

  if (!user) {
    return {
      success: false,
      error: 'Invalid email address or password. Please try again.'
    };
  }

  const sessionUser = {
    id: user.id,
    name: user.name,
    email: user.email
  };

  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser));
  return { success: true, user: sessionUser };
}

/**
 * Registers a new user.
 * @param {{ name: string, email: string, password: string }} userData 
 * @returns {{ success: boolean, error?: string }}
 */
export function registerUser({ name, email, password }) {
  const users = getUsersDatabase();
  const cleanEmail = email.trim().toLowerCase();

  // Check for duplicate email
  const existingUser = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (existingUser) {
    return {
      success: false,
      error: 'An account with this email address already exists.'
    };
  }

  const newUser = {
    id: Date.now(),
    name: name.trim(),
    email: cleanEmail,
    password: password
  };

  users.push(newUser);
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

  return { success: true };
}

/**
 * Log out current user and clear local session.
 */
export function logoutUser() {
  localStorage.removeItem(SESSION_STORAGE_KEY);
}
