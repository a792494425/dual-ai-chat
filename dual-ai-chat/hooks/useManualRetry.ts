import { useCallback } from 'react';
import {
  MessageSender,
  MessagePurpose,
  DiscussionMode,
  type FailedStepPayload,
  type ParsedAIResponse,
  type ChatLogicCommonDependencies,
  type HandledError,
} from '../types';
import { buildFinalAnswerPrompt } from '../utils/promptBuilder';
import {
  CHAT_FLOW_STEP_IDS,
  USER_CANCELLED_OPERATION_MESSAGE,
  USER_STOPPED_RESPONSE_MESSAGE,
  USER_STOPPED_RETRY_MESSAGE,
  getImageContextInstruction,
  isApiKeyErrorMessage,
  isCancellationErrorMessage,
  isFinalAnswerStep,
} from '../utils/chatFlow';
import { logError } from '../utils/logger';
import {
  getCompletedTurnCountAfterRetry,
  getManualRetryCompletionState,
  getRetryResumePlan,
  shouldResumeDiscussionAfterRetry,
} from '../utils/manualRetryFlow';
import { useChatState } from './useChatState';
import { useStepExecutor } from './useStepExecutor';
import { useDiscussionLoop } from './useDiscussionLoop';

interface UseManualRetryProps extends ChatLogicCommonDependencies {
  state: ReturnType<typeof useChatState>;
  executeStep: ReturnType<typeof useStepExecutor>['executeStep'];
  runDiscussionLoop: ReturnType<typeof useDiscussionLoop>['runDiscussionLoop'];
}

