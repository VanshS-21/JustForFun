export function getReducedMotion(view = globalThis) {
  try {
    return view.matchMedia?.('(prefers-reduced-motion: reduce)') ?? { matches: true };
  } catch {
    /* No matchMedia means no way to ask, so assume the calm path. */
    return { matches: true };
  }
}

export const isReducedMotion = (reducedMotion) => reducedMotion?.matches === true;

/* Plays timed narrative beats (the forensics readout, the deliberation
 * theatre, the staged ending). Under reduced motion every beat fires at once
 * so the calm version still shows the complete content, never a truncated one.
 * Cancelling always leaves the caller free to run its own final state. */
export function createSequencer({ reducedMotion, timers = globalThis } = {}) {
  const pending = new Set();
  let cancelled = false;

  const cancel = () => {
    cancelled = true;
    pending.forEach((id) => timers.clearTimeout(id));
    pending.clear();
  };

  const play = (steps, onDone) => {
    if (cancelled) return;

    if (isReducedMotion(reducedMotion)) {
      steps.forEach((step) => step.run());
      onDone?.();
      return;
    }

    let elapsed = 0;
    steps.forEach((step) => {
      elapsed += step.after ?? 0;
      const id = timers.setTimeout(() => {
        pending.delete(id);
        if (!cancelled) step.run();
      }, elapsed);
      pending.add(id);
    });

    const doneId = timers.setTimeout(() => {
      pending.delete(doneId);
      if (!cancelled) onDone?.();
    }, elapsed);
    pending.add(doneId);
  };

  return { play, cancel, get cancelled() { return cancelled; } };
}
