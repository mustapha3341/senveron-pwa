import { getUser, handleAuthCallback, logout, onAuthChange, type User } from '@netlify/identity';
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient();
const recoveryKey = 'senveron:password-reset';
let session = { user: null as User | null, recovery: false, message: '' };
let requests = new AbortController();
let notify = () => {};

export const getSession = () => session;

function setSession(user: User | null, recovery = false, message = '') {
  if (session.user?.id !== user?.id || session.recovery !== recovery) {
    requests.abort();
    requests = new AbortController();
    queryClient.clear();
  }
  session = { user, recovery, message };
  if (user && recovery) sessionStorage.setItem(recoveryKey, user.id);
  else sessionStorage.removeItem(recoveryKey);
  notify();
}

export function completeLogin(user: User) {
  setSession(user);
}

export function watchSession(onChange: () => void) {
  notify = onChange;
  onAuthChange((event, user) => {
    const recovery = event === 'recovery' ||
      (session.recovery && event !== 'login' && user?.id === session.user?.id);
    setSession(user, recovery);
  });
}

export async function initializeSession() {
  try {
    const callback = await handleAuthCallback();
    const user = callback ? callback.user : await getUser();
    const recovery = !!user && (callback?.type === 'recovery' ||
      (!callback && sessionStorage.getItem(recoveryKey) === user.id));
    setSession(user, recovery, callback && !user ? 'Sign in or request a new account link.' : '');
    if (callback) return recovery ? '/reset-password' : user ? '/home' : '/login';
  } catch {
    setSession(null, false, 'This account link or session could not be opened. Please sign in.');
    return '/login';
  }
}

export async function accountSignal(userId: string) {
  const signal = requests.signal;
  const user = await getUser();
  signal.throwIfAborted();
  if (!user || user.id !== userId || session.recovery) {
    if (!user && session.user?.id === userId) {
      setSession(null, false, 'Your session expired. Please sign in again.');
    }
    throw new Error('Sign in to continue.');
  }
  return signal;
}

export async function endSession() {
  await logout();
  setSession(null);
}
