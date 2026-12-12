export function motionAllowed() {
  return window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches ?? false;
}
