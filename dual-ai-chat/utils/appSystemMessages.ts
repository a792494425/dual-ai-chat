import { MessagePurpose, MessageSender, type ApiKeyStatus, type ChatMessage } from '../types';
import { WELCOME_MESSAGE_TITLE } from './messageUtils';

export const API_WARNING_PREFIX = '严重警告：';

export interface ActiveApiConfigFlags {
  useOpenAiApiConfig: boolean;
}

export const createApiWarningMessage = (missingKeyMessage: string): string => (
  `${API_WARNING_PREFIX}${missingKeyMessage} 在此之前，应用程序功能将受限。`
);

export const getInitialSystemMessageText = (
  missingKeyMessage: string | null,
  welcomeText: string
): string => missingKeyMessage ? createApiWarningMessage(missingKeyMessage) : welcomeText;

export const isInitialSystemMessage = (
  message: ChatMessage | undefined,
  messageCount: number
): boolean => (
  messageCount === 1 &&
  message?.sender === MessageSender.System &&
  message.purpose === MessagePurpose.SystemNotification &&
  (
    message.text.startsWith(WELCOME_MESSAGE_TITLE) ||
    message.text.startsWith(API_WARNING_PREFIX)
  )
);

export const findWelcomeSystemMessage = (messages: ChatMessage[]): ChatMessage | undefined => (
  messages.find(message => (
    message.sender === MessageSender.System &&
    message.purpose === MessagePurpose.SystemNotification &&
    message.text.startsWith(WELCOME_MESSAGE_TITLE)
  ))
);

export const getApiKeyBannerMessage = (
  apiKeyStatus: ApiKeyStatus,
  config: ActiveApiConfigFlags
): string | null => {
  if (!apiKeyStatus.message) return null;

  if (config.useOpenAiApiConfig) {
    if (apiKeyStatus.isMissing) {
      return 'OpenAI API 配置不完整 (需基地址和Cognito/Muse模型ID)。请在设置中提供。';
    }
    if (apiKeyStatus.isInvalid) {
      return '提供的 OpenAI API 密钥无效或无法访问服务。请检查设置和网络。';
    }
  }

  return apiKeyStatus.message;
};
