import { useCallback } from 'react';
import {
  MessageSender,
  MessagePurpose,
  type AddMessage,
  type AiModel,
  type AiImagePart,
  type AiResponsePayload,
  type HandledError,
  type OpenAiImagePart,
  type ParsedAIResponse,
} from '../types';
import { generateOpenAiResponse } from '../services/openaiService';
import { MAX_AUTO_RETRIES, RETRY_DELAY_BASE_MS } from '../constants';
import { parseAIResponse } from '../utils/aiResponseParser';
import {
  USER_CANCELLED_OPERATION_MESSAGE,
  isApiKeyErrorMessage,
  isCancellationErrorMessage,
} from '../utils/chatFlow';
import { waitForRetryDelay } from '../utils/stepExecution';
import { useChatState } from './useChatState';

interface UseStepExecutorProps {
  state: ReturnType<typeof useChatState>;
  addMessage: AddMessage;
  setGlobalApiKeyStatus: (status: { isMissing?: boolean, isInvalid?: boolean, message?: string }) => void;

  cognitoSystemPrompt: string;
  museSystemPrompt: string;
  openAiApiKey: string;
  openAiApiBaseUrl: string;
}

interface ExecuteStepParams {
  stepIdentifier: string;
  prompt: string;
  modelDetails: AiModel;
  sender: MessageSender;
  purpose: MessagePurpose;
  imageApiPart?: AiImagePart;
  flowContext?: {
    userInput: string;
    imageApiPart?: AiImagePart;
    discussionLogBeforeFailure: string[];
    currentTurnIndexForResume?: number;
    previousAISignaledStopForResume?: boolean;
  };
}

const toOpenAiImagePart = (imageApiPart?: AiImagePart): OpenAiImagePart | undefined => {
  if (!imageApiPart) return undefined;

  return {
    mimeType: imageApiPart.inlineData.mimeType,
    data: imageApiPart.inlineData.data,
  };
};

export const useStepExecutor = ({
  state,
  addMessage,
  setGlobalApiKeyStatus,
  cognitoSystemPrompt,
  museSystemPrompt,
  openAiApiKey,
  openAiApiBaseUrl,
}: UseStepExecutorProps) => {
  const executeStep = useCallback(async ({
    stepIdentifier,
    prompt,
    modelDetails,
    sender,
    purpose,
    imageApiPart,
    flowContext,
  }: ExecuteStepParams): Promise<ParsedAIResponse> => {
    let stepSuccess = false;
    let parsedResponse: ParsedAIResponse | null = null;
    let autoRetryCount = 0;

    const systemInstructionToUse = sender === MessageSender.Cognito ? cognitoSystemPrompt : museSystemPrompt;

    while (autoRetryCount <= MAX_AUTO_RETRIES && !stepSuccess) {
      if (state.cancelRequestRef.current) throw new Error(USER_CANCELLED_OPERATION_MESSAGE);
      try {
        let result: AiResponsePayload;
        const currentOpenAiModelId = modelDetails.apiName;

        result = await generateOpenAiResponse(
          prompt,
          currentOpenAiModelId,
          openAiApiKey,
          openAiApiBaseUrl,
          modelDetails.supportsSystemInstruction ? systemInstructionToUse : undefined,
          toOpenAiImagePart(imageApiPart),
          state.abortControllerRef.current?.signal
        );

        if (state.cancelRequestRef.current) throw new Error(USER_CANCELLED_OPERATION_MESSAGE);

        if (result.error) {
          if (result.error === 'AbortError' || isCancellationErrorMessage(result.text)) {
            throw new Error(USER_CANCELLED_OPERATION_MESSAGE);
          }

          if (result.error === "API key not configured" || result.error.toLowerCase().includes("api key not provided")) {
            setGlobalApiKeyStatus({ isMissing: true, message: result.text });
            throw new Error(result.text);
          }
          if (result.error === "API key invalid or permission denied") {
            setGlobalApiKeyStatus({ isInvalid: true, message: result.text });
            throw new Error(result.text);
          }
          throw new Error(result.text || "AI 响应错误");
        }
        setGlobalApiKeyStatus({ isMissing: false, isInvalid: false, message: undefined });
        parsedResponse = parseAIResponse(result.text);
        addMessage(parsedResponse.spokenText, sender, purpose, result.durationMs, undefined, result.thoughts);

        stepSuccess = true;
      } catch (e) {
        const error = e as HandledError;

        if (state.cancelRequestRef.current || error.name === 'AbortError' || isCancellationErrorMessage(error.message)) {
          throw new Error(USER_CANCELLED_OPERATION_MESSAGE);
        }

        if (isApiKeyErrorMessage(error.message)) {
          throw error;
        }

        if (autoRetryCount < MAX_AUTO_RETRIES) {
          const retryNotice = `[${sender} - ${stepIdentifier}] 调用失败，重试 (${autoRetryCount + 1}/${MAX_AUTO_RETRIES})... ${error.message}`;
          addMessage(retryNotice, MessageSender.System, MessagePurpose.SystemNotification);
          await waitForRetryDelay(
            RETRY_DELAY_BASE_MS * (autoRetryCount + 1),
            state.abortControllerRef.current?.signal
          );
        } else {
          const failureNotice = `[${sender} - ${stepIdentifier}] 在 ${MAX_AUTO_RETRIES + 1} 次尝试后失败: ${error.message} 可手动重试。`;
          const errorMsgId = addMessage(failureNotice, MessageSender.System, MessagePurpose.SystemNotification);

          state.setFailedStepInfo({
            stepIdentifier,
            prompt,
            modelName: modelDetails.apiName,
            systemInstruction: modelDetails.supportsSystemInstruction ? systemInstructionToUse : undefined,
            imageApiPart,
            sender,
            purpose,
            originalSystemErrorMsgId: errorMsgId,
            userInputForFlow: flowContext?.userInput || "",
            imageApiPartForFlow: flowContext?.imageApiPart,
            discussionLogBeforeFailure: flowContext?.discussionLogBeforeFailure || [],
            currentTurnIndexForResume: flowContext?.currentTurnIndexForResume,
            previousAISignaledStopForResume: flowContext?.previousAISignaledStopForResume
          });
          state.setIsInternalDiscussionActive(false);
          error.isHandled = true;
          throw error;
        }
      }
      autoRetryCount++;
    }
    if (!parsedResponse) {
      state.setIsInternalDiscussionActive(false);
      throw new Error("AI响应处理失败");
    }
    return parsedResponse;
  }, [
    state, addMessage, cognitoSystemPrompt, museSystemPrompt,
    openAiApiKey, openAiApiBaseUrl,
    setGlobalApiKeyStatus
  ]);

  return { executeStep };
};
