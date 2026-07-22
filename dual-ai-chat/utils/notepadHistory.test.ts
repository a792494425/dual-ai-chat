import { describe, expect, it } from 'vitest';
import {
  appendNotepadHistoryEntry,
  createNotepadContentReader,
  getNotepadBaseContent,
  type NotepadHistoryState,
} from './notepadHistory';

describe('notepad history helpers', () => {
  it('uses the latest committed content as the base for consecutive AI updates', () => {
    let state: NotepadHistoryState = {
      content: '初始',
      history: ['初始'],
      currentHistoryIndex: 0,
    };

    state = appendNotepadHistoryEntry(state, '第一次修改');

    expect(getNotepadBaseContent(state)).toBe('第一次修改');
  });

  it('drops redo entries when adding a new history entry after undo', () => {
    const state = appendNotepadHistoryEntry({
      content: '第二版',
      history: ['初始', '第一版', '第二版'],
      currentHistoryIndex: 1,
    }, '分支版本');

    expect(state).toEqual({
      content: '分支版本',
      history: ['初始', '第一版', '分支版本'],
      currentHistoryIndex: 2,
    });
  });

  it('reads the latest notepad content from the mutable history state', () => {
    const stateRef = {
      current: {
        content: '初始',
        history: ['初始'],
        currentHistoryIndex: 0,
      },
    };
    const readCurrentContent = createNotepadContentReader(stateRef);

    stateRef.current = appendNotepadHistoryEntry(stateRef.current, 'AI 更新后的内容');

    expect(readCurrentContent()).toBe('AI 更新后的内容');
  });
});
