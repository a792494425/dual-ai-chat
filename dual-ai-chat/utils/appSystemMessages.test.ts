import { describe, expect, it } from 'vitest';
import { MessagePurpose, MessageSender, type ChatMessage } from '../types';
import {
  API_WARNING_PREFIX,
  createApiWarningMessage,
  findWelcomeSystemMessage,
  getApiKeyBannerMessage,
  getInitialSystemMessageText,
  isInitialSystemMessage,
} from './appSystemMessages';
import { WELCOME_MESSAGE_TITLE } from './messageUtils';

const createSystemMessage = (text: string): ChatMessage => ({
  id: 'message-1',
  text,
  sender: MessageSender.System,
  purpose: MessagePurpose.SystemNotification,
  timestamp: new Date('2026-05-23T12:00:00.000Z'),
});

describe('app system messages', () => {
  it('formats API warnings consistently', () => {
    expect(createApiWarningMessage('缺少密钥')).toBe(
      `${API_WARNING_PREFIX}缺少密钥 在此之前，应用程序功能将受限。`
    );
  });

  it('prefers an API warning over the welcome message when config is incomplete', () => {
    expect(getInitialSystemMessageText('缺少密钥', '欢迎')).toBe(
      `${API_WARNING_PREFIX}缺少密钥 在此之前，应用程序功能将受限。`
    );
    expect(getInitialSystemMessageText(null, '欢迎')).toBe('欢迎');
  });

  it('identifies the single initial system message only', () => {
    expect(isInitialSystemMessage(createSystemMessage(WELCOME_MESSAGE_TITLE), 1)).toBe(true);
    expect(isInitialSystemMessage(createSystemMessage(`${API_WARNING_PREFIX}缺少密钥`), 1)).toBe(true);
    expect(isInitialSystemMessage(createSystemMessage(WELCOME_MESSAGE_TITLE), 2)).toBe(false);
    expect(isInitialSystemMessage(undefined, 1)).toBe(false);
  });

  it('finds only the current welcome system message', () => {
    const welcomeMessage = createSystemMessage(`${WELCOME_MESSAGE_TITLE}\n模式：AI 驱动`);
    const oldWelcomeMessage = createSystemMessage('欢迎使用Dual AI Chat');

    expect(findWelcomeSystemMessage([oldWelcomeMessage, welcomeMessage])).toBe(welcomeMessage);
  });

  it('returns provider-specific API banner messages before falling back', () => {
    expect(getApiKeyBannerMessage(
      { isMissing: true, message: 'missing' },
      { useOpenAiApiConfig: true }
    )).toContain('OpenAI API 配置不完整');

    expect(getApiKeyBannerMessage(
      { isInvalid: true, message: 'invalid' },
      { useOpenAiApiConfig: true }
    )).toContain('OpenAI API 密钥无效');

    expect(getApiKeyBannerMessage(
      { message: 'raw provider message' },
      { useOpenAiApiConfig: true }
    )).toBe('raw provider message');

    expect(getApiKeyBannerMessage(
      {},
      { useOpenAiApiConfig: true }
    )).toBeNull();
  });
});
