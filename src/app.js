import { createCaseStore } from './state/storage.js';
import { bindInterrogation } from './ui/interrogation.js';
import { bindJailAppeal } from './ui/jail-appeal.js';
import { createProgression } from './ui/progression.js';

function getSessionStorage() {
  try {
    return window.sessionStorage;
  } catch {
    return undefined;
  }
}

function getReducedMotion() {
  try {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? { matches: true };
  } catch {
    return { matches: true };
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
    const store = createCaseStore({ storage: getSessionStorage() });
    const progression = createProgression({ root });
    cleanup.add(() => progression.disable());

    const disposeJailAppeal = bindJailAppeal({ root, store, reducedMotion: getReducedMotion() });
    cleanup.add(disposeJailAppeal);

    const disposeQuestions = bindInterrogation({ root, store });
    cleanup.add(disposeQuestions);

    const unsubscribe = store.subscribe((state) => progression.render(state));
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
