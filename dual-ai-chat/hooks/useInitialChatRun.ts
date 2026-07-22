import { useCallback } from 'react';
import {
  MessageSender,
  MessagePurpose,
  DiscussionMode,
  type AiImagePart,
  type ChatMessage,
  type ChatLogicCommonDependencies,
  type HandledError,
} from '../types';
import { fileToBase64 } from '../utils/fileUtils';
import { buildCognitoInitialPrompt, buildFinalAnswerPrompt } from '../utils/promptBuilder';
import {
  CHAT_FLOW_STEP_IDS,
  USER_CANCELLED_OPERATION_MESSAGE,
  USER_STOPPED_RESPONSE_MESSAGE,
  getImageContextInstruction,
  isApiKeyErrorMessage,
  isCancellationErrorMessage,
} from '../utils/chatFlow';
import { logError } from '../utils/logger';
import { useChatState } from './useChatState';
import { useStepExecutor } from './useStepExecutor';
import { useDiscussionLoop } from './useDiscussionLoop';

interface UseInitialChatRunProps extends ChatLogicCommonDependencies {
  state: ReturnType<typeof useChatState>;
  executeStep: ReturnType<typeof useStepExecutor>['executeStep'];
  runDiscussionLoop: ReturnType<typeof useDiscussionLoop>['runDiscussionLoop'];
}

interface CancellationMessageDecision {
  wasCanceled: boolean;
  hasFailedStepInfo: boolean;
  shouldSuppressCancellationMessage: boolean;
}

export const shouldShowCancellationMessage = ({
  wasCanceled,
  hasFailedStepInfo,
  shouldSuppressCancellationMessage,
}: CancellationMessageDecision): boolean => {
  return wasCanceled && !hasFailedStepInfo && !shouldSuppressCancellationMessage;
};

