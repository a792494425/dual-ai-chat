import { describe, expect, it, vi } from 'vitest';
import { waitForRetryDelay } from './stepExecution';

describe('waitForRetryDelay', () => {
  it('rejects immediately when the retry delay is aborted', async () => {
    vi.useFakeTimers();
    const controller = new AbortController();
    const waitPromise = waitForRetryDelay(1000, controller.signal);

    controller.abort();
    await expect(waitPromise).rejects.toThrow('用户取消操作');

    vi.useRealTimers();
  });
});
