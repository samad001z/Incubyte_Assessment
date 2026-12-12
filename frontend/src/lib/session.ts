import { useSyncExternalStore } from 'react';

const ENDED = 'session-ended';

export function endSession() {
  localStorage.removeItem('token');
  window.dispatchEvent(new Event(ENDED));
}

function subscribe(onChange: () => void) {
  window.addEventListener(ENDED, onChange);
  return () => window.removeEventListener(ENDED, onChange);
}

/** The stored login token. Components re-render when the session ends. */
export function useToken() {
  return useSyncExternalStore(subscribe, () => localStorage.getItem('token'));
}
