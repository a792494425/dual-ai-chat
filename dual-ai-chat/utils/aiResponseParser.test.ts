import { describe, expect, it } from 'vitest';
import { parseAIResponse } from './aiResponseParser';

describe('parseAIResponse', () => {
  it('leaves ordinary fenced code blocks untouched when they are not control payloads', () => {
    const response = [
      '这里是一个示例：',
      '```ts',
      'const answer = 42;',
      '```',
    ].join('\n');

    expect(parseAIResponse(response)).toEqual({
      spokenText: response,
      notepadUpdate: null,
      discussionShouldEnd: false,
    });
  });

  it('leaves ordinary fenced JSON blocks untouched when they are not control payloads', () => {
    const response = [
      '这里是一个 JSON 示例：',
      '```json',
      '{ "answer": 42 }',
      '```',
    ].join('\n');

    expect(parseAIResponse(response)).toEqual({
      spokenText: response,
      notepadUpdate: null,
      discussionShouldEnd: false,
    });
  });

  it('parses unlabeled fenced control payloads without leaving fence text behind', () => {
    const response = [
      '我同意结束。',
      '```',
      '{ "discussion_complete": true, "notepad_modifications": [] }',
      '```',
    ].join('\n');

    expect(parseAIResponse(response)).toEqual({
      spokenText: '我同意结束。',
      notepadUpdate: null,
      discussionShouldEnd: true,
    });
  });

  it('parses fenced control payloads with whitespace after the fence marker', () => {
    const response = [
      '可以结束。',
      '``` json',
      '{ "discussion_complete": true, "notepad_modifications": [] }',
      '```',
    ].join('\n');

    expect(parseAIResponse(response)).toEqual({
      spokenText: '可以结束。',
      notepadUpdate: null,
      discussionShouldEnd: true,
    });
  });

  it('parses raw trailing control payloads that contain nested action objects', () => {
    const response = [
      '我更新一下记事本。',
      '{"discussion_complete":false,"notepad_modifications":[{"action":"append","content":"新内容"}]}',
    ].join('\n');

    expect(parseAIResponse(response)).toEqual({
      spokenText: '我更新一下记事本。',
      notepadUpdate: {
        modifications: [
          { action: 'append', content: '新内容' },
        ],
        error: undefined,
      },
      discussionShouldEnd: false,
    });
  });
});
