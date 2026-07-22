import { useRef, type FC } from 'react';
import Notepad from './components/Notepad';
import Header from './components/Header';
import ChatPanel from './components/ChatPanel';
import ResizeHandle from './components/ResizeHandle';
import AlertBanner from './components/AlertBanner';
import SettingsDialogContainer from './components/SettingsDialogContainer';
import { useAppController } from './hooks/useAppController';
import { MessageSquare, FileText } from 'lucide-react';

const appShellBaseClass =
  'flex flex-col h-screen bg-[var(--amc-bg-secondary)] text-[var(--amc-text-primary)] overflow-hidden';

const mobileTabBarClass =
  'h-16 bg-[var(--amc-bg-primary)] border-t border-[var(--amc-border-primary)] ' +
  'flex justify-around items-center px-4 z-50 shrink-0';

const mobileTabButtonBaseClass =
  'flex flex-col items-center justify-center space-y-1 w-full h-full transition-colors';

const mobileTabActiveClass = 'text-[var(--amc-text-primary)]';
const mobileTabInactiveClass = 'text-[var(--amc-text-tertiary)] hover:text-[var(--amc-text-primary)]';
const mobileTabIconActiveClass = 'bg-[var(--amc-bg-tertiary)]';

const getMobileTabButtonClass = (isActive: boolean) => {
  return `${mobileTabButtonBaseClass} ${isActive ? mobileTabActiveClass : mobileTabInactiveClass}`;
};

const getMobileTabIconClass = (isActive: boolean) => {
  return `p-1.5 rounded-xl ${isActive ? mobileTabIconActiveClass : 'bg-transparent'}`;
};

const App: FC = () => {
  const panelsContainerRef = useRef<HTMLDivElement>(null);
  const {
    messages,
    apiKeyStatus,
    apiKeyBannerMessage,
    ui,
    notepad,
    settings,
    chat,
    actions
  } = useAppController(panelsContainerRef);

  const appShellClass = `${appShellBaseClass} ${ui.isNotepadFullscreen ? 'fixed inset-0 z-40' : 'relative'}`;
  const chatTabIsActive = ui.activeMobileTab === 'chat';
  const notepadTabIsActive = ui.activeMobileTab === 'notepad';
  const isApiKeyBannerVisible = Boolean(
    (apiKeyStatus.isMissing || apiKeyStatus.isInvalid) &&
    apiKeyBannerMessage &&
    !ui.isNotepadFullscreen
  );

  return (
    <div className={appShellClass}>
      <Header
        isNotepadFullscreen={ui.isNotepadFullscreen}
        openAiCognitoModelId={settings.openAiCognitoModelId}
        openAiMuseModelId={settings.openAiMuseModelId}
        isLoading={chat.isLoading}
        cancelRequestRef={chat.cancelRequestRef}
        failedStepInfo={chat.failedStepInfo}
        openSettingsDialog={ui.openSettingsDialog}
        handleClearChat={actions.handleClearChat}
      />

      <div ref={panelsContainerRef} className={`flex flex-grow overflow-hidden ${ui.isNotepadFullscreen ? 'relative' : 'flex-col md:flex-row'}`}>
        {!ui.isNotepadFullscreen && (
          <div
             className={`${ui.isMobile && ui.activeMobileTab !== 'chat' ? 'hidden' : 'block'} md:block h-full shrink-0`}
             style={{ width: ui.isMobile ? '100%' : `${ui.chatPanelWidthPercent}%` }}
          >
            <ChatPanel
              messages={messages}
              onSendMessage={chat.startChatProcessing}
              isLoading={chat.isLoading}
              isApiKeyMissing={Boolean(apiKeyStatus.isMissing || apiKeyStatus.isInvalid)}
              onStopGenerating={chat.stopGenerating}
              isInternalDiscussionActive={chat.isInternalDiscussionActive}
              currentDiscussionTurn={chat.currentDiscussionTurn}
              discussionMode={settings.discussionMode}
              manualFixedTurns={settings.manualFixedTurns}
              currentTotalProcessingTimeMs={ui.currentTotalProcessingTimeMs}
              failedStepInfo={chat.failedStepInfo}
              onManualRetry={chat.retryFailedStep}
            />
          </div>
        )}

        {!ui.isNotepadFullscreen && !ui.isMobile && (
          <ResizeHandle
            onMouseDown={ui.handleMouseDownOnResizer}
            onKeyDown={ui.handleResizerKeyDown}
          />
        )}

        <div
          id="notepad-panel-wrapper"
          className={`h-full bg-[var(--amc-bg-primary)] flex flex-col z-20 transition-transform duration-300
            ${ui.isNotepadFullscreen ? 'fixed inset-0 z-50 w-screen' : ''}
            ${!ui.isNotepadFullscreen && ui.isMobile && ui.activeMobileTab !== 'notepad' ? 'hidden' : 'flex-1'}
            ${!ui.isNotepadFullscreen && !ui.isMobile ? 'border-l border-[var(--amc-border-primary)]' : ''}
          `}
          style={ui.isNotepadFullscreen ? { width: '100%' } : { minWidth: 0 }}
        >
          <Notepad
            content={notepad.notepadContent}
            previousContent={notepad.previousContent}
            isLoading={chat.isLoading}
            isNotepadFullscreen={ui.isNotepadFullscreen}
            onToggleFullscreen={ui.toggleNotepadFullscreen}
            onUndo={notepad.undoNotepad}
            onRedo={notepad.redoNotepad}
            canUndo={notepad.canUndo}
            canRedo={notepad.canRedo}
            onContentChange={notepad.updateNotepadManual}
          />
        </div>
      </div>

      {ui.isMobile && !ui.isNotepadFullscreen && (
        <div className={mobileTabBarClass}>
           <button
             onClick={() => ui.setActiveMobileTab('chat')}
             className={getMobileTabButtonClass(chatTabIsActive)}
           >
              <div className={getMobileTabIconClass(chatTabIsActive)}>
                <MessageSquare size={20} />
              </div>
              <span className="text-[10px] font-medium">聊天</span>
           </button>
           <button
             onClick={() => ui.setActiveMobileTab('notepad')}
             className={getMobileTabButtonClass(notepadTabIsActive)}
           >
              <div className={getMobileTabIconClass(notepadTabIsActive)}>
                <FileText size={20} />
              </div>
              <span className="text-[10px] font-medium">记事本</span>
           </button>
        </div>
      )}

      <AlertBanner
        message={apiKeyBannerMessage}
        isVisible={isApiKeyBannerVisible}
      />

      {ui.isSettingsDialogOpen && (
        <SettingsDialogContainer
           isOpen={ui.isSettingsDialogOpen}
           onClose={ui.closeSettingsDialog}
           isLoading={chat.isLoading}
           settings={settings}
        />
      )}
    </div>
  );
};

export default App;
