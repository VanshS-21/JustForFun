/* Vibration is Android-only in practice — iOS Safari has never shipped
 * navigator.vibrate. Every caller therefore treats a buzz as a bonus on top of
 * a visual beat that carries the moment on its own. */

export function createHaptics({ navigator: nav = globalThis.navigator, reducedMotion } = {}) {
  const supported = typeof nav?.vibrate === 'function';

  const buzz = (pattern) => {
    if (!supported || reducedMotion?.matches === true) return false;
    try {
      return nav.vibrate(pattern) === true;
    } catch {
      return false;
    }
  };

  return {
    supported,
    tap: () => buzz(12),
    thud: () => buzz([40, 60, 120]),
    reject: () => buzz([25, 40, 25]),
    stop: () => {
      if (!supported) return;
      try {
        nav.vibrate(0);
      } catch {
        // Nothing to cancel.
      }
    },
  };
}
