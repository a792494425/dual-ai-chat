import { useCallback } from 'react';
import type { ChatLogicCommonDependencies } from '../types';
import { useChatState } from './useChatState';
import { useStepExecutor } from './useStepExecutor';
import { useDiscussionLoop } from './useDiscussionLoop';
import { useManualRetry } from './useManualRetry';
import { useInitialChatRun } from './useInitialChatRun';

export const useChatOrchestrator = (props: ChatLogicCommonDependencies) => {

  const state = useChatState();

  const { executeStep } = useStepExecutor({
    state,
    ...props
  });

  const { runDiscussionLoop } = useDiscussionLoop({
    state,
    executeStep,
    ...props
  });

  const { retryFailedStep } = useManualRetry({
    state,
    executeStep,
    runDiscussionLoop,
    ...props
  });

  const { startChatProcessing } = useInitialChatRun({
    state,
    executeStep,
    runDiscussionLoop,
    ...props
  });

  const stopGenerating = useCallback(() => {
    state.cancelRequestRef.current = true;
    if (state.abortControllerRef.current) {
      state.abortControllerRef.current.abort();
    }
    state.setIsInternalDiscussionActive(false);
  }, [state.setIsInternalDiscussionActive, state.cancelRequestRef, state.abortControllerRef]);

  const clearActiveChat = useCallback(() => {
    state.suppressCancellationMessageRef.current = true;
    stopGenerating();
  }, [state.suppressCancellationMessageRef, stopGenerating]);

  return {
    ...state,
    startChatProcessing,
    retryFailedStep,
    stopGenerating,
    clearActiveChat,
  };
};
