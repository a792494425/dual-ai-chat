import type { ChangeEvent, FC } from 'react';
import { DiscussionMode } from '../../types';
import { Repeat, Zap, Layers } from 'lucide-react';

interface DiscussionSettingsProps {
  isLoading: boolean;
  discussionMode: DiscussionMode;
  onDiscussionModeChange: (mode: DiscussionMode) => void;
  manualFixedTurns: number;
  onManualFixedTurnsChange: (e: ChangeEvent<HTMLInputElement>) => void;
  minManualFixedTurns: number;
}

const DiscussionSettings: FC<DiscussionSettingsProps> = ({
  isLoading,
  discussionMode,
  onDiscussionModeChange,
  manualFixedTurns,
  onManualFixedTurnsChange,
  minManualFixedTurns,
}) => {
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="flex items-center gap-2 mb-2">
           <Layers size={18} className="text-[var(--amc-text-tertiary)]" />
           <h4 className="amc-section-title">流程控制</h4>
        </div>

        <div className="relative flex select-none rounded-xl bg-[var(--amc-bg-tertiary)] p-1">
           <button
             onClick={() => !isLoading && onDiscussionModeChange(DiscussionMode.AiDriven)}
             className={`flex-1 flex flex-col items-center justify-center py-3 px-2 rounded-lg transition-all duration-200 ${
               discussionMode === DiscussionMode.AiDriven
               ? 'bg-[var(--amc-bg-primary)] text-[var(--amc-text-primary)] shadow-sm ring-1 ring-black/5'
               : 'text-[var(--amc-text-tertiary)] hover:text-[var(--amc-text-primary)]'
             }`}
             disabled={isLoading}
           >
              <div className="flex items-center gap-2 mb-0.5">
                 <Zap size={16} className={discussionMode === DiscussionMode.AiDriven ? 'text-[var(--amc-text-primary)]' : ''} />
                 <span className="font-semibold text-sm">AI 驱动</span>
              </div>
              <span className="text-[10px] opacity-60">自动检测结束</span>
           </button>

           <button
             onClick={() => !isLoading && onDiscussionModeChange(DiscussionMode.FixedTurns)}
             className={`flex-1 flex flex-col items-center justify-center py-3 px-2 rounded-lg transition-all duration-200 ${
               discussionMode === DiscussionMode.FixedTurns
               ? 'bg-[var(--amc-bg-primary)] text-[var(--amc-text-primary)] shadow-sm ring-1 ring-black/5'
               : 'text-[var(--amc-text-tertiary)] hover:text-[var(--amc-text-primary)]'
             }`}
             disabled={isLoading}
           >
              <div className="flex items-center gap-2 mb-0.5">
                 <Repeat size={16} className={discussionMode === DiscussionMode.FixedTurns ? 'text-[var(--amc-text-primary)]' : ''} />
                 <span className="font-semibold text-sm">固定轮次</span>
              </div>
              <span className="text-[10px] opacity-60">指定轮次数量</span>
           </button>
        </div>

        {discussionMode === DiscussionMode.FixedTurns && (
          <div className="mt-4 animate-in rounded-xl border border-[var(--amc-border-primary)] bg-[var(--amc-bg-primary)] p-5 shadow-sm fade-in slide-in-from-top-1 duration-200">
             <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-medium uppercase tracking-wide text-[var(--amc-text-tertiary)]">每位 AI 轮次</span>
                <span className="rounded border border-[var(--amc-border-primary)] bg-[var(--amc-bg-secondary)] px-2.5 py-0.5 font-mono text-sm font-medium text-[var(--amc-text-primary)]">
                  {manualFixedTurns}
                </span>
             </div>
             <input
                type="range"
                min={minManualFixedTurns}
                max="10"
                value={manualFixedTurns}
                onChange={onManualFixedTurnsChange}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[var(--amc-bg-tertiary)] accent-[var(--amc-accent)]"
                disabled={isLoading}
             />
             <div className="mt-2 flex justify-between text-[10px] font-medium text-[var(--amc-text-tertiary)]">
                <span>{minManualFixedTurns} 最小</span>
                <span>10 最大</span>
             </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default DiscussionSettings;
