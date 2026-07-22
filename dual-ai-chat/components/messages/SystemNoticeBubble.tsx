import type { FC } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import type { FailedStepPayload } from '../../types';

interface SystemNoticeBubbleProps {
  messageText: string;
  isError: boolean;
  failedStepPayload?: FailedStepPayload | null;
  onManualRetry?: (payload: FailedStepPayload) => void;
}

const noticeBubbleBaseClass =
  'flex max-w-lg items-center rounded-xl border px-3 py-2 text-center text-xs font-medium';

const noticeBubbleErrorClass = 'border-red-100 bg-red-50 text-[var(--amc-danger)]';

const noticeBubbleNeutralClass =
  'border-[var(--amc-border-primary)] bg-[var(--amc-bg-secondary)] text-[var(--amc-text-tertiary)]';

const retryButtonClass =
  'ml-3 rounded-lg p-1 text-[var(--amc-danger)] transition-colors hover:bg-red-100';

export const SystemNoticeBubble: FC<SystemNoticeBubbleProps> = ({
  messageText,
  isError,
  failedStepPayload,
  onManualRetry,
}) => (
  <div className="flex justify-center my-4">
    <div className={`${noticeBubbleBaseClass} ${isError ? noticeBubbleErrorClass : noticeBubbleNeutralClass}`}>
      {isError && <AlertTriangle size={14} className="mr-2 shrink-0" />}
      <span className="whitespace-pre-wrap">{messageText}</span>
      {failedStepPayload && onManualRetry && (
        <button
          onClick={() => onManualRetry(failedStepPayload)}
          className={retryButtonClass}
          title="重试"
        >
          <RefreshCw size={12} />
        </button>
      )}
    </div>
  </div>
);
