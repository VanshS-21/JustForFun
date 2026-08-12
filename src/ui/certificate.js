import { QUESTIONS } from '../content/case-copy.js';

const DATE_FORMAT = { day: 'numeric', month: 'long', year: 'numeric' };
const SEPARATOR = ' · ';

function formatDate(now) {
  try {
    return new Intl.DateTimeFormat('en-IN', DATE_FORMAT).format(now);
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

/* The keepsake: a card carrying her own answers back at her, sized so a
 * screenshot is the natural next move. */
export function summarizeAnswers(state) {
  const entries = [
    ['iceCream', state.iceCreamAnswer],
    ['reels', state.reelAnswer],
    ['bandariya', state.bandariyaAnswer],
  ];

  const answered = entries
    .filter(([, option]) => Boolean(option))
    .map(([question, option]) => QUESTIONS[question].options[option]);

  return answered.length > 0 ? answered.join(SEPARATOR) : 'Koi bayaan darj nahi';
}

export function bindCertificate({ root, store, now = () => new Date() }) {
  const dateNode = root.querySelector('[data-certificate-date]');
  const answersNode = root.querySelector('[data-certificate-answers]');
  let disposed = false;

  const sync = (state) => {
    if (disposed) return;
    if (dateNode) dateNode.textContent = formatDate(now());
    if (answersNode) answersNode.textContent = summarizeAnswers(state);
  };

  const dispose = () => { disposed = true; };

  try {
    sync(store.getState());
  } catch (error) {
    dispose();
    throw error;
  }

  return { dispose, sync };
}
