import { JAIL } from '../content/case-copy.js';
import { MAX_JAIL_ATTEMPTS } from '../state/case-state.js';

const OFFSETS = Object.freeze([{ x: 16, y: -8 }, { x: -12, y: 10 }]);

function isReducedMotion(reducedMotion) {
  return reducedMotion?.matches === true;
}

export function bindJailAppeal({ root, store, reducedMotion, haptics }) {
  const primary = root.querySelector('[data-jail-primary]');
  const innocence = root.querySelector('[data-innocence]');
  const status = root.querySelector('[data-jail-status]');
  const disposers = [];
  let disposed = false;
  let revocationTimer;
  let suppressPointerClick = false;

  const renderRestoredState = () => {
    const { jailAttempt } = store.getState();
    primary.textContent = JAIL.labels[jailAttempt] ?? JAIL.finalLabel;
    primary.disabled = jailAttempt >= MAX_JAIL_ATTEMPTS;

    if (jailAttempt > 0 && jailAttempt < MAX_JAIL_ATTEMPTS) status.textContent = JAIL.messages[jailAttempt - 1];
    if (jailAttempt >= MAX_JAIL_ATTEMPTS) status.textContent = JAIL.revocation;
  };

  const onPrimary = () => {
    if (disposed || store.getState().jailAttempt >= MAX_JAIL_ATTEMPTS) return;

    store.dispatch({ type: 'ADVANCE_JAIL' });
    const { jailAttempt } = store.getState();
    status.textContent = JAIL.messages[jailAttempt - 1];
    primary.textContent = JAIL.labels[jailAttempt] ?? JAIL.finalLabel;
    haptics?.reject();

    if (jailAttempt === MAX_JAIL_ATTEMPTS) {
      primary.disabled = true;
      revocationTimer = globalThis.setTimeout(() => {
        if (!disposed) {
          status.textContent = JAIL.revocation;
          haptics?.thud();
        }
        revocationTimer = undefined;
      }, isReducedMotion(reducedMotion) ? 0 : 600);
    }
  };

  const onPointerDown = (event) => {
    if (disposed) return;

    const { innocenceDodges } = store.getState();
    if (isReducedMotion(reducedMotion) || innocenceDodges >= OFFSETS.length) {
      suppressPointerClick = false;
      return;
    }

    event.preventDefault();
    const offset = OFFSETS[innocenceDodges];
    innocence.style.setProperty('--dodge-x', `${offset.x}px`);
    innocence.style.setProperty('--dodge-y', `${offset.y}px`);
    store.dispatch({ type: 'DODGE_INNOCENCE' });
    suppressPointerClick = true;
  };

  const onInnocence = (event) => {
    if (disposed) return;

    if (suppressPointerClick && event?.detail > 0) {
      suppressPointerClick = false;
      event.preventDefault?.();
      event.stopPropagation?.();
      return;
    }

    suppressPointerClick = false;
    status.textContent = JAIL.innocenceCaught;
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;

    if (revocationTimer !== undefined) {
      globalThis.clearTimeout(revocationTimer);
      revocationTimer = undefined;
    }

    while (disposers.length) {
      try {
        disposers.pop()();
      } catch {
        // Continue removing every handler during teardown.
      }
    }
  };

  try {
    disposers.push(() => primary.removeEventListener('click', onPrimary));
    primary.addEventListener('click', onPrimary);
    disposers.push(() => innocence.removeEventListener('pointerdown', onPointerDown));
    innocence.addEventListener('pointerdown', onPointerDown);
    disposers.push(() => innocence.removeEventListener('click', onInnocence));
    innocence.addEventListener('click', onInnocence);
    renderRestoredState();
  } catch (error) {
    dispose();
    throw error;
  }

  return dispose;
}
