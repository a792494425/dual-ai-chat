import { useCallback } from 'react';
import {
  MessageSender,
  MessagePurpose,
  DiscussionMode,
  type AiImagePart,
  type ChatLogicCommonDependencies,
} from '../types';
import { buildDiscussionTurnPrompt } from '../utils/promptBuilder';
import { getCognitoReplyStepId, getMuseReplyStepId } from '../utils/chatFlow';
import { useChatState } from './useChatState';
import { useStepExecutor } from './useStepExecutor';

interface UseDiscussionLoopProps extends ChatLogicCommonDependencies {
  state: ReturnType<typeof useChatState>;
  executeStep: ReturnType<typeof useStepExecutor>['executeStep'];
}

interface RunDiscussionLoopParams {
  startTurn: number;
  initialLog: string[];
  initialLastTurnText: string;
  initialPreviousAISignaledStop: boolean;
  skipMuseInFirstTurn: boolean;
  userInput: string;
  imageInstruction: string;
  imageApiPart?: AiImagePart;
}

export const useDiscussionLoop = ({
  state,
  executeStep,
  addMessage,
  processNotepadUpdateFromAI,
  cognitoModelDetails,
  museModelDetails,
  discussionMode,
  manualFixedTurns,
  getCurrentNotepadContent,
}: UseDiscussionLoopProps) => {
  const {
    cancelRequestRef,
    setIsInternalDiscussionActive,
    setCurrentDiscussionTurn,
    setDiscussionLog,
  } = state;

  const runDiscussionLoop = useCallback(async (params: RunDiscussionLoopParams) => {
    let localDiscussionLog = [...params.initialLog];
    let localLastTurnText = params.initialLastTurnText;
    let localPreviousAISignaledStop = params.initialPreviousAISignaledStop;
    let finalTurnForStats = params.startTurn;
    let skipMuseInFirstTurn = params.skipMuseInFirstTurn;

    const appendTurnToLog = (sender: MessageSender, spokenText: string, notepadError: string | null) => {
      localLastTurnText = spokenText;
      localDiscussionLog = [
        ...localDiscussionLog,
        `${sender}: ${spokenText}`,
        ...(notepadError ? [`(System Note: ${notepadError})`] : []),
      ];
      setDiscussionLog(localDiscussionLog);
    };

    const handleAiDrivenStopSignal = (
      currentSender: MessageSender,
      waitingForSender: MessageSender,
      previousSenderHadSignaledStop: boolean
    ): boolean => {
      if (discussionMode !== DiscussionMode.AiDriven || !localPreviousAISignaledStop) {
        return false;
      }

      if (previousSenderHadSignaledStop) {
        const agreementNotice = `双方AI (${waitingForSender} 和 ${currentSender}) 已同意结束讨论。`;
        addMessage(agreementNotice, MessageSender.System, MessagePurpose.SystemNotification);
        setIsInternalDiscussionActive(false);
        return true;
      }

      const waitingNotice = `${currentSender} 已建议结束讨论。等待 ${waitingForSender} 的回应。`;
      addMessage(waitingNotice, MessageSender.System, MessagePurpose.SystemNotification);
      return false;
    };

    setIsInternalDiscussionActive(true);

    for (let turn = params.startTurn; ; turn++) {
      setCurrentDiscussionTurn(turn);
      finalTurnForStats = turn;

      if (cancelRequestRef.current) break;
      if (discussionMode === DiscussionMode.FixedTurns && turn >= manualFixedTurns) break;
      if (discussionMode === DiscussionMode.AiDriven && localPreviousAISignaledStop && skipMuseInFirstTurn && turn > params.startTurn) break;

      if (!(skipMuseInFirstTurn && turn === params.startTurn)) {
        const museStepIdentifier = getMuseReplyStepId(turn);
        const museReplyNotice =
          `${MessageSender.Muse} 正在回应 ${MessageSender.Cognito} ` +
          `(使用 ${museModelDetails.name})...`;
        addMessage(museReplyNotice, MessageSender.System, MessagePurpose.SystemNotification);

        const musePromptText = buildDiscussionTurnPrompt(
          params.userInput,
          params.imageInstruction,
          localDiscussionLog,
          localLastTurnText,
          getCurrentNotepadContent(),
          discussionMode,
          localPreviousAISignaledStop,
          MessageSender.Muse
        );

        const museParsedResponse = await executeStep({
          stepIdentifier: museStepIdentifier,
          prompt: musePromptText,
          modelDetails: museModelDetails,
          sender: MessageSender.Muse,
          purpose: MessagePurpose.MuseToCognito,
          imageApiPart: params.imageApiPart,
          flowContext: {
            userInput: params.userInput,
            imageApiPart: params.imageApiPart,
            discussionLogBeforeFailure: [...localDiscussionLog],
            currentTurnIndexForResume: turn,
            previousAISignaledStopForResume: localPreviousAISignaledStop,
          },
        });
        if (cancelRequestRef.current) break;
        const museNotepadError = processNotepadUpdateFromAI(museParsedResponse, MessageSender.Muse, addMessage);

        const signalFromCognitoBeforeMuse = localPreviousAISignaledStop;
        appendTurnToLog(MessageSender.Muse, museParsedResponse.spokenText, museNotepadError);
        localPreviousAISignaledStop = museParsedResponse.discussionShouldEnd || false;

        if (handleAiDrivenStopSignal(MessageSender.Muse, MessageSender.Cognito, signalFromCognitoBeforeMuse)) {
          break;
        }
      }

      skipMuseInFirstTurn = false;

      if (cancelRequestRef.current) break;
      if (discussionMode === DiscussionMode.FixedTurns && turn >= manualFixedTurns - 1) {
        setIsInternalDiscussionActive(false);
        break;
      }

      const cognitoReplyStepIdentifier = getCognitoReplyStepId(turn);
      const cognitoReplyNotice =
        `${MessageSender.Cognito} 正在回应 ${MessageSender.Muse} ` +
        `(使用 ${cognitoModelDetails.name})...`;
      addMessage(cognitoReplyNotice, MessageSender.System, MessagePurpose.SystemNotification);

      const cognitoReplyPromptText = buildDiscussionTurnPrompt(
        params.userInput,
        params.imageInstruction,
        localDiscussionLog,
        localLastTurnText,
        getCurrentNotepadContent(),
        discussionMode,
        localPreviousAISignaledStop,
        MessageSender.Cognito
      );

      const cognitoReplyParsedResponse = await executeStep({
        stepIdentifier: cognitoReplyStepIdentifier,
        prompt: cognitoReplyPromptText,
        modelDetails: cognitoModelDetails,
        sender: MessageSender.Cognito,
        purpose: MessagePurpose.CognitoToMuse,
        imageApiPart: params.imageApiPart,
        flowContext: {
          userInput: params.userInput,
          imageApiPart: params.imageApiPart,
          discussionLogBeforeFailure: [...localDiscussionLog],
          currentTurnIndexForResume: turn,
          previousAISignaledStopForResume: localPreviousAISignaledStop,
        },
      });
      if (cancelRequestRef.current) break;
      const cognitoNotepadError = processNotepadUpdateFromAI(cognitoReplyParsedResponse, MessageSender.Cognito, addMessage);

      const signalFromMuseBeforeCognito = localPreviousAISignaledStop;
      appendTurnToLog(MessageSender.Cognito, cognitoReplyParsedResponse.spokenText, cognitoNotepadError);
      localPreviousAISignaledStop = cognitoReplyParsedResponse.discussionShouldEnd || false;

      if (handleAiDrivenStopSignal(MessageSender.Cognito, MessageSender.Muse, signalFromMuseBeforeCognito)) {
        break;
      }
    }

    setIsInternalDiscussionActive(false);
    return { localDiscussionLog, finalTurnForStats };

  }, [
    addMessage,
    executeStep,
    processNotepadUpdateFromAI,
    setDiscussionLog,
    discussionMode,
    manualFixedTurns,
    cognitoModelDetails,
    museModelDetails,
    getCurrentNotepadContent,
    setIsInternalDiscussionActive,
    setCurrentDiscussionTurn,
    cancelRequestRef,
  ]);

  return { runDiscussionLoop };
};
