import { getCurrentInstance, onBeforeUnmount, onMounted } from "vue";

const handlers = new Map();
let listenerRegistered = false;
let messageListener = null;

export function useNuiEvent(action, callback) {
  const instance = getCurrentInstance();

  const register = () => {
    if (!listenerRegistered) {
      messageListener = (event) => {
        const { Action, Payload } = event.data ?? {};
        const callbacks = handlers.get(Action);
        if (callbacks?.size) callbacks.forEach((handler) => handler(Payload));
      };
      window.addEventListener("message", messageListener);
      listenerRegistered = true;
    }
    if (!handlers.has(action)) handlers.set(action, new Set());
    handlers.get(action).add(callback);
  };

  const unregister = () => {
    const callbacks = handlers.get(action);
    if (callbacks) {
      callbacks.delete(callback);
      if (callbacks.size === 0) handlers.delete(action);
    }
    if (listenerRegistered && handlers.size === 0 && messageListener) {
      window.removeEventListener("message", messageListener);
      listenerRegistered = false;
      messageListener = null;
    }
  };

  if (instance) {
    onMounted(register, instance);
    onBeforeUnmount(unregister, instance);
  } else {
    register();
  }

  return unregister;
}
