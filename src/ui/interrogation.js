import { QUESTIONS } from '../content/case-copy.js';

const EVENTS = Object.freeze({
  iceCream: 'ANSWER_ICE_CREAM',
  spelling: 'ANSWER_SPELLING',
  reels: 'ANSWER_REEL',
  wrong: 'ANSWER_WRONG',
  bandariya: 'ANSWER_BANDARIYA',
});

export function bindInterrogation({ root, store }) {
  const disposers = [];
  let disposed = false;

  const dispose = () => {
    if (disposed) return;
    disposed = true;

    while (disposers.length) {
      try {
        disposers.pop()();
      } catch {
        // Continue removing all handlers during teardown.
      }
    }
  };

  try {
    root.querySelectorAll('[data-question]').forEach((fieldset) => {
      const id = fieldset.dataset.question;
      const response = root.querySelector(`[data-response="${id}"]`);
      const onChange = (event) => {
        if (!event.target.matches('input[type="radio"]')) return;

        response.textContent = QUESTIONS[id].responses[event.target.value];
        response.hidden = false;
        store.dispatch({ type: EVENTS[id], option: event.target.value });
      };

      disposers.push(() => fieldset.removeEventListener('change', onChange));
      fieldset.addEventListener('change', onChange);
    });
  } catch (error) {
    dispose();
    throw error;
  }

  return dispose;
}
