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
    jail: root.querySelector('[data-phase="jail"]'),
    interrogation: root.querySelector('[data-phase="interrogation"]'),
    verdict: root.querySelector('[data-verdict]'),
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
      nodes.iceCream.hidden = !state.caseOpened;
      nodes.jail.hidden = !state.iceCreamAnswer;
      nodes.interrogation.hidden = state.jailAttempt < 3;

      const unlocked = isVerdictUnlocked(state);
      nodes.verdict.hidden = !unlocked;
      nodes.ending.hidden = !unlocked;

      setComplete(nodes.identity, state.caseOpened);
      setComplete(nodes.allegations, state.caseOpened);
      setComplete(nodes.iceCream, state.iceCreamAnswer);
      setComplete(nodes.jail, state.jailAttempt === 3);
      setComplete(nodes.interrogation, state.reelAnswer && state.bandariyaAnswer);
    },
  };
}
