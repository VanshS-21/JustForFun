import { isVerdictUnlocked } from '../state/case-state.js';

function setComplete(node, complete) {
  if (!node) return;
  if (complete) node.dataset.complete = 'true';
  else delete node.dataset.complete;
}

export function createProgression({ root }) {
  const nodes = {
    identity: root.querySelector('[data-phase="identity"]'),
    allegations: root.querySelector('[data-phase="allegations"]'),
    iceCream: root.querySelector('[data-phase="iceCream"]'),
    spelling: root.querySelector('[data-phase="spelling"]'),
    jail: root.querySelector('[data-phase="jail"]'),
    protest: root.querySelector('[data-phase="protest"]'),
    interrogation: root.querySelector('[data-phase="interrogation"]'),
    deliberation: root.querySelector('[data-deliberation]'),
    verdict: root.querySelector('[data-verdict]'),
    certificate: root.querySelector('[data-certificate]'),
    ending: root.querySelector('[data-sincere-ending]'),
  };

  return {
    enable(state) {
      root.dataset.enhanced = 'true';
      this.render(state);
    },
    disable() {
      delete root.dataset.enhanced;
      Object.values(nodes).forEach((node) => {
        if (node) node.hidden = false;
      });
    },
    render(state) {
      const unlocked = isVerdictUnlocked(state);

      nodes.allegations.hidden = !state.scanComplete;
      nodes.iceCream.hidden = !state.scanComplete;
      nodes.spelling.hidden = !state.iceCreamAnswer;
      nodes.jail.hidden = !state.spellingAnswer;
      nodes.protest.hidden = state.jailAttempt < 3;
      nodes.interrogation.hidden = !state.protestRegistered;

      /* The calculation panel exists only in the gap between the last answer
       * and the stamp landing. */
      nodes.deliberation.hidden = !unlocked || state.verdictDelivered;
      nodes.verdict.hidden = !state.verdictDelivered;
      nodes.certificate.hidden = !state.verdictDelivered;
      nodes.ending.hidden = !state.verdictDelivered;

      setComplete(nodes.identity, state.scanComplete);
      setComplete(nodes.allegations, state.scanComplete);
      setComplete(nodes.iceCream, state.iceCreamAnswer);
      setComplete(nodes.spelling, state.spellingAnswer);
      setComplete(nodes.jail, state.jailAttempt === 3);
      setComplete(nodes.protest, state.protestRegistered);
      setComplete(nodes.interrogation, state.reelAnswer && state.wrongAnswer && state.bandariyaAnswer);
    },
  };
}
