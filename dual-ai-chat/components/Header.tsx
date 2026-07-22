import type { FC, MutableRefObject } from 'react';
import { Cpu, Sparkles, Settings, RefreshCw, type LucideIcon } from 'lucide-react';
import type { FailedStepPayload } from '../types';
import BrandLogo from './BrandLogo';

interface HeaderProps {
  isNotepadFullscreen: boolean;
  openAiCognitoModelId: string;
  openAiMuseModelId: string;
  isLoading: boolean;
  cancelRequestRef: MutableRefObject<boolean>;
  failedStepInfo: FailedStepPayload | null;
  openSettingsDialog: () => void;
  handleClearChat: () => void;
}

const modelBadgeClass =
  'flex h-9 items-center gap-2 rounded-xl border border-transparent bg-transparent px-2.5 ' +
  'text-[var(--amc-text-secondary)] transition-colors hover:border-[var(--amc-border-secondary)] ' +
  'hover:bg-[var(--amc-bg-tertiary)]';

const headerBaseClass =
  'h-12 px-2 sm:px-3 flex items-center justify-between gap-2 shrink-0 ' +
  'bg-[var(--amc-bg-primary)] border-b border-[var(--amc-border-primary)] ' +
  'z-30 transition-all duration-300';

const fullscreenHeaderClass = 'opacity-0 pointer-events-none h-0 p-0 overflow-hidden';

const ModelBadge = ({ icon: Icon, label, value }: { icon: LucideIcon, label: string, value: string }) => (
  <div
    className={modelBadgeClass}
    title={`${label}: ${value}`}
  >
    <Icon size={16} className="text-[var(--amc-text-tertiary)]" />
    <span className="hidden text-xs font-medium text-[var(--amc-text-tertiary)] lg:inline">{label}</span>
    <span className="max-w-[128px] truncate text-sm font-medium">{value}</span>
  </div>
);

const Header: FC<HeaderProps> = ({
  isNotepadFullscreen,
  openAiCognitoModelId,
  openAiMuseModelId,
  isLoading,
  cancelRequestRef,
  failedStepInfo,
  openSettingsDialog,
  handleClearChat,
}) => {
  const controlsDisabled = isLoading && !cancelRequestRef.current && !failedStepInfo;
  const headerClass = `${headerBaseClass} ${isNotepadFullscreen ? fullscreenHeaderClass : ''}`;

  return (
    <header className={headerClass}>
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center" title="Dual AI Chat">
           <BrandLogo size={32} />
        </div>
        <div className="min-w-0 md:hidden">
          <h1 className="truncate text-base font-medium leading-tight text-[var(--amc-text-primary)]">Dual AI Chat</h1>
        </div>
        <div className="hidden md:flex min-w-0 items-center gap-1 bg-transparent">
           <ModelBadge icon={Cpu} label="Cognito" value={openAiCognitoModelId || 'N/A'} />
           <ModelBadge icon={Sparkles} label="Muse" value={openAiMuseModelId || 'N/A'} />
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <div className="mx-1 hidden h-6 w-px bg-[var(--amc-border-primary)] md:block"></div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleClearChat}
            className="amc-icon-button disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="清空聊天"
            title="清空聊天"
            disabled={controlsDisabled}
          >
            <RefreshCw size={18} />
          </button>
          <button
            onClick={openSettingsDialog}
            className="amc-icon-button disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="设置"
            title="设置"
            disabled={controlsDisabled}
          >
            <Settings size={18} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
