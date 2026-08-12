import { PROTEST } from '../content/case-copy.js';

const SAMPLE_INTERVAL = 90;
const SHAKE_DELTA = 22;
const SHAKE_HITS = 3;

/* Shake-to-protest is the "the website felt my phone move" moment, but it can
 * fail for three ordinary reasons: no sensor (desktop), iOS requiring an
 * explicit permission gesture, or the user declining. The button is therefore
 * always present and always sufficient — motion is strictly a bonus path. */
export function bindProtest({ root, store, haptics, view = globalThis, now = () => Date.now() }) {
  const prompt = root.querySelector('[data-protest-prompt]');
  const status = root.querySelector('[data-protest-status]');
  const button = root.querySelector('[data-protest-button]');
  const disposers = [];
  let disposed = false;
  let listening = false;
  let permissionRequested = false;
  let hits = 0;
  let lastSample = 0;
  let lastVector;

  const motionSupported = typeof view.DeviceMotionEvent !== 'undefined';
  const needsPermission = motionSupported
    && typeof view.DeviceMotionEvent.requestPermission === 'function';

  const register = () => {
    if (disposed || store.getState().protestRegistered) return;
    stopListening();
    status.textContent = PROTEST.registered;
    button.disabled = true;
    haptics?.reject();
    store.dispatch({ type: 'REGISTER_PROTEST' });
  };

  const onMotion = (event) => {
    if (disposed) return;
    const acceleration = event.accelerationIncludingGravity;
    if (!acceleration) return;

    const timestamp = now();
    if (timestamp - lastSample < SAMPLE_INTERVAL) return;
    lastSample = timestamp;

    const vector = { x: acceleration.x ?? 0, y: acceleration.y ?? 0, z: acceleration.z ?? 0 };
    if (lastVector) {
      const delta = Math.abs(vector.x - lastVector.x)
        + Math.abs(vector.y - lastVector.y)
        + Math.abs(vector.z - lastVector.z);

      if (delta > SHAKE_DELTA) {
        hits += 1;
        if (hits === 1) status.textContent = PROTEST.detecting;
        if (hits >= SHAKE_HITS) register();
      }
    }
    lastVector = vector;
  };

  function stopListening() {
    if (!listening) return;
    listening = false;
    view.removeEventListener('devicemotion', onMotion);
  }

  const startListening = () => {
    if (disposed || listening || !motionSupported) return;
    listening = true;
    view.addEventListener('devicemotion', onMotion);
    prompt.textContent = PROTEST.promptMotion;
    button.textContent = PROTEST.buttonLabel;
  };

  const requestMotionAccess = async () => {
    try {
      const result = await view.DeviceMotionEvent.requestPermission();
      if (result === 'granted') startListening();
      else button.textContent = PROTEST.buttonLabel;
    } catch {
      /* Declined or unavailable: the button already does the whole job. */
      button.textContent = PROTEST.buttonLabel;
    }
  };

  const onButton = () => {
    if (disposed || button.disabled) return;

    /* The first press on iOS spends itself on the permission prompt. Every
     * press after that registers the protest, whatever the sensor decided. */
    if (needsPermission && !listening && !permissionRequested) {
      permissionRequested = true;
      button.textContent = PROTEST.buttonLabel;
      void requestMotionAccess();
      return;
    }

    register();
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    stopListening();

    while (disposers.length) {
      try {
        disposers.pop()();
      } catch {
        // Continue removing every handler during teardown.
      }
    }
  };

  try {
    disposers.push(() => button.removeEventListener('click', onButton));
    button.addEventListener('click', onButton);

    if (store.getState().protestRegistered) {
      status.textContent = PROTEST.registered;
      button.disabled = true;
      prompt.textContent = PROTEST.promptButton;
    } else if (needsPermission) {
      prompt.textContent = PROTEST.promptMotion;
      button.textContent = PROTEST.permissionLabel;
    } else if (motionSupported) {
      startListening();
    } else {
      prompt.textContent = PROTEST.promptButton;
    }
  } catch (error) {
    dispose();
    throw error;
  }

  return dispose;
}
