import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { MessageSender, MessagePurpose, type ParsedAIResponse } from '../types';
import { applyNotepadModifications } from '../utils/notepadUtils';
import {
  appendNotepadHistoryEntry,
  createNotepadContentReader,
  getNotepadBaseContent,
  type NotepadHistoryState,
} from '../utils/notepadHistory';
import { INITIAL_NOTEPAD_CONTENT, NOTEPAD_CONTENT_STORAGE_KEY } from '../constants';

export const useNotepadLogic = (initialContent: string = INITIAL_NOTEPAD_CONTENT) => {
  const initialStoredContent = localStorage.getItem(NOTEPAD_CONTENT_STORAGE_KEY);
  const initialState: NotepadHistoryState = {
    content: initialStoredContent !== null ? initialStoredContent : initialContent,
    history: initialStoredContent !== null ? [initialStoredContent] : [initialContent],
    currentHistoryIndex: 0,
  };

  const [notepadContent, setNotepadContent] = useState<string>(() => {
    return initialState.content;
  });
  const [notepadHistory, setNotepadHistory] = useState<string[]>(() => {
    return initialState.history;
  });
  const [currentHistoryIndex, setCurrentHistoryIndex] = useState<number>(initialState.currentHistoryIndex);
  const historyStateRef = useRef<NotepadHistoryState>(initialState);

  const commitHistoryState = useCallback((nextState: NotepadHistoryState) => {
    historyStateRef.current = nextState;
    setNotepadContent(nextState.content);
    setNotepadHistory(nextState.history);
    setCurrentHistoryIndex(nextState.currentHistoryIndex);
  }, []);

  useEffect(() => {
    localStorage.setItem(NOTEPAD_CONTENT_STORAGE_KEY, notepadContent);
  }, [notepadContent]);

  const previousContent = useMemo(() => {
    return currentHistoryIndex > 0 ? notepadHistory[currentHistoryIndex - 1] : initialContent;
  }, [currentHistoryIndex, notepadHistory, initialContent]);

  const addHistoryEntry = useCallback((newContent: string) => {
    commitHistoryState(appendNotepadHistoryEntry(historyStateRef.current, newContent));
  }, [commitHistoryState]);

  const getCurrentNotepadContent = useMemo(() => {
    return createNotepadContentReader(historyStateRef);
  }, []);

  const processNotepadUpdateFromAI = useCallback((
    parsedResponse: ParsedAIResponse,
    sender: MessageSender,
    addSystemMessage: (text: string, sender: MessageSender, purpose: MessagePurpose) => void
  ): string | null => {
    const update = parsedResponse.notepadUpdate;
    if (!update) return null;

    let systemFeedbackMessage: string | null = null;
    const baseContentForModification = getNotepadBaseContent(historyStateRef.current);

    if (update.modifications && update.modifications.length > 0) {
      const { newContent, errors: applyErrors } = applyNotepadModifications(baseContentForModification, update.modifications);
      addHistoryEntry(newContent);

      if (applyErrors.length > 0) {
        const errorText = `[系统] ${sender} 的部分记事本修改操作未成功执行:\n- ${applyErrors.join('\n- ')}`;
        addSystemMessage(errorText, MessageSender.System, MessagePurpose.SystemNotification);
        systemFeedbackMessage = `[System Error] Notepad update failed: ${applyErrors.join('; ')}`;
      }
    }

    if (update.error) {
      addSystemMessage(
        `[系统] ${sender} 尝试修改记事本时遇到问题: ${update.error}`,
        MessageSender.System,
        MessagePurpose.SystemNotification
      );
      if (!systemFeedbackMessage) {
        systemFeedbackMessage = `[System Error] Notepad update parsing failed: ${update.error}`;
      }
    }
    return systemFeedbackMessage;
  }, [addHistoryEntry]);

  const updateNotepadManual = useCallback((newContent: string) => {
    if (newContent !== historyStateRef.current.content) {
      addHistoryEntry(newContent);
    }
  }, [addHistoryEntry]);

  const clearNotepadContent = useCallback(() => {
    addHistoryEntry(initialContent);
  }, [initialContent, addHistoryEntry]);

  const undoNotepad = useCallback(() => {
    if (currentHistoryIndex > 0) {
      const newIndex = currentHistoryIndex - 1;
      commitHistoryState({
        content: notepadHistory[newIndex],
        history: notepadHistory,
        currentHistoryIndex: newIndex,
      });
    }
  }, [commitHistoryState, currentHistoryIndex, notepadHistory]);

  const redoNotepad = useCallback(() => {
    if (currentHistoryIndex < notepadHistory.length - 1) {
      const newIndex = currentHistoryIndex + 1;
      commitHistoryState({
        content: notepadHistory[newIndex],
        history: notepadHistory,
        currentHistoryIndex: newIndex,
      });
    }
  }, [commitHistoryState, currentHistoryIndex, notepadHistory]);

  const canUndo = currentHistoryIndex > 0;
  const canRedo = currentHistoryIndex < notepadHistory.length - 1;

  return {
    notepadContent,
    getCurrentNotepadContent,
    previousContent,
    processNotepadUpdateFromAI,
    updateNotepadManual,
    clearNotepadContent,
    undoNotepad,
    redoNotepad,
    canUndo,
    canRedo,
  };
};