export const useInitialChatRun = ({
  state,
  executeStep,
  runDiscussionLoop,
  addMessage,
  processNotepadUpdateFromAI,
  setGlobalApiKeyStatus,
  cognitoModelDetails,
  discussionMode,
  manualFixedTurns,
  getCurrentNotepadContent,
  startProcessingTimer,
  stopProcessingTimer,
}: UseInitialChatRunProps) => {
  const {
    isLoading, setIsLoading,
    setFailedStepInfo,
    setDiscussionLog,
    setCurrentDiscussionTurn,
    setIsInternalDiscussionActive,
    cancelRequestRef,
    suppressCancellationMessageRef,
    failedStepInfo,
    setLastCompletedTurnCount
  } = state;

  const startChatProcessing = useCallback(async (userInput: string, imageFile?: File | null) => {
    if (isLoading) return;
    if (!userInput.trim() && !imageFile) return;

    cancelRequestRef.current = false;
    suppressCancellationMessageRef.current = false;
    if (state.abortControllerRef.current) {
      state.abortControllerRef.current.abort();
    }
    state.abortControllerRef.current = new AbortController();

    setIsLoading(true);
    setFailedStepInfo(null);
    setDiscussionLog([]);
    setCurrentDiscussionTurn(0);
    setIsInternalDiscussionActive(false);
    setGlobalApiKeyStatus({});
    startProcessingTimer();

    let userImageForDisplay: ChatMessage['image'] | undefined = undefined;
    let imageApiPart: AiImagePart | undefined = undefined;

    if (imageFile) {
      try {
        const base64Data = await fileToBase64(imageFile);
        const imageDataUrl = `data:${imageFile.type};base64,${base64Data}`;
        userImageForDisplay = {
          previewUrl: imageDataUrl,
          dataUrl: imageDataUrl,
          name: imageFile.name,
          type: imageFile.type,
        };
        imageApiPart = { inlineData: { mimeType: imageFile.type, data: base64Data } };
      } catch (error) {
        logError("图片处理失败:", error);
        addMessage("图片处理失败，请重试。", MessageSender.System, MessagePurpose.SystemNotification);
        setIsLoading(false);
        stopProcessingTimer();
        return;
      }
    }

    addMessage(userInput, MessageSender.User, MessagePurpose.UserInput, undefined, userImageForDisplay);

    const currentLocalDiscussionLog: string[] = [];
    let lastTurnTextForLog = "";

    const imageInstructionForAI = getImageContextInstruction(Boolean(imageApiPart));

    try {
      const cognitoInitialStepIdentifier = CHAT_FLOW_STEP_IDS.cognitoInitialToMuse;
      const cognitoInitialNotice =
        `${MessageSender.Cognito} 正在为 ${MessageSender.Muse} 准备第一个观点 ` +
        `(使用 ${cognitoModelDetails.name})...`;
      addMessage(cognitoInitialNotice, MessageSender.System, MessagePurpose.SystemNotification);

      const cognitoPromptText = buildCognitoInitialPrompt(
        userInput,
        imageInstructionForAI,
        getCurrentNotepadContent(),
        discussionMode
      );

      const cognitoParsedResponse = await executeStep({
        stepIdentifier: cognitoInitialStepIdentifier,
        prompt: cognitoPromptText,
        modelDetails: cognitoModelDetails,
        sender: MessageSender.Cognito,
        purpose: MessagePurpose.CognitoToMuse,
        imageApiPart,
        flowContext: {
          userInput,
          imageApiPart,
          discussionLogBeforeFailure: [],
        },
      });
      if (cancelRequestRef.current) throw new Error(USER_CANCELLED_OPERATION_MESSAGE);
      const notepadError = processNotepadUpdateFromAI(cognitoParsedResponse, MessageSender.Cognito, addMessage);
      lastTurnTextForLog = cognitoParsedResponse.spokenText;
      currentLocalDiscussionLog.push(`${MessageSender.Cognito}: ${lastTurnTextForLog}`);
      if (notepadError) {
        currentLocalDiscussionLog.push(`(System Note: ${notepadError})`);
      }
      setDiscussionLog([...currentLocalDiscussionLog]);

      setIsInternalDiscussionActive(true);
      setCurrentDiscussionTurn(0);

      const previousAISignaledStop = discussionMode === DiscussionMode.AiDriven && (cognitoParsedResponse.discussionShouldEnd || false);
      if (previousAISignaledStop) {
        const waitingForMuseNotice = `${MessageSender.Cognito} 已建议结束讨论。等待 ${MessageSender.Muse} 的回应。`;
        addMessage(waitingForMuseNotice, MessageSender.System, MessagePurpose.SystemNotification);
      }

      const loopResult = await runDiscussionLoop({
        startTurn: 0,
        initialLog: currentLocalDiscussionLog,
        initialLastTurnText: lastTurnTextForLog,
        initialPreviousAISignaledStop: previousAISignaledStop,
        skipMuseInFirstTurn: false,
        userInput,
        imageInstruction: imageInstructionForAI,
        imageApiPart,
      });

      const finalTurnForStats = loopResult.finalTurnForStats;
      const resultingLog = loopResult.localDiscussionLog;

      if (cancelRequestRef.current) throw new Error(USER_CANCELLED_OPERATION_MESSAGE);

      const finalAnswerStepIdentifier = CHAT_FLOW_STEP_IDS.cognitoFinalAnswer;
      const finalAnswerNotice =
        `${MessageSender.Cognito} 正在综合讨论内容，准备最终答案 ` +
        `(使用 ${cognitoModelDetails.name})...`;
      addMessage(finalAnswerNotice, MessageSender.System, MessagePurpose.SystemNotification);

      const finalAnswerPromptText = buildFinalAnswerPrompt(
        userInput,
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
        imageApiPart,
        flowContext: {
          userInput,
          imageApiPart,
          discussionLogBeforeFailure: [...resultingLog],
        },
      });
      if (cancelRequestRef.current) throw new Error(USER_CANCELLED_OPERATION_MESSAGE);
      processNotepadUpdateFromAI(finalAnswerParsedResponse, MessageSender.Cognito, addMessage);

      if (discussionMode === DiscussionMode.FixedTurns) {
        setLastCompletedTurnCount(manualFixedTurns);
      } else {
        setLastCompletedTurnCount(finalTurnForStats + 1);
      }

    } catch (error) {
      const e = error as HandledError;
      if (!cancelRequestRef.current && !isCancellationErrorMessage(e.message) && !isApiKeyErrorMessage(e.message) && !e.isHandled) {
        logError("聊天流程中发生错误:", error);
        addMessage(`错误: ${e.message}`, MessageSender.System, MessagePurpose.SystemNotification);
      }
      setIsInternalDiscussionActive(false);
    } finally {
      setIsLoading(false);
      stopProcessingTimer();
      setIsInternalDiscussionActive(false);

      if (cancelRequestRef.current && !failedStepInfo) {
        setLastCompletedTurnCount(0);
      }

      if (shouldShowCancellationMessage({
        wasCanceled: cancelRequestRef.current,
        hasFailedStepInfo: Boolean(failedStepInfo),
        shouldSuppressCancellationMessage: suppressCancellationMessageRef.current,
      })) {
        addMessage(USER_STOPPED_RESPONSE_MESSAGE, MessageSender.System, MessagePurpose.SystemNotification);
      }
      suppressCancellationMessageRef.current = false;
    }
  }, [
    isLoading,
    setIsLoading,
    setFailedStepInfo,
    setDiscussionLog,
    setCurrentDiscussionTurn,
    runDiscussionLoop,
    setIsInternalDiscussionActive,
    setGlobalApiKeyStatus,
    startProcessingTimer,
    stopProcessingTimer,
    addMessage,
    processNotepadUpdateFromAI,
    cognitoModelDetails,
    discussionMode,
    manualFixedTurns,
    getCurrentNotepadContent,
    executeStep,
    failedStepInfo,
    setLastCompletedTurnCount,
    cancelRequestRef,
    suppressCancellationMessageRef,
  ]);

  return { startChatProcessing };
};
