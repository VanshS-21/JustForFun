import { createCaseStore } from './state/storage.js';
import { bindInterrogation } from './ui/interrogation.js';
import { createProgression } from './ui/progression.js';

export function bootstrap(root = document.querySelector('#case-file')) {
  const store = createCaseStore({ storage: window.sessionStorage });
  const progression = createProgression({ root });
  const disposeQuestions = bindInterrogation({ root, store });
  const unsubscribe = store.subscribe((state) => progression.render(state));
  const openCase = root.querySelector('[data-open-case]');
  const onOpenCase = () => store.dispatch({ type: 'OPEN_CASE' });

  openCase.addEventListener('click', onOpenCase);
  progression.enable(store.getState());

  return {
    store,
    dispose() {
      disposeQuestions();
      unsubscribe();
      openCase.removeEventListener('click', onOpenCase);
      progression.disable();
    },
  };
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
