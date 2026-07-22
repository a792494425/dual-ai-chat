import { useState, type FC } from 'react';
import { MessageSender, MessagePurpose, type ChatMessage, type FailedStepPayload } from '../types';
import { Copy, Check } from 'lucide-react';
import { logError } from '../utils/logger';
import { MessageAvatar } from './messages/MessageAvatar';
import { MessageContent } from './messages/MessageContent';
import { SystemNoticeBubble } from './messages/SystemNoticeBubble';
import { WelcomeMessageCard } from './messages/WelcomeMessageCard';
import { getPurposeBadge, isSystemErrorMessage, isWelcomeSystemMessage } from './messages/messagePresentation';

interface MessageBubbleProps {
  message: ChatMessage;
  onManualRetry?: (payload: FailedStepPayload) => void;
  failedStepPayloadForThisMessage?: FailedStepPayload | null;
}

const assistantBubbleBaseClass = 'relative max-w-[95%] sm:max-w-[85%] lg:max-w-[78%]';

const userBubbleClass =
  'bg-[var(--amc-bg-tertiary)] text-[var(--amc-text-primary)] rounded-2xl rounded-tr-sm ' +
  'border border-transparent';

const assistantBubbleClass = 'bg-transparent text-[var(--amc-text-primary)] rounded-2xl';

const assistantCopyButtonClass =
  'text-[var(--amc-text-tertiary)] hover:text-[var(--amc-text-primary)] transition-colors ' +
  'opacity-100 sm:opacity-0 sm:group-hover:opacity-100';

const userCopyButtonClass =
  `absolute top-2 right-2 p-1 ${assistantCopyButtonClass}`;

const timestampClass =
  'px-1 pb-1 text-right text-[10px] text-[var(--amc-text-tertiary)] opacity-70 ' +
  'sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-70';

const MessageBubble: FC<MessageBubbleProps> = ({ message, onManualRetry, failedStepPayloadForThisMessage }) => {
  const { text: messageText, sender, purpose, timestamp, durationMs, image, thoughts } = message;
  const formattedTime = new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const [isCopied, setIsCopied] = useState(false);

  if (purpose === MessagePurpose.SystemNotification) {
    const isError = isSystemErrorMessage(messageText, purpose);
    if (isWelcomeSystemMessage(messageText)) {
      return <WelcomeMessageCard messageText={messageText} />;
    }

    return (
      <SystemNoticeBubble
        messageText={messageText}
        isError={isError}
        failedStepPayload={failedStepPayloadForThisMessage}
        onManualRetry={onManualRetry}
      />
    );
  }

  const isUser = sender === MessageSender.User;
  const showDuration = durationMs !== undefined && durationMs > 0 && !isUser;
  const purposeBadge = getPurposeBadge(purpose);

  const isPlaceholderAiMessage = !isUser && messageText.startsWith("(AI") && messageText.endsWith(")");
  const shouldRenderMarkdown = !isUser && !isPlaceholderAiMessage;
  const bubbleClass = `${assistantBubbleBaseClass} ${isUser ? userBubbleClass : assistantBubbleClass}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      logError('Failed to copy text: ', err);
    }
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} group mb-4`}>
      {!isUser && (
        <div className="mr-3 pt-1 hidden sm:block">
          <MessageAvatar sender={sender} />
        </div>
      )}

      <div className={bubbleClass}>

        {!isUser && (
           <div className="flex items-center justify-between px-1 py-1.5">
              <div className="flex items-center space-x-2">
                 <div className="sm:hidden mr-1">
                    <MessageAvatar sender={sender} />
                 </div>
                 <span className="text-xs font-medium text-[var(--amc-text-tertiary)]">
                    {sender}
                 </span>
                 {purposeBadge && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border ${purposeBadge.className}`}>
                       {purposeBadge.text}
                    </span>
                 )}
              </div>
              <div className="flex items-center space-x-2">
                 {showDuration && <span className="text-[10px] text-[var(--amc-text-tertiary)]">{(durationMs / 1000).toFixed(2)}s</span>}
                 <button
                    onClick={handleCopy}
                    className={assistantCopyButtonClass}
                    title="复制"
                 >
                    {isCopied ? <Check size={14} className="text-[var(--amc-success)]" /> : <Copy size={14} />}
                 </button>
              </div>
           </div>
        )}

        {isUser && (
           <button
              onClick={handleCopy}
              className={userCopyButtonClass}
              title="复制"
           >
              {isCopied ? <Check size={14} /> : <Copy size={14} />}
           </button>
        )}

        <MessageContent
          image={image}
          isPlaceholderAiMessage={isPlaceholderAiMessage}
          isUser={isUser}
          messageText={messageText}
          shouldRenderMarkdown={shouldRenderMarkdown}
          thoughts={thoughts}
        />

        <div className={timestampClass}>
           {formattedTime}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
