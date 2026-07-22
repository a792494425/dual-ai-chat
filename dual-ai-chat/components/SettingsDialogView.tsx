import { useState, type ElementType, type FC } from 'react';
import { X, Settings as SettingsIcon, KeyRound, Cpu, Monitor, Info } from 'lucide-react';
import ApiSettings from './settings/ApiSettings';
import DiscussionSettings from './settings/DiscussionSettings';
import PersonaSettings from './settings/PersonaSettings';
import AppearanceSettings from './settings/AppearanceSettings';
import AboutSettings from './settings/AboutSettings';
import type { SettingsDialogViewProps } from './settings/types';

type SettingsTab = 'model' | 'interface' | 'api' | 'about';

const tabs: { id: SettingsTab; label: string; icon: ElementType }[] = [
  { id: 'model', label: '模型', icon: Cpu },
  { id: 'interface', label: '界面', icon: Monitor },
  { id: 'api', label: 'API', icon: KeyRound },
  { id: 'about', label: '关于', icon: Info },
];

const dialogPanelClass =
  'bg-[var(--amc-bg-primary)] w-full h-[100dvh] max-h-none sm:h-[85vh] ' +
  'sm:max-h-[800px] sm:w-[90vw] max-w-6xl sm:rounded-xl shadow-2xl overflow-hidden ' +
  'flex flex-col md:flex-row transition-all';

const sidebarClass =
  'flex-shrink-0 w-full md:w-64 bg-[var(--amc-bg-secondary)] border-b md:border-b-0 ' +
  'md:border-r border-[var(--amc-border-primary)] flex flex-col';

const tabListClass =
  'flex-1 overflow-x-auto md:overflow-y-auto md:overflow-x-hidden custom-scrollbar ' +
  'px-2 pb-2 md:px-3 md:pb-3 flex md:flex-col gap-1 md:gap-1.5';

const tabButtonBaseClass =
  'flex-shrink-0 flex items-center gap-3 px-3 py-2.5 md:px-4 md:py-3 text-sm ' +
  'font-medium rounded-full transition-colors outline-none select-none w-auto md:w-full ' +
  'text-left focus-visible:ring-2 focus-visible:ring-[var(--amc-border-focus)]';

const tabButtonActiveClass = 'bg-[var(--amc-bg-tertiary)] text-[var(--amc-text-primary)]';

const tabButtonInactiveClass =
  'text-[var(--amc-text-tertiary)] hover:bg-[var(--amc-bg-tertiary)] ' +
  'hover:text-[var(--amc-text-primary)]';

const SettingsDialogView: FC<SettingsDialogViewProps> = ({
  isOpen,
  onClose,
  isLoading,
  modelSettings,
  personaSettings,
  appearanceSettings,
  apiSettings,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('model');

  if (!isOpen) return null;

  const renderTabContent = () => {
    const animationClass = 'animate-in fade-in slide-in-from-bottom-2 duration-300 fill-mode-both';

    switch (activeTab) {
      case 'model':
        return (
          <div className={`${animationClass} space-y-10`}>
            <DiscussionSettings
              isLoading={isLoading}
              discussionMode={modelSettings.discussionMode}
              onDiscussionModeChange={modelSettings.onDiscussionModeChange}
              manualFixedTurns={modelSettings.manualFixedTurns}
              onManualFixedTurnsChange={modelSettings.onManualFixedTurnsChange}
              minManualFixedTurns={modelSettings.minManualFixedTurns}
            />
            <div className="w-full h-px bg-[var(--amc-border-primary)]"></div>
            <PersonaSettings
              isLoading={isLoading}
              supportsSystemInstruction={personaSettings.supportsSystemInstruction}
              cognitoSystemPrompt={personaSettings.cognitoSystemPrompt}
              onCognitoPromptChange={personaSettings.onCognitoPromptChange}
              onResetCognitoPrompt={personaSettings.onResetCognitoPrompt}
              museSystemPrompt={personaSettings.museSystemPrompt}
              onMusePromptChange={personaSettings.onMusePromptChange}
              onResetMusePrompt={personaSettings.onResetMusePrompt}
            />
          </div>
        );
      case 'interface':
        return (
          <div className={animationClass}>
            <AppearanceSettings
              isLoading={isLoading}
              fontSizeScale={appearanceSettings.fontSizeScale}
              onFontSizeScaleChange={appearanceSettings.onFontSizeScaleChange}
            />
          </div>
        );
      case 'api':
        return (
          <div className={animationClass}>
            <ApiSettings
              isLoading={isLoading}
              openAiApiBaseUrl={apiSettings.openAiApiBaseUrl}
              onOpenAiApiBaseUrlChange={apiSettings.onOpenAiApiBaseUrlChange}
              openAiApiKey={apiSettings.openAiApiKey}
              onOpenAiApiKeyChange={apiSettings.onOpenAiApiKeyChange}
              openAiCognitoModelId={apiSettings.openAiCognitoModelId}
              onOpenAiCognitoModelIdChange={apiSettings.onOpenAiCognitoModelIdChange}
              openAiMuseModelId={apiSettings.openAiMuseModelId}
              onOpenAiMuseModelIdChange={apiSettings.onOpenAiMuseModelIdChange}
            />
          </div>
        );
      case 'about':
        return (
          <div className={animationClass}>
            <AboutSettings />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={dialogPanelClass}>
        <aside className={sidebarClass}>
          <div className="flex items-center justify-between px-4 py-3 md:px-5 md:py-5 flex-shrink-0">
            <div className="hidden md:flex font-medium text-[var(--amc-text-primary)] items-center gap-2 text-lg">
              <SettingsIcon size={20} className="text-[var(--amc-text-tertiary)]" />
              设置
            </div>
            <button
              onClick={onClose}
              className="md:hidden amc-icon-button"
              aria-label="关闭设置"
            >
              <X size={20} strokeWidth={2} />
            </button>
            <span className="md:hidden font-medium text-[var(--amc-text-primary)]">设置</span>
            <div className="w-8 md:hidden"></div>
          </div>

          <nav className={tabListClass} role="tablist">
            {tabs.map(tab => {
              const isActive = activeTab === tab.id;
              const Icon = tab.icon;
              const tabButtonClass =
                `${tabButtonBaseClass} ${isActive ? tabButtonActiveClass : tabButtonInactiveClass}`;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={tabButtonClass}
                  role="tab"
                  aria-selected={isActive}
                >
                  <Icon size={18} strokeWidth={2} className={isActive ? 'text-[var(--amc-text-primary)]' : 'text-[var(--amc-text-tertiary)]'} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 flex flex-col min-w-0 bg-[var(--amc-bg-primary)] relative overflow-hidden">
          <header className="hidden md:flex items-center justify-between px-8 py-5 border-b border-[var(--amc-border-primary)] flex-shrink-0">
            <h2 className="text-xl font-medium text-[var(--amc-text-primary)] tracking-tight">
              {tabs.find(t => t.id === activeTab)?.label}
            </h2>
            <button
              onClick={onClose}
              className="amc-icon-button"
              aria-label="关闭"
            >
              <X size={20} strokeWidth={2} />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 custom-scrollbar bg-[var(--amc-bg-primary)]">
            <div className="max-w-3xl mx-auto pb-8">
              {renderTabContent()}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default SettingsDialogView;
