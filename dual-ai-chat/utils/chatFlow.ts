export const USER_CANCELLED_OPERATION_MESSAGE = '用户取消操作';
export const USER_STOPPED_RESPONSE_MESSAGE = '用户已停止AI响应。';
export const USER_STOPPED_RETRY_MESSAGE = '用户已停止手动重试。';
export const IMAGE_CONTEXT_INSTRUCTION = '用户还提供了一张图片。请在您的分析和回复中同时考虑此图片和文本查询。';

export const CHAT_FLOW_STEP_IDS = {
  cognitoInitialToMuse: 'cognito-initial-to-muse',
  cognitoFinalAnswer: 'cognito-final-answer',
} as const;

export const CHAT_FLOW_STEP_PREFIXES = {
  museReplyToCognito: 'muse-reply-to-cognito-turn-',
  cognitoReplyToMuse: 'cognito-reply-to-muse-turn-',
} as const;

export const getMuseReplyStepId = (turn: number): string => (
  `${CHAT_FLOW_STEP_PREFIXES.museReplyToCognito}${turn}`
);

export const getCognitoReplyStepId = (turn: number): string => (
  `${CHAT_FLOW_STEP_PREFIXES.cognitoReplyToMuse}${turn}`
);

export const isFinalAnswerStep = (stepIdentifier: string): boolean => (
  stepIdentifier === CHAT_FLOW_STEP_IDS.cognitoFinalAnswer
);

export const isMuseReplyStep = (stepIdentifier: string): boolean => (
  stepIdentifier.startsWith(CHAT_FLOW_STEP_PREFIXES.museReplyToCognito)
);

export const isCognitoReplyStep = (stepIdentifier: string): boolean => (
  stepIdentifier.startsWith(CHAT_FLOW_STEP_PREFIXES.cognitoReplyToMuse)
);

export const getImageContextInstruction = (hasImage: boolean): string => (
  hasImage ? IMAGE_CONTEXT_INSTRUCTION : ''
);

export const isCancellationErrorMessage = (message: string): boolean => (
  message === USER_CANCELLED_OPERATION_MESSAGE
);

export const isApiKeyErrorMessage = (message: string): boolean => (
  /API\s*密钥/i.test(message) || message.toLowerCase().includes('api key')
);
