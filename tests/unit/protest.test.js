import { describe, expect, it } from 'vitest';
import { PROTEST } from '../../src/content/case-copy.js';
import { createCaseStore } from '../../src/state/storage.js';
import { bindProtest } from '../../src/ui/protest.js';
import { createCaseRoot } from './helpers/dom.js';

function createView({ motion = false, permission } = {}) {
  const listeners = new Map();
  const view = {
    addEventListener: (type, listener) => listeners.set(type, listener),
    removeEventListener: (type, listener) => {
      if (listeners.get(type) === listener) listeners.delete(type);
    },
    emit: (type, event) => listeners.get(type)?.(event),
    listenerCount: (type) => (listeners.has(type) ? 1 : 0),
  };

  if (motion) {
    view.DeviceMotionEvent = permission ? { requestPermission: permission } : {};
  }
  return view;
}

function setup(viewOptions) {
  const view = createView(viewOptions);
  const { root, nodes } = createCaseRoot();
  const store = createCaseStore({ storage: undefined });
  /* Motion samples are throttled, so the clock has to move between shakes. */
  const clock = { value: 0 };
  const advance = (ms = 100) => { clock.value += ms; };
  const dispose = bindProtest({ root, store, view, now: () => clock.value });

  const jolt = (x, y, z) => {
    advance();
    view.emit('devicemotion', { accelerationIncludingGravity: { x, y, z } });
  };

  return { view, nodes, store, dispose, jolt, advance };
}

describe('shake to protest', () => {
  it('falls back to a button when the device exposes no motion sensor', () => {
    const { view, nodes, store } = setup({ motion: false });

    expect(view.listenerCount('devicemotion')).toBe(0);
    expect(nodes.protestPrompt.textContent).toBe(PROTEST.promptButton);

    nodes.protestButton.emit('click');
    expect(store.getState().protestRegistered).toBe(true);
    expect(nodes.protestStatus.textContent).toBe(PROTEST.registered);
    expect(nodes.protestButton.disabled).toBe(true);
  });

  it('listens for motion immediately where no permission gesture is required', () => {
    const { view, nodes, store, jolt } = setup({ motion: true });

    expect(view.listenerCount('devicemotion')).toBe(1);
    expect(nodes.protestPrompt.textContent).toBe(PROTEST.promptMotion);

    /* First sample only seeds the baseline; three crossings register. */
    jolt(0, 0, 0);
    jolt(30, 0, 0);
    expect(nodes.protestStatus.textContent).toBe(PROTEST.detecting);
    expect(store.getState().protestRegistered).toBe(false);

    jolt(0, 0, 0);
    jolt(30, 0, 0);

    expect(store.getState().protestRegistered).toBe(true);
    expect(nodes.protestStatus.textContent).toBe(PROTEST.registered);
    expect(view.listenerCount('devicemotion')).toBe(0);
  });

  it('ignores gentle movement', () => {
    const { store, jolt } = setup({ motion: true });

    for (let index = 0; index < 10; index += 1) {
      jolt(index % 2, 0, 0);
    }

    expect(store.getState().protestRegistered).toBe(false);
  });

  it('asks for iOS motion permission on the first press, then listens', async () => {
    let requests = 0;
    const permission = () => {
      requests += 1;
      return Promise.resolve('granted');
    };
    const { view, nodes, store } = setup({ motion: true, permission });

    /* Nothing is attached until she presses, because iOS demands a gesture. */
    expect(view.listenerCount('devicemotion')).toBe(0);
    expect(nodes.protestButton.textContent).toBe(PROTEST.permissionLabel);

    nodes.protestButton.emit('click');
    await Promise.resolve();
    await Promise.resolve();

    expect(requests).toBe(1);
    expect(view.listenerCount('devicemotion')).toBe(1);
    expect(store.getState().protestRegistered).toBe(false);
    expect(nodes.protestButton.textContent).toBe(PROTEST.buttonLabel);
  });

  it('still registers a protest by button when permission is denied', async () => {
    const { nodes, store } = setup({
      motion: true,
      permission: () => Promise.resolve('denied'),
    });

    nodes.protestButton.emit('click');
    await Promise.resolve();
    await Promise.resolve();
    expect(store.getState().protestRegistered).toBe(false);

    nodes.protestButton.emit('click');
    expect(store.getState().protestRegistered).toBe(true);
  });

  it('survives a rejected permission request', async () => {
    const { nodes, store } = setup({
      motion: true,
      permission: () => Promise.reject(new Error('not allowed')),
    });

    expect(() => nodes.protestButton.emit('click')).not.toThrow();
    await Promise.resolve();
    await Promise.resolve();

    nodes.protestButton.emit('click');
    expect(store.getState().protestRegistered).toBe(true);
  });

  it('restores a protest already registered in an earlier session', () => {
    const store = createCaseStore({
      storage: {
        getItem: () => JSON.stringify({ version: 1, state: { protestRegistered: true } }),
        setItem: () => {},
      },
    });
    const { root, nodes } = createCaseRoot();
    bindProtest({ root, store, view: createView({ motion: true }) });

    expect(nodes.protestStatus.textContent).toBe(PROTEST.registered);
    expect(nodes.protestButton.disabled).toBe(true);
  });

  it('detaches the motion listener on dispose', () => {
    const { view, dispose } = setup({ motion: true });

    dispose();
    dispose();
    expect(view.listenerCount('devicemotion')).toBe(0);
  });
});
