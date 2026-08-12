/* A minimal DOM stand-in shared by the unit suites. The real document is only
 * exercised end-to-end in Playwright; these fakes keep the node-environment
 * tests honest about which properties each binding actually touches. */

export function createEventNode({
  dataset = {},
  hidden = false,
  textContent = '',
  afterAddError,
  onHidden,
} = {}) {
  const listeners = new Map();
  const history = new Map();
  const properties = new Map();
  const children = [];
  let hiddenValue = hidden;

  return {
    dataset: { ...dataset },
    className: '',
    disabled: false,
    type: '',
    children,
    textContent,
    get hidden() {
      return hiddenValue;
    },
    set hidden(value) {
      hiddenValue = value;
      onHidden?.(value);
    },
    style: {
      setProperty(name, value) {
        properties.set(name, value);
      },
      getPropertyValue(name) {
        return properties.get(name) ?? '';
      },
    },
    append(...nodes) {
      children.push(...nodes);
    },
    remove() {},
    querySelectorAll() {
      return [];
    },
    addEventListener(type, listener) {
      listeners.set(type, listener);
      history.set(type, listener);
      if (afterAddError) throw afterAddError;
    },
    removeEventListener(type, listener) {
      if (listeners.get(type) === listener) listeners.delete(type);
    },
    emit(type, event = {}) {
      listeners.get(type)?.(event);
    },
    listenerCount(type) {
      return listeners.has(type) ? 1 : 0;
    },
    lastListener(type) {
      return history.get(type);
    },
  };
}

export function radio(value) {
  return { value, matches: (selector) => selector === 'input[type="radio"]' };
}

/* A fake `document` for the one binding that builds its own elements. */
export const fakeDocument = {
  createElement: () => createEventNode(),
};

const PHASES = ['identity', 'allegations', 'iceCream', 'spelling', 'jail', 'protest', 'interrogation'];

const SINGLE_NODE_HOOKS = [
  ['openCase', '[data-open-case]'],
  ['scanFrame', '[data-scan-frame]'],
  ['scanVerdict', '[data-scan-verdict]'],
  ['deliberation', '[data-deliberation]'],
  ['verdict', '[data-verdict]'],
  ['verdictStamp', '[data-verdict-stamp]'],
  ['certificate', '[data-certificate]'],
  ['certificateDate', '[data-certificate-date]'],
  ['certificateAnswers', '[data-certificate-answers]'],
  ['ending', '[data-sincere-ending]'],
  ['jailPrimary', '[data-jail-primary]'],
  ['innocence', '[data-innocence]'],
  ['jailStatus', '[data-jail-status]'],
  ['protestPrompt', '[data-protest-prompt]'],
  ['protestStatus', '[data-protest-status]'],
  ['protestButton', '[data-protest-button]'],
];

/* Builds a root exposing every selector the bindings look up, so a test only
 * has to override the handful of nodes it actually asserts on. */
export function createCaseRoot({ overrides = {}, questions = [], charges = [], lists = {} } = {}) {
  const nodes = {};

  for (const phase of PHASES) {
    nodes[phase] = overrides[phase] ?? createEventNode();
  }
  for (const [name] of SINGLE_NODE_HOOKS) {
    nodes[name] = overrides[name] ?? createEventNode();
  }
  for (const question of ['iceCream', 'spelling', 'reels', 'wrong', 'bandariya']) {
    nodes[`response_${question}`] = overrides[`response_${question}`] ?? createEventNode({ hidden: true });
  }

  const selectorMap = {};
  for (const phase of PHASES) selectorMap[`[data-phase="${phase}"]`] = nodes[phase];
  for (const [name, selector] of SINGLE_NODE_HOOKS) selectorMap[selector] = nodes[name];
  for (const question of ['iceCream', 'spelling', 'reels', 'wrong', 'bandariya']) {
    selectorMap[`[data-response="${question}"]`] = nodes[`response_${question}`];
  }
  /* Kept separate and read lazily so a test can install a throwing getter to
   * simulate a lookup failing partway through setup. */
  const overrideSelectors = overrides.selectors ?? {};

  const collections = {
    '[data-question]': questions,
    '[data-charge]': charges,
    '[data-scan-step]': lists.scanSteps ?? [],
    '[data-deliberation-step]': lists.deliberationSteps ?? [],
    '[data-ending-step]': lists.endingSteps ?? [],
  };

  const root = {
    dataset: {},
    querySelectorAll(selector) {
      return collections[selector] ?? [];
    },
    querySelector(selector) {
      if (selector in overrideSelectors) return overrideSelectors[selector];
      if (selector in selectorMap) return selectorMap[selector];
      return null;
    },
  };

  return { root, nodes, selectorMap };
}

export function withWindow(value, run) {
  const hadWindow = Object.hasOwn(globalThis, 'window');
  const previousWindow = globalThis.window;
  globalThis.window = value;

  try {
    return run();
  } finally {
    if (hadWindow) globalThis.window = previousWindow;
    else delete globalThis.window;
  }
}

export const memoryStorage = { getItem: () => null, setItem: () => {} };
