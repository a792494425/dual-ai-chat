import { useState, useCallback, useEffect, useMemo, useRef, type RefObject } from 'react';
import { MessageSender, MessagePurpose, type ChatMessage, type ApiKeyStatus } from '../types';
import { useAppUI } from './useAppUI';
import { useNotepadLogic } from './useNotepadLogic';
import { useSettings } from './useSettings';
import { useChatOrchestrator } from './useChatOrchestrator';
import { generateUniqueId } from '../utils/idUtils';
import { getWelcomeMessageText } from '../utils/messageUtils';
import { CHAT_MESSAGES_STORAGE_KEY } from '../constants';
import {
  areApiConfigSnapshotsEqual,
  getMissingApiConfigMessage,
  resolveApiKeyStatusAfterConfigSnapshot,
  type ApiConfigSnapshot,
} from '../utils/apiConfigStatus';
import {
  restoreStoredMessage,
  toStoredChatMessage,
  type StoredChatMessage,
} from '../utils/chatMessageStorage';
import { logError } from '../utils/logger';
import {
  createApiWarningMessage,
  findWelcomeSystemMessage,
  getApiKeyBannerMessage,
  getInitialSystemMessageText,
  isInitialSystemMessage,
} from '../utils/appSystemMessages';

const DEFAULT_CHAT_PANEL_PERCENT = 60;

interface ControllerSnapshot {
  clearNotepadContent: () => void;
  setIsNotepadFullscreen: (value: boolean) => void;
  useOpenAiApiConfig: boolean;
  openAiApiBaseUrl: string;
  openAiApiKey: string;
  openAiCognitoModelId: string;
  openAiMuseModelId: string;
  welcomeText: string;
}

