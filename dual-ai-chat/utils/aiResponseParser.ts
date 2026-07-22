import type { NotepadUpdatePayload, ParsedAIResponse } from '../types';
import { logError } from './logger';

const hasControlPayloadKeys = (jsonText: string): boolean => {
  return jsonText.includes('"notepad_modifications"') || jsonText.includes('"discussion_complete"');
};

const readControlPayload = (value: unknown): { modifications: unknown[]; discussionShouldEnd: boolean } => {
  if (typeof value !== 'object' || value === null) {
    return { modifications: [], discussionShouldEnd: false };
  }

  const payload = value as Record<string, unknown>;
  return {
    modifications: Array.isArray(payload.notepad_modifications) ? payload.notepad_modifications : [],
    discussionShouldEnd: typeof payload.discussion_complete === 'boolean' ? payload.discussion_complete : false,
  };
};

const findRawControlPayload = (
  responseText: string
): { start: number; end: number; payload: ReturnType<typeof readControlPayload> } | null => {
  const lastCloseBrace = responseText.lastIndexOf('}');
  if (lastCloseBrace === -1) return null;

  for (
    let openBraceIndex = responseText.lastIndexOf('{', lastCloseBrace);
    openBraceIndex !== -1;
    openBraceIndex = responseText.lastIndexOf('{', openBraceIndex - 1)
  ) {
    const potentialJson = responseText.substring(openBraceIndex, lastCloseBrace + 1);
    if (!hasControlPayloadKeys(potentialJson)) continue;

    try {
      return {
        start: openBraceIndex,
        end: lastCloseBrace + 1,
        payload: readControlPayload(JSON.parse(potentialJson)),
      };
    } catch {
      // Keep walking left: nested action objects can appear after the outer control object starts.
    }
  }

  return null;
};

export const parseAIResponse = (responseText: string): ParsedAIResponse => {
  let spokenText = responseText;
  let notepadModifications: unknown[] = [];
  let discussionShouldEnd = false;
  let parsingError: string | undefined = undefined;

  const jsonBlockRegex = /```\s*json\s*([\s\S]*?)\s*```/gi;
  const matches = [...responseText.matchAll(jsonBlockRegex)];
  const controlJsonMatch = [...matches].reverse().find(match => hasControlPayloadKeys(match[1]));

  if (controlJsonMatch) {
    const rawJson = controlJsonMatch[1];
    const fullMatchString = controlJsonMatch[0];

    try {
      const parsedPayload = readControlPayload(JSON.parse(rawJson));
      notepadModifications = parsedPayload.modifications;
      discussionShouldEnd = parsedPayload.discussionShouldEnd;
      spokenText = responseText.replace(fullMatchString, '').trim();
    } catch (e) {
      logError('JSON Parsing failed:', e);
      parsingError = 'Failed to parse AI JSON response.';
    }
  } else {
    const rawPayload = findRawControlPayload(responseText);

    if (rawPayload) {
      notepadModifications = rawPayload.payload.modifications;
      discussionShouldEnd = rawPayload.payload.discussionShouldEnd;
      const beforeJson = responseText.substring(0, rawPayload.start);
      const afterJson = responseText.substring(rawPayload.end);
      const fenceStart = beforeJson.lastIndexOf('```');
      const fenceEnd = afterJson.indexOf('```');
      if (fenceStart !== -1 && fenceEnd !== -1 && !beforeJson.substring(fenceStart + 3).trim()) {
        spokenText = (
          responseText.substring(0, fenceStart) +
          afterJson.substring(fenceEnd + 3)
        ).trim();
      } else {
        spokenText = beforeJson.trim();
      }
    }
  }

  const notepadActionText = notepadModifications.length > 0 ? `修改了记事本 (${notepadModifications.length} 项操作)` : '';
  const discussionActionText = discussionShouldEnd ? '建议结束讨论' : '';

  if (!spokenText.trim()) {
    if (notepadActionText && discussionActionText) {
      spokenText = `(AI ${notepadActionText}并${discussionActionText})`;
    } else if (notepadActionText) {
      spokenText = `(AI ${notepadActionText})`;
    } else if (discussionActionText) {
      spokenText = `(AI ${discussionActionText})`;
    } else if (!parsingError) {
      spokenText = '(AI 未提供额外文本回复)';
    }
  }

  const notepadUpdate: NotepadUpdatePayload = notepadModifications.length > 0 || parsingError
    ? { modifications: notepadModifications.length > 0 ? notepadModifications : undefined, error: parsingError }
    : null;

  return { spokenText, notepadUpdate, discussionShouldEnd };
};
