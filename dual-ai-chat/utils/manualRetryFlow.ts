import { DiscussionMode, MessageSender } from '../types';
import {
  CHAT_FLOW_STEP_IDS,
  isCognitoReplyStep,
  isFinalAnswerStep,
  isMuseReplyStep,
} from './chatFlow';

export const shouldResumeDiscussionAfterRetry = (
  retriedStepId: string,
  bothAisSignaledStop: boolean
): boolean => {
  return !isFinalAnswerStep(retriedStepId) && !bothAisSignaledStop;
};

export const countCompletedDiscussionTurnsFromLog = (
  discussionLog: readonly string[]
): number => {
  return discussionLog.filter(entry => entry.startsWith(`${MessageSender.Muse}:`)).length;
};

export const getCompletedTurnCountAfterRetry = ({
  discussionMode,
  manualFixedTurns,
  finalTurnForStats,
  discussionLog,
}: {
  discussionMode: DiscussionMode;
  manualFixedTurns: number;
  finalTurnForStats?: number;
  discussionLog: readonly string[];
}): number => {
  if (discussionMode === DiscussionMode.FixedTurns) {
    return manualFixedTurns;
  }

  if (typeof finalTurnForStats === 'number') {
    return finalTurnForStats + 1;
  }

  return countCompletedDiscussionTurnsFromLog(discussionLog);
};

interface ManualRetryCompletionState {
  shouldFinishLoading: boolean;
  shouldAddCanceledMessage: boolean;
}

export const getManualRetryCompletionState = (
  isCanceled: boolean,
  shouldSuppressCancellationMessage = false
): ManualRetryCompletionState => {
  return {
    shouldFinishLoading: true,
    shouldAddCanceledMessage: isCanceled && !shouldSuppressCancellationMessage,
  };
};

interface RetryResumePlanParams {
  discussionMode: DiscussionMode;
  retriedStepId: string;
  currentTurnIndexForResume?: number;
  localPreviousAISignaledStop: boolean;
  previousAISignaledStopForResume?: boolean;
}

interface RetryResumePlan {
  initialLoopTurn: number;
  noticeMessage?: string;
  shouldDeactivateAfterNotice: boolean;
  shouldSetActive: boolean;
  skipMuseInFirstIteration: boolean;
}

export const getRetryResumePlan = ({
  discussionMode,
  retriedStepId,
  currentTurnIndexForResume,
  localPreviousAISignaledStop,
  previousAISignaledStopForResume,
}: RetryResumePlanParams): RetryResumePlan => {
  const bothAisSignaledStop = Boolean(
    discussionMode === DiscussionMode.AiDriven &&
    localPreviousAISignaledStop &&
    previousAISignaledStopForResume
  );

  if (retriedStepId === CHAT_FLOW_STEP_IDS.cognitoInitialToMuse) {
    return {
      initialLoopTurn: 0,
      noticeMessage: localPreviousAISignaledStop
        ? `${MessageSender.Cognito} 已建议结束讨论。等待 ${MessageSender.Muse} 的回应。`
        : undefined,
      shouldDeactivateAfterNotice: false,
      shouldSetActive: true,
      skipMuseInFirstIteration: false,
    };
  }

  if (isMuseReplyStep(retriedStepId)) {
    return {
      initialLoopTurn: currentTurnIndexForResume ?? 0,
      noticeMessage: bothAisSignaledStop
        ? `双方AI (${MessageSender.Cognito} 和 ${MessageSender.Muse}) 已同意结束讨论。`
        : localPreviousAISignaledStop
          ? `${MessageSender.Muse} 已建议结束讨论。等待 ${MessageSender.Cognito} 的回应。`
          : undefined,
      shouldDeactivateAfterNotice: bothAisSignaledStop,
      shouldSetActive: true,
      skipMuseInFirstIteration: true,
    };
  }

  if (isCognitoReplyStep(retriedStepId)) {
    return {
      initialLoopTurn: (currentTurnIndexForResume ?? 0) + 1,
      noticeMessage: bothAisSignaledStop
        ? `双方AI (${MessageSender.Muse} 和 ${MessageSender.Cognito}) 已同意结束讨论。`
        : localPreviousAISignaledStop
          ? `${MessageSender.Cognito} 已建议结束讨论。等待 ${MessageSender.Muse} 的回应。`
          : undefined,
      shouldDeactivateAfterNotice: bothAisSignaledStop,
      shouldSetActive: true,
      skipMuseInFirstIteration: false,
    };
  }

  return {
    initialLoopTurn: 0,
    shouldDeactivateAfterNotice: false,
    shouldSetActive: false,
    skipMuseInFirstIteration: false,
  };
};