export const useAppController = (panelsContainerRef: RefObject<HTMLDivElement | null>) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem(CHAT_MESSAGES_STORAGE_KEY);
    if (saved) {
      try {
        return (JSON.parse(saved) as StoredChatMessage[]).map(restoreStoredMessage);
      } catch (error) {
        logError("Failed to parse saved messages", error);
      }
    }
    return [];
  });

  const [apiKeyStatus, setApiKeyStatus] = useState<ApiKeyStatus>({});
  const lastApiConfigSnapshotRef = useRef<ApiConfigSnapshot | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        CHAT_MESSAGES_STORAGE_KEY,
        JSON.stringify(messages.map(message => toStoredChatMessage(message)))
      );
    } catch (error) {
      logError("Failed to persist chat messages with image data", error);
      try {
        localStorage.setItem(
          CHAT_MESSAGES_STORAGE_KEY,
          JSON.stringify(messages.map(message => toStoredChatMessage(message, { includeImageData: false })))
        );
      } catch (fallbackError) {
        logError("Failed to persist chat messages without image data", fallbackError);
      }
    }
  }, [messages]);

  const messagesRef = useRef<ChatMessage[]>(messages);
  messagesRef.current = messages;

  const ui = useAppUI(DEFAULT_CHAT_PANEL_PERCENT, panelsContainerRef);
  const notepad = useNotepadLogic();
  const settings = useSettings();

  const welcomeText = useMemo(() => getWelcomeMessageText(
    settings.actualCognitoModelDetails.name,
    settings.actualMuseModelDetails.name,
    settings.discussionMode,
    settings.manualFixedTurns
  ), [
    settings.actualCognitoModelDetails.name,
    settings.actualMuseModelDetails.name,
    settings.discussionMode,
    settings.manualFixedTurns,
  ]);

  const controllerSnapshotRef = useRef<ControllerSnapshot>({
    clearNotepadContent: notepad.clearNotepadContent,
    setIsNotepadFullscreen: ui.setIsNotepadFullscreen,
    useOpenAiApiConfig: settings.useOpenAiApiConfig,
    openAiApiBaseUrl: settings.openAiApiBaseUrl,
    openAiApiKey: settings.openAiApiKey,
    openAiCognitoModelId: settings.openAiCognitoModelId,
    openAiMuseModelId: settings.openAiMuseModelId,
    welcomeText,
  });

  controllerSnapshotRef.current = {
    clearNotepadContent: notepad.clearNotepadContent,
    setIsNotepadFullscreen: ui.setIsNotepadFullscreen,
    useOpenAiApiConfig: settings.useOpenAiApiConfig,
    openAiApiBaseUrl: settings.openAiApiBaseUrl,
    openAiApiKey: settings.openAiApiKey,
    openAiCognitoModelId: settings.openAiCognitoModelId,
    openAiMuseModelId: settings.openAiMuseModelId,
    welcomeText,
  };

  const addMessage = useCallback((
    text: string,
    sender: MessageSender,
    purpose: MessagePurpose,
    durationMs?: number,
    image?: ChatMessage['image'],
    thoughts?: string
  ): string => {
    const messageId = generateUniqueId();
    setMessages(prev => [...prev, {
      id: messageId,
      text,
      sender,
      purpose,
      timestamp: new Date(),
      durationMs,
      image,
      thoughts,
    }]);
    return messageId;
  }, []);

  const chat = useChatOrchestrator({
    addMessage,
    processNotepadUpdateFromAI: notepad.processNotepadUpdateFromAI,
    setGlobalApiKeyStatus: setApiKeyStatus,
    cognitoModelDetails: settings.actualCognitoModelDetails,
    museModelDetails: settings.actualMuseModelDetails,
    openAiApiKey: settings.openAiApiKey,
    openAiApiBaseUrl: settings.openAiApiBaseUrl,
    discussionMode: settings.discussionMode,
    manualFixedTurns: settings.manualFixedTurns,
    cognitoSystemPrompt: settings.cognitoSystemPrompt,
    museSystemPrompt: settings.museSystemPrompt,
    getCurrentNotepadContent: notepad.getCurrentNotepadContent,
    startProcessingTimer: ui.startProcessingTimer,
    stopProcessingTimer: ui.stopProcessingTimer,
  });

  const initializeChat = useCallback((shouldClear = true) => {
    const snapshot = controllerSnapshotRef.current;

    if (shouldClear) {
      setMessages([]);
      snapshot.clearNotepadContent();
    }
    snapshot.setIsNotepadFullscreen(false);
    setApiKeyStatus({});

    const missingKeyMsg = getMissingApiConfigMessage(snapshot);

    if (missingKeyMsg) {
      addMessage(createApiWarningMessage(missingKeyMsg), MessageSender.System, MessagePurpose.SystemNotification);
      setApiKeyStatus({ isMissing: true, message: missingKeyMsg });
    } else {
      if (shouldClear || messagesRef.current.length === 0) {
        addMessage(snapshot.welcomeText, MessageSender.System, MessagePurpose.SystemNotification);
      }
    }
  }, [addMessage]);

  useEffect(() => {
    initializeChat(false);
  }, [initializeChat, settings.useOpenAiApiConfig]);

  useEffect(() => {
    const currentApiConfigSnapshot: ApiConfigSnapshot = {
      useOpenAiApiConfig: settings.useOpenAiApiConfig,
      openAiApiBaseUrl: settings.openAiApiBaseUrl,
      openAiApiKey: settings.openAiApiKey,
      openAiCognitoModelId: settings.openAiCognitoModelId,
      openAiMuseModelId: settings.openAiMuseModelId,
    };
    const previousApiConfigSnapshot = lastApiConfigSnapshotRef.current;
    const hasApiConfigChanged = previousApiConfigSnapshot === null
      ? false
      : !areApiConfigSnapshotsEqual(previousApiConfigSnapshot, currentApiConfigSnapshot);
    lastApiConfigSnapshotRef.current = currentApiConfigSnapshot;

    const missingKeyMsg = getMissingApiConfigMessage(currentApiConfigSnapshot);
    const nextApiKeyStatus = resolveApiKeyStatusAfterConfigSnapshot(
      apiKeyStatus,
      missingKeyMsg,
      hasApiConfigChanged
    );
    const hasApiKeyStatusChanged =
      nextApiKeyStatus.isMissing !== apiKeyStatus.isMissing ||
      nextApiKeyStatus.isInvalid !== apiKeyStatus.isInvalid ||
      nextApiKeyStatus.message !== apiKeyStatus.message;

    if (hasApiKeyStatusChanged) {
      setApiKeyStatus(nextApiKeyStatus);
    }

    const initialSystemMessage = messagesRef.current[0];
    if (isInitialSystemMessage(initialSystemMessage, messagesRef.current.length)) {
      const nextInitialMessageText = getInitialSystemMessageText(missingKeyMsg, welcomeText);

      if (initialSystemMessage.text !== nextInitialMessageText) {
        setMessages(messages => messages.map((message, index) => (
          index === 0 ? { ...message, text: nextInitialMessageText } : message
        )));
      }
    }
  }, [
    apiKeyStatus,
    settings.useOpenAiApiConfig,
    settings.openAiApiKey,
    settings.openAiApiBaseUrl,
    settings.openAiCognitoModelId,
    settings.openAiMuseModelId,
    welcomeText,
  ]);

  useEffect(() => {
    const welcomeMessage = findWelcomeSystemMessage(messages);
    if (welcomeMessage && welcomeMessage.text !== welcomeText && !apiKeyStatus.isMissing && !apiKeyStatus.isInvalid) {
      setMessages(msgs => msgs.map(msg =>
        msg.id === welcomeMessage.id
          ? {
            ...msg,
            text: welcomeText,
          }
          : msg
      ));
    }
  }, [messages, welcomeText, apiKeyStatus.isMissing, apiKeyStatus.isInvalid]);

  useEffect(() => {
    let intervalId: number | undefined;
    if (chat.isLoading && ui.currentQueryStartTimeRef.current !== null) {
      intervalId = window.setInterval(() => {
        if (ui.currentQueryStartTimeRef.current !== null && !chat.cancelRequestRef.current) {
          ui.updateProcessingTimer();
        }
      }, 100);
    } else {
      if (intervalId) clearInterval(intervalId);
      if (!chat.isLoading && ui.currentQueryStartTimeRef.current !== null) {
        ui.updateProcessingTimer();
      }
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [chat.isLoading, ui.updateProcessingTimer, ui.currentQueryStartTimeRef, chat.cancelRequestRef]);

  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && ui.isNotepadFullscreen) {
        ui.toggleNotepadFullscreen();
      }
      if (event.key === 'Escape' && ui.isSettingsDialogOpen) {
        ui.closeSettingsDialog();
      }
    };
    document.addEventListener('keydown', handleEscKey);
    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [ui.isNotepadFullscreen, ui.toggleNotepadFullscreen, ui.isSettingsDialogOpen, ui.closeSettingsDialog]);

  const handleClearChat = useCallback(() => {
    if (chat.isLoading) {
      chat.clearActiveChat();
    }
    initializeChat(true);
  }, [chat, initializeChat]);

  const apiKeyBannerMessage = useMemo(() => {
    return getApiKeyBannerMessage(apiKeyStatus, {
      useOpenAiApiConfig: settings.useOpenAiApiConfig,
    });
  }, [apiKeyStatus, settings.useOpenAiApiConfig]);

  return {
    messages,
    apiKeyStatus,
    apiKeyBannerMessage,
    ui,
    notepad,
    settings,
    chat,
    actions: {
      initializeChat,
      handleClearChat,
      addMessage,
    }
  };
};
