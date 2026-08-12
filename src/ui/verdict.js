import { createSequencer, isReducedMotion } from '../lib/motion.js';
import { isVerdictUnlocked } from '../state/case-state.js';

const DELIBERATION_BEAT = 520;
const FINAL_BEAT = 700;
const QUAKE_MS = 420;

/* Two beats: the fake "calculating" theatre, then the stamp landing. The stamp
 * carries a haptic buzz where the platform has one (Android only in practice),
 * so the visual slam has to work on its own. */
export function bindVerdict({ root, store, reducedMotion, haptics, timers = globalThis }) {
  const panel = root.querySelector('[data-deliberation]');
  const lines = [...root.querySelectorAll('[data-deliberation-step]')];
  const stamp = root.querySelector('[data-verdict-stamp]');
  const sequencer = createSequencer({ reducedMotion, timers });
  let disposed = false;
  let deliberating = false;
  let slammed = false;
  let quakeTimer;

  const armLines = () => lines.forEach((line) => { delete line.dataset.revealed; });
  const showLines = () => lines.forEach((line) => { line.dataset.revealed = 'true'; });

  const quake = () => {
    if (isReducedMotion(reducedMotion)) return;
    root.dataset.quake = 'true';
    quakeTimer = timers.setTimeout(() => {
      quakeTimer = undefined;
      delete root.dataset.quake;
    }, QUAKE_MS);
  };

  const slam = () => {
    if (slammed) return;
    slammed = true;
    stamp.dataset.slam = 'true';
    haptics?.thud();
    quake();
  };

  const deliberate = () => {
    if (disposed || deliberating) return;
    deliberating = true;
    armLines();

    const beats = lines.map((line, index) => ({
      after: index === 0 ? 260 : DELIBERATION_BEAT,
      run: () => {
        line.dataset.revealed = 'true';
        haptics?.tap();
      },
    }));

    sequencer.play([...beats, { after: FINAL_BEAT, run: () => {} }], () => {
      if (!disposed) store.dispatch({ type: 'DELIVER_VERDICT' });
    });
  };

  const sync = (state) => {
    if (disposed) return;

    if (state.verdictDelivered) {
      sequencer.cancel();
      showLines();
      slam();
      return;
    }

    if (isVerdictUnlocked(state)) deliberate();
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    sequencer.cancel();
    if (quakeTimer !== undefined) {
      timers.clearTimeout(quakeTimer);
      quakeTimer = undefined;
    }
    delete root.dataset.quake;
  };

  try {
    if (panel) armLines();
    sync(store.getState());
  } catch (error) {
    dispose();
    throw error;
  }

  return { dispose, sync };
}
