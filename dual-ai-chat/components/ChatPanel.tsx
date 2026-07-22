import { useRef, useState, useEffect, useCallback, type FC } from 'react';
import { DiscussionMode, type ChatMessage, type FailedStepPayload } from '../types';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (message: string, imageFile?: File | null) => void;
  isLoading: boolean;
  isApiKeyMissing: boolean;
  onStopGenerating: () => void;
  isInternalDiscussionActive: boolean;
  currentDiscussionTurn: number;
  discussionMode: DiscussionMode;
  manualFixedTurns: number;
  currentTotalProcessingTimeMs: number;
  failedStepInfo: FailedStepPayload | null;
  onManualRetry: (payload: FailedStepPayload) => void;
}

const ChatPanel: FC<ChatPanelProps> = ({
  messages,
  onSendMessage,
  isLoading,
  isApiKeyMissing,
  onStopGenerating,
  isInternalDiscussionActive,
  currentDiscussionTurn,
  discussionMode,
  manualFixedTurns,
  currentTotalProcessingTimeMs,
  failedStepInfo,
  onManualRetry,
}) => {
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [isAutoScrollEnabled, setIsAutoScrollEnabled] = useState<boolean>(true);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior,
      });
    }
  }, []);

  useEffect(() => {
    if (messages.length === 0) {
      setIsAutoScrollEnabled(true);
    } else if (isAutoScrollEnabled) {
      scrollToBottom();
    }
  }, [messages, isAutoScrollEnabled, scrollToBottom]);

  const handleChatScroll = useCallback(() => {
    const chatContainer = chatContainerRef.current;
    if (chatContainer) {
      const { scrollTop, scrollHeight, clientHeight } = chatContainer;
      const atBottom = scrollHeight - scrollTop - clientHeight < 50;
      setIsAutoScrollEnabled(atBottom);
    }
  }, []);

  return (
    <div
      id="chat-panel-wrapper"
      className="flex flex-col h-full overflow-hidden bg-[var(--amc-bg-primary)] relative"
      style={{ width: '100%' }}
    >
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto scroll-smooth custom-scrollbar"
        onScroll={handleChatScroll}
      >
        <div className="mx-auto flex min-h-0 max-w-[48rem] flex-col justify-start space-y-4 px-4 py-5 pb-32 sm:px-6 md:pb-40">
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              failedStepPayloadForThisMessage={failedStepInfo && msg.id === failedStepInfo.originalSystemErrorMsgId ? failedStepInfo : null}
              onManualRetry={onManualRetry}
            />
          ))}
          <div className="h-2"></div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 w-full z-10 pointer-events-none">
        <div className="bg-gradient-to-t from-[var(--amc-bg-primary)] from-70% via-[rgba(255,255,255,0.92)] to-transparent pt-12 pb-1">
          <div className="mx-auto w-full max-w-[40.32rem] px-2 sm:px-3 pointer-events-auto">
             <ChatInput
              onSendMessage={onSendMessage}
              isLoading={isLoading}
              isApiKeyMissing={isApiKeyMissing}
              onStopGenerating={onStopGenerating}
            />
             <div className="pt-1.5 pb-0.5 text-[10px] md:text-[11px] text-[var(--amc-text-tertiary)] text-center flex justify-center items-center space-x-2">
                {isLoading ? (
                  isInternalDiscussionActive ? (
                    <>
                      <span>
                        内部讨论: 第 {currentDiscussionTurn + 1} 轮
                        {discussionMode === DiscussionMode.FixedTurns && ` / ${manualFixedTurns}`}
                      </span>
                      {currentTotalProcessingTimeMs > 0 && (
                        <>
                          <span className="w-px h-3 bg-[var(--amc-border-secondary)] mx-1"></span>
                          <span>{(currentTotalProcessingTimeMs / 1000).toFixed(1)}s</span>
                        </>
                      )}
                    </>
                  ) : (
                    <span>
                      AI 思考中...
                      {currentTotalProcessingTimeMs > 0 && ` (${(currentTotalProcessingTimeMs / 1000).toFixed(1)}s)`}
                    </span>
                  )
                ) : (
                  <span>
                    {currentTotalProcessingTimeMs > 0 && `上次耗时: ${(currentTotalProcessingTimeMs / 1000).toFixed(2)}s`}
                  </span>
                )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPanel;
