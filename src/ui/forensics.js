import { createSequencer } from '../lib/motion.js';

const FIRST_BEAT = 420;
const BEAT = 320;
const SETTLE = 340;

/* Opening spectacle: a scanline crosses the suspect photo while a mono
 * readout types itself out one line at a time. The markup ships every line
 * visible, so with JavaScript off this is simply a printed readout. */
export function bindForensics({ root, store, reducedMotion, haptics }) {
  const frame = root.querySelector('[data-scan-frame]');
  const steps = [...root.querySelectorAll('[data-scan-step]')];
  const verdict = root.querySelector('[data-scan-verdict]');
  const sequencer = createSequencer({ reducedMotion });
  let disposed = false;
  let started = false;

  const settle = () => {
    steps.forEach((step) => { step.dataset.revealed = 'true'; });
    verdict.dataset.revealed = 'true';
    frame.dataset.scan = 'done';
  };

  const arm = () => {
    steps.forEach((step) => { delete step.dataset.revealed; });
    delete verdict.dataset.revealed;
    frame.dataset.scan = 'idle';
  };

  const play = () => {
    if (disposed || started) return;
    started = true;
    frame.dataset.scan = 'scanning';

    const beats = steps.map((step, index) => ({
      after: index === 0 ? FIRST_BEAT : BEAT,
      run: () => {
        step.dataset.revealed = 'true';
        haptics?.tap();
      },
    }));

    sequencer.play(
      [...beats, { after: SETTLE, run: () => { settle(); haptics?.thud(); } }],
      () => {
        if (!disposed) store.dispatch({ type: 'COMPLETE_SCAN' });
      },
    );
  };

  const sync = (state) => {
    if (disposed) return;
    if (state.scanComplete) {
      started = true;
      sequencer.cancel();
      settle();
      return;
    }
    if (state.caseOpened) play();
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

  return { dispose, sync };
}
