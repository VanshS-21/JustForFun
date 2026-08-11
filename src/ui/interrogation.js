import { QUESTIONS } from '../content/case-copy.js';

const EVENTS = Object.freeze({
  iceCream: 'ANSWER_ICE_CREAM',
  reels: 'ANSWER_REEL',
  bandariya: 'ANSWER_BANDARIYA',
});

export function bindInterrogation({ root, store }) {
  const disposers = [];

  root.querySelectorAll('[data-question]').forEach((fieldset) => {
    const id = fieldset.dataset.question;
    const response = root.querySelector(`[data-response="${id}"]`);
    const onChange = (event) => {
      if (!event.target.matches('input[type="radio"]')) return;

      response.textContent = QUESTIONS[id].responses[event.target.value];
      response.hidden = false;
      store.dispatch({ type: EVENTS[id], option: event.target.value });
    };

    fieldset.addEventListener('change', onChange);
    disposers.push(() => fieldset.removeEventListener('change', onChange));
  });

  return () => disposers.forEach((dispose) => dispose());
}
