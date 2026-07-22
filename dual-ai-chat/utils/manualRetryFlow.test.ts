import { describe, expect, it } from 'vitest';
import { DiscussionMode } from '../types';
import {
  countCompletedDiscussionTurnsFromLog,
  getCompletedTurnCountAfterRetry,
  getManualRetryCompletionState,
  getRetryResumePlan,
  shouldResumeDiscussionAfterRetry,
} from './manualRetryFlow';

describe('shouldResumeDiscussionAfterRetry', () => {
  it('continues the discussion after a retried Muse turn even if the stale active flag is false', () => {
    expect(shouldResumeDiscussionAfterRetry('muse-reply-to-cognito-turn-0', false)).toBe(true);
  });
});

describe('getManualRetryCompletionState', () => {
  it('finishes loading when retry creates a new failed step asynchronously', () => {
    expect(getManualRetryCompletionState(false)).toEqual({
      shouldFinishLoading: true,
      shouldAddCanceledMessage: false,
    });
  });

  it('finishes loading when a manual retry is canceled while old failure state is still captured', () => {
    expect(getManualRetryCompletionState(true)).toEqual({
      shouldFinishLoading: true,
      shouldAddCanceledMessage: true,
    });
  });

  it('suppresses the manual retry cancellation notice after clearing chat', () => {
    expect(getManualRetryCompletionState(true, true)).toEqual({
      shouldFinishLoading: true,
      shouldAddCanceledMessage: false,
    });
  });
});

describe('getCompletedTurnCountAfterRetry', () => {
  it('uses fixed mode settings after retry completion', () => {
    expect(getCompletedTurnCountAfterRetry({
      discussionMode: DiscussionMode.FixedTurns,
      manualFixedTurns: 4,
      finalTurnForStats: 1,
      discussionLog: ['Muse: reply'],
    })).toBe(4);
  });

  it('uses loop stats when a retried discussion step resumes normally', () => {
    expect(getCompletedTurnCountAfterRetry({
      discussionMode: DiscussionMode.AiDriven,
      manualFixedTurns: 4,
      finalTurnForStats: 2,
      discussionLog: [],
    })).toBe(3);
  });

  it('counts completed Muse turns when the final answer itself is retried', () => {
    const discussionLog = [
      'Cognito: initial thought',
      'Muse: first reply',
      'Cognito: second thought',
      '(System Note: ignored)',
      'Muse: second reply',
    ];

    expect(countCompletedDiscussionTurnsFromLog(discussionLog)).toBe(2);
    expect(getCompletedTurnCountAfterRetry({
      discussionMode: DiscussionMode.AiDriven,
      manualFixedTurns: 4,
      discussionLog,
    })).toBe(2);
  });
});

describe('getRetryResumePlan', () => {
  it('resumes after a Muse turn without rerunning Muse first', () => {
    expect(getRetryResumePlan({
      discussionMode: DiscussionMode.AiDriven,
      retriedStepId: 'muse-reply-to-cognito-turn-2',
      currentTurnIndexForResume: 2,
      localPreviousAISignaledStop: false,
    })).toMatchObject({
      initialLoopTurn: 2,
      shouldSetActive: true,
      skipMuseInFirstIteration: true,
    });
  });

  it('advances to the next loop turn after a Cognito turn retry', () => {
    expect(getRetryResumePlan({
      discussionMode: DiscussionMode.AiDriven,
      retriedStepId: 'cognito-reply-to-muse-turn-2',
      currentTurnIndexForResume: 2,
      localPreviousAISignaledStop: false,
    })).toMatchObject({
      initialLoopTurn: 3,
      shouldSetActive: true,
      skipMuseInFirstIteration: false,
    });
  });

  it('deactivates the internal discussion when both AIs signaled stop after Muse retry', () => {
    expect(getRetryResumePlan({
      discussionMode: DiscussionMode.AiDriven,
      retriedStepId: 'muse-reply-to-cognito-turn-1',
      currentTurnIndexForResume: 1,
      localPreviousAISignaledStop: true,
      previousAISignaledStopForResume: true,
    })).toMatchObject({
      initialLoopTurn: 1,
      noticeMessage: '双方AI (Cognito 和 Muse) 已同意结束讨论。',
      shouldDeactivateAfterNotice: true,
      shouldSetActive: true,
    });
  });
});
