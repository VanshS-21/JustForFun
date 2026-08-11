import { JAIL_MESSAGES } from '../content/case-copy.js';

const OFFSETS = Object.freeze([{ x: 16, y: -8 }, { x: -12, y: 10 }]);
const LABELS = Object.freeze(['Apply for release', 'File appeal', 'Request final review']);
const FINAL_LABEL = 'Final review complete';
const REVOCATION = 'Release revoked: ice cream discovered in possession.';

function isReducedMotion(reducedMotion) {
  return reducedMotion?.matches === true;
}

export function bindJailAppeal({ root, store, reducedMotion }) {
  const primary = root.querySelector('[data-jail-primary]');
  const innocence = root.querySelector('[data-innocence]');
  const status = root.querySelector('[data-jail-status]');
  const disposers = [];
  let disposed = false;
  let revocationTimer;
  let suppressPointerClick = false;

  const renderRestoredState = () => {
    const { jailAttempt } = store.getState();
    primary.textContent = LABELS[jailAttempt] ?? FINAL_LABEL;
    primary.disabled = jailAttempt >= 3;

    if (jailAttempt > 0 && jailAttempt < 3) status.textContent = JAIL_MESSAGES[jailAttempt - 1];
    if (jailAttempt >= 3) status.textContent = REVOCATION;
  };

  const onPrimary = () => {
    if (disposed || store.getState().jailAttempt >= 3) return;

    store.dispatch({ type: 'ADVANCE_JAIL' });
    const { jailAttempt } = store.getState();
    status.textContent = JAIL_MESSAGES[jailAttempt - 1];
    primary.textContent = LABELS[jailAttempt] ?? FINAL_LABEL;

    if (jailAttempt === 3) {
      primary.disabled = true;
      revocationTimer = globalThis.setTimeout(() => {
        if (!disposed) status.textContent = REVOCATION;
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
    status.textContent = 'Nice try. Denial has been added to the evidence.';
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
