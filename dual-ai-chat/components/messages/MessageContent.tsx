import type { FC } from 'react';
import { Brain } from 'lucide-react';
import type { ChatMessage } from '../../types';
import { renderMarkdown } from '../../utils/markdownUtils';

interface MessageContentProps {
  image?: ChatMessage['image'];
  isPlaceholderAiMessage: boolean;
  isUser: boolean;
  messageText: string;
  shouldRenderMarkdown: boolean;
  thoughts?: string;
}

const imagePreviewClass =
  'max-w-full max-h-60 rounded-xl object-contain bg-[var(--amc-bg-secondary)] ' +
  'border border-[var(--amc-border-primary)]';

const thoughtsContainerClass =
  'mb-3 rounded-xl bg-[var(--amc-bg-secondary)] border border-[var(--amc-border-primary)] ' +
  'overflow-hidden text-xs group/thoughts';

const thoughtsSummaryClass =
  'px-3 py-2 cursor-pointer font-medium text-[var(--amc-text-tertiary)] ' +
  'hover:bg-[var(--amc-bg-tertiary)] select-none flex items-center gap-2 transition-colors';

const thoughtsBodyClass =
  'px-3 pb-3 pt-1 text-[var(--amc-text-secondary)] whitespace-pre-wrap leading-relaxed ' +
  'border-t border-[var(--amc-border-primary)] font-mono bg-[var(--amc-bg-primary)]';

const placeholderTextClass = 'text-[var(--amc-text-tertiary)] italic text-xs';

export const MessageContent: FC<MessageContentProps> = ({
  image,
  isPlaceholderAiMessage,
  isUser,
  messageText,
  shouldRenderMarkdown,
  thoughts,
}) => {
  const sanitizedHtml = shouldRenderMarkdown && messageText ? renderMarkdown(messageText) : '';

  return (
    <div className={`${isUser ? 'px-4 py-3 text-base' : 'px-1 py-2 text-[0.95rem]'}`}>
      {image && (
        <div className="mb-3">
          <img src={image.previewUrl} alt="上传的附件" className={imagePreviewClass} />
        </div>
      )}

      {thoughts && (
        <details className={thoughtsContainerClass}>
          <summary className={thoughtsSummaryClass}>
            <Brain size={14} className="text-[var(--amc-text-tertiary)] group-hover/thoughts:text-[var(--amc-text-primary)]" />
            <span>思考过程</span>
          </summary>
          <div className={thoughtsBodyClass}>
            {thoughts}
          </div>
        </details>
      )}

      {shouldRenderMarkdown ? (
        <div
          className="chat-markdown-content text-[var(--amc-text-secondary)]"
          dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
        />
      ) : (
        <div className={`whitespace-pre-wrap ${isPlaceholderAiMessage ? placeholderTextClass : ''}`}>
          {messageText}
        </div>
      )}
    </div>
  );
};
