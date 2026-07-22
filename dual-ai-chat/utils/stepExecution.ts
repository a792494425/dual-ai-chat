import { USER_CANCELLED_OPERATION_MESSAGE } from './chatFlow';

export const waitForRetryDelay = (delayMs: number, signal?: AbortSignal): Promise<void> => {
  if (!signal) {
    return new Promise(resolve => setTimeout(resolve, delayMs));
  }

  if (signal.aborted) {
    return Promise.reject(new Error(USER_CANCELLED_OPERATION_MESSAGE));
  }

  return new Promise((resolve, reject) => {
    const cleanup = () => {
      globalThis.clearTimeout(timeoutId);
      signal.removeEventListener('abort', onAbort);
    };

    const onAbort = () => {
      cleanup();
      reject(new Error(USER_CANCELLED_OPERATION_MESSAGE));
    };

    const timeoutId = globalThis.setTimeout(() => {
      cleanup();
      resolve();
    }, delayMs);

    signal.addEventListener('abort', onAbort, { once: true });
  });
};
