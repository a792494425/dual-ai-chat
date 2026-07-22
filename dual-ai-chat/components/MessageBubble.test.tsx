import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MessagePurpose, MessageSender, type ChatMessage } from '../types';
import { WELCOME_MESSAGE_TITLE } from '../utils/messageUtils';
import MessageBubble from './MessageBubble';

const createWelcomeMessage = (text: string): ChatMessage => ({
  id: 'welcome-message',
  text,
  sender: MessageSender.System,
  purpose: MessagePurpose.SystemNotification,
  timestamp: new Date('2026-05-23T12:00:00.000Z'),
});

describe('MessageBubble welcome card', () => {
  it('keeps the full value after the first Chinese colon', () => {
    const html = renderToStaticMarkup(
      <MessageBubble
        message={createWelcomeMessage([
          WELCOME_MESSAGE_TITLE,
          '模式：固定轮次 (2轮)',
          'Cognito：自定义：逻辑模型',
          'Muse：自定义：创意模型',
        ].join('\n'))}
      />
    );

    expect(html).toContain('自定义：逻辑模型');
    expect(html).toContain('自定义：创意模型');
  });
});
