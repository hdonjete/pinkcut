// Authentication for PinkCut AI.
//
// With VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY set, real accounts are handled by
// Supabase: email + password, confirmation and password-reset emails, Google/GitHub login.
//
// Without them the app runs in DEMO MODE: accounts are stored only in this browser
// (passwords are checked against a salted PBKDF2 hash). Nothing is sent anywhere,
// so there are no emails and no social login. The UI says so.

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export const supabase = isSupabaseConfigured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const SESSION_KEY = 'pinkcut_user';
const ACCOUNTS_KEY = 'pinkcut_demo_accounts';

const toAppUser = (sbUser) =>
  sbUser && {
    id: sbUser.id,
    name: sbUser.user_metadata?.full_name || sbUser.user_metadata?.name || sbUser.email?.split('@')[0] || 'User',
    email: sbUser.email,
    avatar: sbUser.user_metadata?.avatar_url || '',
    provider: sbUser.app_metadata?.provider || 'email',
  };

const friendlyError = (error) => {
  const msg = error?.message || 'Something went wrong. Please try again.';
  if (/invalid login credentials/i.test(msg)) return 'Incorrect email or password.';
  if (/email not confirmed/i.test(msg)) return 'Please confirm your email address first. Check your inbox for the link.';
  if (/already registered/i.test(msg)) return 'An account with this email already exists. Try logging in.';
  return msg;
};

// ---------- Demo-mode helpers (browser-only accounts) ----------

const readAccounts = () => {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || {};
  } catch {
    return {};
  }
};

const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

const hashPassword = async (password, saltHex) => {
  const salt = new Uint8Array(saltHex.match(/.{2}/g).map((h) => parseInt(h, 16)));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
  return toHex(bits);
};

const readDemoSession = () => {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
};

const demoListeners = new Set();
const setDemoSession = (user) => {
  if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  else localStorage.removeItem(SESSION_KEY);
  demoListeners.forEach((cb) => cb(user));
};

// ---------- Public API ----------

/** The user known synchronously at startup (demo mode only; Supabase reports via onAuthChange). */
export const getInitialUser = () => (isSupabaseConfigured ? null : readDemoSession());

/** Subscribe to login/logout. Returns an unsubscribe function. */
export const onAuthChange = (callback) => {
  if (isSupabaseConfigured) {
    const { data } = supabase.auth.onAuthStateChange((event, session) => callback(toAppUser(session?.user) || null, event));
    return () => data.subscription.unsubscribe();
  }
  demoListeners.add(callback);
  return () => demoListeners.delete(callback);
};

/** Returns { user } when logged in straight away, or { needsConfirmation: true } when an email must be confirmed. */
export const signUp = async ({ name, email, password, subscribe = false }) => {
  email = email.trim().toLowerCase();
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name, marketing_opt_in: subscribe },
        emailRedirectTo: `${window.location.origin}/editor`,
      },
    });
    if (error) throw new Error(friendlyError(error));
    // Supabase returns a user with no identities when the email is already registered
    if (data.user && data.user.identities?.length === 0) {
      throw new Error('An account with this email already exists. Try logging in.');
    }
    return data.session ? { user: toAppUser(data.user) } : { needsConfirmation: true };
  }

  const accounts = readAccounts();
  if (accounts[email]) throw new Error('An account with this email already exists. Try logging in.');
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
  const user = { id: crypto.randomUUID(), name, email, avatar: '', provider: 'email' };
  accounts[email] = { ...user, salt, hash: await hashPassword(password, salt), subscribe };
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  setDemoSession(user);
  return { user };
};

export const signIn = async ({ email, password }) => {
  email = email.trim().toLowerCase();
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(friendlyError(error));
    return toAppUser(data.user);
  }

  const account = readAccounts()[email];
  if (!account || (await hashPassword(password, account.salt)) !== account.hash) {
    throw new Error('Incorrect email or password.');
  }
  const user = { id: account.id, name: account.name, email: account.email, avatar: '', provider: 'email' };
  setDemoSession(user);
  return user;
};

/** Google / GitHub login (Supabase only). Redirects the browser away. */
export const signInWithProvider = async (provider) => {
  if (!isSupabaseConfigured) throw new Error('Social login needs Supabase to be configured.');
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: `${window.location.origin}/editor` },
  });
  if (error) throw new Error(friendlyError(error));
};

/** Sends a password reset email (Supabase only). */
export const requestPasswordReset = async (email) => {
  if (!isSupabaseConfigured) {
    throw new Error('Password reset emails are not available in demo mode. Create a new account instead.');
  }
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) throw new Error(friendlyError(error));
};

/** Sets a new password for the user who opened a reset link (Supabase only). */
export const updatePassword = async (password) => {
  if (!isSupabaseConfigured) throw new Error('Password reset is not available in demo mode.');
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw new Error(friendlyError(error));
};

export const signOut = async () => {
  if (isSupabaseConfigured) {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(friendlyError(error));
    return;
  }
  setDemoSession(null);
};