export const useManualRetry = ({
  state,
  executeStep,
  runDiscussionLoop,
  addMessage,
  processNotepadUpdateFromAI,
  setGlobalApiKeyStatus,
  cognitoModelDetails,
  museModelDetails,
  discussionMode,
  manualFixedTurns,
  getCurrentNotepadContent,
  startProcessingTimer,
  stopProcessingTimer,
}: UseManualRetryProps) => {
  const {
    isLoading, setIsLoading,
    setDiscussionLog,
    failedStepInfo, setFailedStepInfo,
    cancelRequestRef,
    suppressCancellationMessageRef,
    setIsInternalDiscussionActive,
    setCurrentDiscussionTurn,
    setLastCompletedTurnCount
  } = state;

  const continueDiscussionAfterSuccessfulRetry = useCallback(async (
    retriedStepPayload: FailedStepPayload,
    retryResponse: ParsedAIResponse,
    notepadError?: string | null
  ) => {
    const {
      stepIdentifier: retriedStepId,
      discussionLogBeforeFailure,
      userInputForFlow,
      imageApiPartForFlow,
    } = retriedStepPayload;

    const localDiscussionLog = [...discussionLogBeforeFailure];
    localDiscussionLog.push(`${retriedStepPayload.sender}: ${retryResponse.spokenText}`);

    if (notepadError) {
      localDiscussionLog.push(`(System Note: ${notepadError})`);
    }

    setDiscussionLog(localDiscussionLog);

    const localLastTurnTextForLog = retryResponse.spokenText;
    let localPreviousAISignaledStop = (discussionMode === DiscussionMode.AiDriven && (retryResponse.discussionShouldEnd || false));
    if (discussionMode === DiscussionMode.AiDriven && retriedStepPayload.previousAISignaledStopForResume && retryResponse.discussionShouldEnd) {
      localPreviousAISignaledStop = true;
    }

    const imageInstructionForAI = getImageContextInstruction(Boolean(imageApiPartForFlow));

    const resumePlan = getRetryResumePlan({
      discussionMode,
      retriedStepId,
      currentTurnIndexForResume: retriedStepPayload.currentTurnIndexForResume,
      localPreviousAISignaledStop,
      previousAISignaledStopForResume: retriedStepPayload.previousAISignaledStopForResume,
    });
    const { initialLoopTurn, skipMuseInFirstIteration } = resumePlan;

    if (resumePlan.shouldSetActive) {
      setIsInternalDiscussionActive(true);
      setCurrentDiscussionTurn(initialLoopTurn);
    }
    if (resumePlan.noticeMessage) {
      addMessage(resumePlan.noticeMessage, MessageSender.System, MessagePurpose.SystemNotification);
    }
    if (resumePlan.shouldDeactivateAfterNotice) {
      setIsInternalDiscussionActive(false);
    }

    try {
      const bothAisSignaledStop = Boolean(
        discussionMode === DiscussionMode.AiDriven &&
        localPreviousAISignaledStop &&
        retriedStepPayload.previousAISignaledStopForResume
      );
      const discussionLoopShouldRun = shouldResumeDiscussionAfterRetry(
        retriedStepId,
        bothAisSignaledStop
      );

      let finalTurnForStats = initialLoopTurn;
      let resultingLog = localDiscussionLog;

      if (discussionLoopShouldRun) {
        const loopResult = await runDiscussionLoop({
          startTurn: initialLoopTurn,
          initialLog: localDiscussionLog,
          initialLastTurnText: localLastTurnTextForLog,
          initialPreviousAISignaledStop: localPreviousAISignaledStop,
          skipMuseInFirstTurn: skipMuseInFirstIteration,
          userInput: userInputForFlow,
          imageInstruction: imageInstructionForAI,
          imageApiPart: imageApiPartForFlow,
        });
        finalTurnForStats = loopResult.finalTurnForStats;
        resultingLog = loopResult.localDiscussionLog;
      }

      setIsInternalDiscussionActive(false);
      if (cancelRequestRef.current) return;

      if (isFinalAnswerStep(retriedStepId)) {
        setLastCompletedTurnCount(getCompletedTurnCountAfterRetry({
          discussionMode,
          manualFixedTurns,
          discussionLog: localDiscussionLog,
        }));
        return;
      }

      const finalAnswerStepIdentifier = CHAT_FLOW_STEP_IDS.cognitoFinalAnswer;
      const finalAnswerNotice =
        `${MessageSender.Cognito} 正在综合讨论内容，准备最终答案 ` +
        `(使用 ${cognitoModelDetails.name})...`;
      addMessage(finalAnswerNotice, MessageSender.System, MessagePurpose.SystemNotification);

      const finalAnswerPromptText = buildFinalAnswerPrompt(
        userInputForFlow,
        imageInstructionForAI,
        resultingLog,
        getCurrentNotepadContent(),
        discussionMode
      );

      const finalAnswerParsedResponse = await executeStep({
        stepIdentifier: finalAnswerStepIdentifier,
        prompt: finalAnswerPromptText,
        modelDetails: cognitoModelDetails,
        sender: MessageSender.Cognito,
        purpose: MessagePurpose.FinalResponse,
        imageApiPart: imageApiPartForFlow,
        flowContext: {
          userInput: userInputForFlow,
          imageApiPart: imageApiPartForFlow,
          discussionLogBeforeFailure: [...resultingLog],
        },
      });
      if (cancelRequestRef.current) return;
      processNotepadUpdateFromAI(finalAnswerParsedResponse, MessageSender.Cognito, addMessage);

      setLastCompletedTurnCount(getCompletedTurnCountAfterRetry({
        discussionMode,
        manualFixedTurns,
        finalTurnForStats,
        discussionLog: resultingLog,
      }));

    } catch (error) {
      const e = error as HandledError;
      if (cancelRequestRef.current || isCancellationErrorMessage(e.message)) {
        setIsInternalDiscussionActive(false);
        return;
      }
      if (!isApiKeyErrorMessage(e.message) && !e.isHandled) {
        logError("继续讨论流程中发生错误:", error);
      }
      setIsInternalDiscussionActive(false);
    } finally {
      setIsLoading(false);
      stopProcessingTimer();
      if (cancelRequestRef.current && !failedStepInfo && !suppressCancellationMessageRef.current) {
        addMessage(USER_STOPPED_RESPONSE_MESSAGE, MessageSender.System, MessagePurpose.SystemNotification);
      }
      suppressCancellationMessageRef.current = false;
      setIsInternalDiscussionActive(false);
    }
  }, [
    addMessage,
    executeStep,
    processNotepadUpdateFromAI,
    setDiscussionLog,
    runDiscussionLoop,
    discussionMode,
    manualFixedTurns,
    cognitoModelDetails,
    getCurrentNotepadContent,
    setIsLoading,
    stopProcessingTimer,
    failedStepInfo,
    setIsInternalDiscussionActive,
    setLastCompletedTurnCount,
    setCurrentDiscussionTurn,
    cancelRequestRef,
    suppressCancellationMessageRef,
  ]);

  const retryFailedStep = useCallback(async (stepToRetry: FailedStepPayload) => {
    if (isLoading) return;

    setIsLoading(true);
    cancelRequestRef.current = false;
    suppressCancellationMessageRef.current = false;
    if (state.abortControllerRef.current) {
      state.abortControllerRef.current.abort();
    }
    state.abortControllerRef.current = new AbortController();

    setGlobalApiKeyStatus({});
    startProcessingTimer();

    setFailedStepInfo(null);
    addMessage(
      `[${stepToRetry.sender} - ${stepToRetry.stepIdentifier}] 正在手动重试...`,
      MessageSender.System,
      MessagePurpose.SystemNotification
    );

    const modelForRetry = stepToRetry.sender === MessageSender.Cognito ? cognitoModelDetails : museModelDetails;

    const updatedStepToRetry = {
      ...stepToRetry,
      modelName: modelForRetry.apiName,
    };

    try {
      const parsedResponseFromRetry = await executeStep({
        stepIdentifier: updatedStepToRetry.stepIdentifier,
        prompt: updatedStepToRetry.prompt,
        modelDetails: modelForRetry,
        sender: updatedStepToRetry.sender,
        purpose: updatedStepToRetry.purpose,
        imageApiPart: updatedStepToRetry.imageApiPart,
        flowContext: {
          userInput: updatedStepToRetry.userInputForFlow,
          imageApiPart: updatedStepToRetry.imageApiPartForFlow,
          discussionLogBeforeFailure: updatedStepToRetry.discussionLogBeforeFailure,
          currentTurnIndexForResume: updatedStepToRetry.currentTurnIndexForResume,
          previousAISignaledStopForResume: updatedStepToRetry.previousAISignaledStopForResume,
        },
      });

      if (cancelRequestRef.current) throw new Error(USER_CANCELLED_OPERATION_MESSAGE);

      const notepadError = processNotepadUpdateFromAI(parsedResponseFromRetry, updatedStepToRetry.sender, addMessage);

      const retrySuccessNotice =
        `[${updatedStepToRetry.sender} - ${updatedStepToRetry.stepIdentifier}] ` +
        '手动重试成功。后续流程将继续。';
      addMessage(retrySuccessNotice, MessageSender.System, MessagePurpose.SystemNotification);

      await continueDiscussionAfterSuccessfulRetry(
        { ...updatedStepToRetry, imageApiPartForFlow: updatedStepToRetry.imageApiPartForFlow },
        parsedResponseFromRetry,
        notepadError
      );

    } catch (error) {
      if (!cancelRequestRef.current) {
        logError("手动重试失败 (已由 executeStep 处理):", error);
      }

      const completionState = getManualRetryCompletionState(
        cancelRequestRef.current,
        suppressCancellationMessageRef.current
      );
      if (completionState.shouldFinishLoading) {
        setIsLoading(false);
        stopProcessingTimer();
      }
      setIsInternalDiscussionActive(false);
      if (completionState.shouldAddCanceledMessage) {
        addMessage(USER_STOPPED_RETRY_MESSAGE, MessageSender.System, MessagePurpose.SystemNotification);
      }
      suppressCancellationMessageRef.current = false;
    }
  }, [
    isLoading,
    setIsLoading,
    setGlobalApiKeyStatus,
    startProcessingTimer,
    stopProcessingTimer,
    setFailedStepInfo,
    addMessage,
    cognitoModelDetails,
    museModelDetails,
    executeStep,
    processNotepadUpdateFromAI,
    continueDiscussionAfterSuccessfulRetry,
    failedStepInfo,
    setIsInternalDiscussionActive,
    cancelRequestRef,
    suppressCancellationMessageRef,
  ]);

  return { retryFailedStep };
};
