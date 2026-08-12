import { createSequencer } from '../lib/motion.js';

const OPENING_BEAT = 500;
const LINE_BEAT = 1000;
const LONG_BEAT = 1900;
const LONG_LINE_CHARS = 90;

/* The whole gift lands here, so the lines arrive one at a time at reading
 * pace instead of dropping in as one block she can skim past. Reduced motion
 * shows the full message at once — calm, never truncated. */
export function bindEnding({ root, store, reducedMotion, timers = globalThis }) {
  const steps = [...root.querySelectorAll('[data-ending-step]')];
  const sequencer = createSequencer({ reducedMotion, timers });
  let disposed = false;
  let started = false;

  const arm = () => steps.forEach((step) => { delete step.dataset.revealed; });
  const settle = () => steps.forEach((step) => { step.dataset.revealed = 'true'; });

  const play = () => {
    if (disposed || started) return;
    started = true;

    sequencer.play(steps.map((step, index) => ({
      after: index === 0
        ? OPENING_BEAT
        : (steps[index - 1].textContent.length > LONG_LINE_CHARS ? LONG_BEAT : LINE_BEAT),
      run: () => { step.dataset.revealed = 'true'; },
    })));
  };

  const sync = (state) => {
    if (disposed) return;
    if (state.verdictDelivered) play();
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    sequencer.cancel();
  };

  try {
    arm();
    sync(store.getState());
  } catch (error) {
    dispose();
    throw error;
  }

  return { dispose, sync, settle };
}
