import { describe, expect, it } from 'vitest';
import { shouldShowCancellationMessage } from './useInitialChatRun';

describe('shouldShowCancellationMessage', () => {
  it('keeps the cancellation notice for a normal stop', () => {
    expect(shouldShowCancellationMessage({
      wasCanceled: true,
      hasFailedStepInfo: false,
      shouldSuppressCancellationMessage: false,
    })).toBe(true);
  });

  it('suppresses the stale cancellation notice after clearing chat', () => {
    expect(shouldShowCancellationMessage({
      wasCanceled: true,
      hasFailedStepInfo: false,
      shouldSuppressCancellationMessage: true,
    })).toBe(false);
  });

  it('does not add a cancellation notice when a failed step already owns the status message', () => {
    expect(shouldShowCancellationMessage({
      wasCanceled: true,
      hasFailedStepInfo: true,
      shouldSuppressCancellationMessage: false,
    })).toBe(false);
  });
});
