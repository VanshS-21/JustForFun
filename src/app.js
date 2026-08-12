import { createHaptics } from './lib/haptics.js';
import { getReducedMotion } from './lib/motion.js';
import { createCaseStore } from './state/storage.js';
import { bindCertificate } from './ui/certificate.js';
import { bindEnding } from './ui/ending.js';
import { bindForensics } from './ui/forensics.js';
import { bindInterrogation } from './ui/interrogation.js';
import { bindJailAppeal } from './ui/jail-appeal.js';
import { createProgression } from './ui/progression.js';
import { bindProtest } from './ui/protest.js';
import { bindRedactions } from './ui/redactions.js';
import { bindVerdict } from './ui/verdict.js';

function getSessionStorage() {
  try {
    return window.sessionStorage;
  } catch {
    return undefined;
  }
}

function createCleanupStack() {
  const disposers = [];
  let disposed = false;

  return {
    add(dispose) {
      disposers.push(dispose);
    },
    dispose() {
      if (disposed) return;
      disposed = true;

      let cleanupError;
      while (disposers.length) {
        try {
          disposers.pop()();
        } catch (error) {
          cleanupError ??= error;
        }
      }

      if (cleanupError) throw cleanupError;
    },
  };
}

export function bootstrap(root = document.querySelector('#case-file')) {
  const cleanup = createCleanupStack();

  try {
    const reducedMotion = getReducedMotion();
    const haptics = createHaptics({ reducedMotion });
    const store = createCaseStore({ storage: getSessionStorage() });

    const progression = createProgression({ root });
    cleanup.add(() => progression.disable());

    cleanup.add(bindRedactions({ root, store, reducedMotion, haptics }));
    cleanup.add(bindJailAppeal({ root, store, reducedMotion, haptics }));
    cleanup.add(bindProtest({ root, store, haptics }));
    cleanup.add(bindInterrogation({ root, store }));

    const forensics = bindForensics({ root, store, reducedMotion, haptics });
    cleanup.add(forensics.dispose);
    const verdict = bindVerdict({ root, store, reducedMotion, haptics });
    cleanup.add(verdict.dispose);
    const certificate = bindCertificate({ root, store });
    cleanup.add(certificate.dispose);
    const ending = bindEnding({ root, store, reducedMotion });
    cleanup.add(ending.dispose);

    /* Progression runs first so a newly revealed section is already in the
     * document before the module that animates it reads the same state. */
    const unsubscribe = store.subscribe((state) => {
      progression.render(state);
      forensics.sync(state);
      verdict.sync(state);
      certificate.sync(state);
      ending.sync(state);
    });
    cleanup.add(unsubscribe);

    const openCase = root.querySelector('[data-open-case]');
    const onOpenCase = () => store.dispatch({ type: 'OPEN_CASE' });
    cleanup.add(() => openCase.removeEventListener('click', onOpenCase));
    openCase.addEventListener('click', onOpenCase);

    progression.enable(store.getState());

    return { store, dispose: () => cleanup.dispose() };
  } catch (error) {
    try {
      cleanup.dispose();
    } catch {
      // Preserve the setup failure for the fail-open caller.
    }
    throw error;
  }
}

if (typeof document !== 'undefined') {
  try {
    bootstrap();
  } catch (error) {
    console.error('Interactive case file disabled:', error);
    const root = document.querySelector('#case-file');
    root?.removeAttribute('data-enhanced');
    document.querySelectorAll('#case-file [hidden]').forEach((node) => {
      node.hidden = false;
    });
  }
}
