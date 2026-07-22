import { MessagePurpose } from '../../types';
import { WELCOME_MESSAGE_TITLE } from '../../utils/messageUtils';

const LEGACY_WELCOME_MESSAGE_TITLE = '欢迎使用Dual AI Chat';

export const isSystemErrorMessage = (messageText: string, purpose: MessagePurpose): boolean => {
  if (purpose !== MessagePurpose.SystemNotification) return false;

  const lowerText = messageText.toLowerCase();
  return (
    lowerText.includes('error') ||
    lowerText.includes('错误') ||
    lowerText.includes('警告') ||
    lowerText.includes('critical') ||
    lowerText.includes('严重') ||
    lowerText.includes('失败')
  );
};

export const isWelcomeSystemMessage = (messageText: string): boolean => {
  return messageText.includes(WELCOME_MESSAGE_TITLE) || messageText.includes(LEGACY_WELCOME_MESSAGE_TITLE);
};

export const getPurposeBadge = (purpose: MessagePurpose): { text: string; className: string } | null => {
  switch (purpose) {
    case MessagePurpose.CognitoToMuse:
      return {
        text: '逻辑 > 创意',
        className: 'text-[var(--amc-text-tertiary)] bg-[var(--amc-bg-secondary)] border-[var(--amc-border-primary)]',
      };
    case MessagePurpose.MuseToCognito:
      return {
        text: '创意 > 逻辑',
        className: 'text-[var(--amc-text-tertiary)] bg-[var(--amc-bg-secondary)] border-[var(--amc-border-primary)]',
      };
    case MessagePurpose.FinalResponse:
      return {
        text: '最终答案',
        className: 'text-[var(--amc-text-primary)] bg-[var(--amc-bg-tertiary)] border-[var(--amc-border-secondary)] font-medium',
      };
    default:
      return null;
  }
};
