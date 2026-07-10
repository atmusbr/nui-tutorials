import { onBeforeUnmount, onMounted } from "vue";

const keydownHandlers = new Map();
const keyupHandlers = new Map();
let keydownCount = 0;
let keyupCount = 0;

function dispatchKeydown(event) {
  const callbacks = keydownHandlers.get(event.key.toLowerCase());
  if (callbacks) callbacks.forEach((callback) => callback(event));
}

function dispatchKeyup(event) {
  const callbacks = keyupHandlers.get(event.key.toLowerCase());
  if (callbacks) callbacks.forEach((callback) => callback(event));
}

export function useKeyboard(key, callback, keyup = false) {
  const handlers = keyup ? keyupHandlers : keydownHandlers;
  const eventName = keyup ? "keyup" : "keydown";
  const dispatcher = keyup ? dispatchKeyup : dispatchKeydown;
  let registered = false;

  onMounted(() => {
    const normalizedKey = key.toLowerCase();
    if (!handlers.has(normalizedKey)) handlers.set(normalizedKey, []);
    handlers.get(normalizedKey).push(callback);
    registered = true;
    if (keyup) {
      keyupCount++;
      if (keyupCount === 1) window.addEventListener(eventName, dispatcher);
    } else {
      keydownCount++;
      if (keydownCount === 1) window.addEventListener(eventName, dispatcher);
    }
  });

  onBeforeUnmount(() => {
    if (!registered) return;
    const normalizedKey = key.toLowerCase();
    const callbacks = handlers.get(normalizedKey);
    if (!callbacks) return;
    const index = callbacks.indexOf(callback);
    if (index !== -1) callbacks.splice(index, 1);
    if (callbacks.length === 0) handlers.delete(normalizedKey);
    if (keyup) {
      keyupCount--;
      if (keyupCount <= 0) {
        window.removeEventListener(eventName, dispatcher);
        keyupCount = 0;
      }
    } else {
      keydownCount--;
      if (keydownCount <= 0) {
        window.removeEventListener(eventName, dispatcher);
        keydownCount = 0;
      }
    }
    registered = false;
  });
}
