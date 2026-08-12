const REVEAL_STAGGER = 140;
const DECLASSIFY_LABEL = 'Declassify';
const DECLASSIFIED_LABEL = 'Declassified';
const REDACTED_ANNOUNCEMENT = 'redacted';

/* Every charge gets one full-size Declassify control rather than making each
 * inline bar its own tiny tap target. One press pops that charge's bars in
 * sequence, which reads better and keeps every control at 44px.
 *
 * With JavaScript off no bars exist and the charges simply read in full. */
export function bindRedactions({
  root,
  store,
  reducedMotion,
  haptics,
  timers = globalThis,
  doc = globalThis.document,
}) {
  const disposers = [];
  const pending = new Set();
  let disposed = false;

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    pending.forEach((id) => timers.clearTimeout(id));
    pending.clear();

    while (disposers.length) {
      try {
        disposers.pop()();
      } catch {
        // Keep unwinding the rest of the charges.
      }
    }
  };

  try {
    root.querySelectorAll('[data-charge]').forEach((charge) => {
      const bars = [...charge.querySelectorAll('[data-redaction]')];
      if (bars.length === 0) return;

      bars.forEach((bar) => {
        const text = bar.textContent;
        bar.textContent = '';
        bar.classList.add('redaction');
        bar.dataset.state = 'hidden';

        /* The bar carries its own screen-reader word so the sentence still
         * parses as "... woh sirf redacted thi ..." while covered. */
        const cover = doc.createElement('span');
        cover.className = 'redaction-bar';
        const announcement = doc.createElement('span');
        announcement.className = 'visually-hidden';
        announcement.textContent = REDACTED_ANNOUNCEMENT;
        cover.append(announcement);

        const revealed = doc.createElement('span');
        revealed.className = 'redaction-text';
        revealed.textContent = text;

        bar.append(cover, revealed);
      });

      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'declassify';
      button.dataset.declassify = charge.dataset.charge ?? '';
      button.textContent = DECLASSIFY_LABEL;

      const onClick = () => {
        if (disposed || button.disabled) return;
        button.disabled = true;
        button.textContent = DECLASSIFIED_LABEL;

        bars.forEach((bar, index) => {
          const reveal = () => {
            bar.dataset.state = 'shown';
            haptics?.tap();
            store.dispatch({ type: 'REVEAL_REDACTION' });
          };

          if (reducedMotion?.matches === true || index === 0) {
            reveal();
            return;
          }

          const id = timers.setTimeout(() => {
            pending.delete(id);
            if (!disposed) reveal();
          }, index * REVEAL_STAGGER);
          pending.add(id);
        });
      };

      disposers.push(() => button.removeEventListener('click', onClick));
      button.addEventListener('click', onClick);
      disposers.push(() => button.remove());
      charge.append(button);
    });
  } catch (error) {
    dispose();
    throw error;
  }

  return dispose;
}
