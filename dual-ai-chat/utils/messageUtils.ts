import { DiscussionMode } from '../types';

export const WELCOME_MESSAGE_TITLE = 'Dual AI Chat 已就绪';

export const extractWelcomeLineValue = (line: string): string => {
  const separatorIndex = line.indexOf('：');
  if (separatorIndex === -1) return line;

  const value = line.slice(separatorIndex + 1);
  return value || line;
};

export const getWelcomeMessageText = (
  cognitoModelName: string,
  museModelName: string,
  discussionMode: DiscussionMode,
  manualFixedTurns: number
): string => {
  const modeInfo = discussionMode === DiscussionMode.FixedTurns
    ? `固定轮次 (${manualFixedTurns}轮)`
    : "AI 驱动 (自动)";

  return `${WELCOME_MESSAGE_TITLE}\n模式：${modeInfo}\nCognito：${cognitoModelName}\nMuse：${museModelName}`;
};
