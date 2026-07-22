export interface NotepadHistoryState {
  content: string;
  history: string[];
  currentHistoryIndex: number;
}

export const appendNotepadHistoryEntry = (
  state: NotepadHistoryState,
  newContent: string
): NotepadHistoryState => {
  const history = [
    ...state.history.slice(0, state.currentHistoryIndex + 1),
    newContent,
  ];

  return {
    content: newContent,
    history,
    currentHistoryIndex: history.length - 1,
  };
};

export const getNotepadBaseContent = (state: NotepadHistoryState): string => {
  return state.currentHistoryIndex < state.history.length - 1
    ? state.history[state.currentHistoryIndex]
    : state.content;
};

export const createNotepadContentReader = (
  stateRef: { current: NotepadHistoryState }
): (() => string) => {
  return () => getNotepadBaseContent(stateRef.current);
};
