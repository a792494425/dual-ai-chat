import { escapeRegExp } from './regexUtils';

const splitContentLines = (content: string): string[] => {
  const trimmedContent = content.replace(/^\n+|\n+$/g, '');
  return trimmedContent ? trimmedContent.split('\n') : [];
};

const ACTIONS_REQUIRING_CONTENT = new Set([
  'replace_all',
  'append',
  'prepend',
  'replace_section',
  'append_to_section',
]);

const ACTIONS_REQUIRING_HEADER = new Set([
  'replace_section',
  'append_to_section',
]);

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null;
};

const getStringField = (mod: Record<string, unknown>, fieldName: string): string | null => {
  const value = mod[fieldName];
  return typeof value === 'string' ? value : null;
};

const findMarkdownSection = (
  lines: string[],
  header: string
): { startLineIndex: number; endLineIndex: number } | null => {
  const headerPattern = new RegExp(`^(#+)\\s*${escapeRegExp(header)}\\s*$`, 'i');
  let startLineIndex = -1;
  let headerLevel = 0;

  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(headerPattern);
    if (match) {
      startLineIndex = i;
      headerLevel = match[1].length;
      break;
    }
  }

  if (startLineIndex === -1) return null;

  let endLineIndex = lines.length;
  for (let i = startLineIndex + 1; i < lines.length; i++) {
    const match = lines[i].match(/^(#+)\s*/);
    if (match) {
      const currentLevel = match[1].length;
      if (currentLevel <= headerLevel) {
        endLineIndex = i;
        break;
      }
    }
  }

  return { startLineIndex, endLineIndex };
};

export const applyNotepadModifications = (currentContent: string, modifications: readonly unknown[]): { newContent: string; errors: string[] } => {
  let newContent = currentContent;
  const errors: string[] = [];

  modifications.forEach((rawMod, index) => {
    const lines = newContent.split('\n');
    const actionNum = index + 1;

    if (!isRecord(rawMod)) {
      errors.push(`操作 ${actionNum} 失败: 未知的记事本操作。`);
      return;
    }

    const mod = rawMod;
    const actionName = getStringField(mod, 'action');

    if (actionName === null) {
      errors.push(`操作 ${actionNum} 失败: 未知的记事本操作。`);
      return;
    }

    const content = getStringField(mod, 'content');
    const header = getStringField(mod, 'header');

    if (ACTIONS_REQUIRING_CONTENT.has(actionName) && content === null) {
      errors.push(`操作 ${actionNum} ("${actionName}") 失败: content 必须是字符串。`);
      return;
    }

    if (ACTIONS_REQUIRING_HEADER.has(actionName) && header === null) {
      errors.push(`操作 ${actionNum} ("${actionName}") 失败: header 必须是字符串。`);
      return;
    }

    switch (actionName) {
      case 'replace_all':
        newContent = content ?? '';
        break;
      case 'append':
        newContent = newContent
          ? newContent + (newContent.endsWith('\n') ? '' : '\n') + content
          : content ?? '';
        break;
      case 'prepend':
        newContent = newContent
          ? content + ((content ?? '').endsWith('\n') ? '' : '\n') + newContent
          : content ?? '';
        break;
      case 'replace_section': {
        const section = findMarkdownSection(lines, header ?? '');
        if (!section) {
          errors.push(`操作 ${actionNum} ("replace_section") 失败: 未找到标题 "${header}"。`);
          break;
        }

        const before = lines.slice(0, section.startLineIndex + 1);
        const after = lines.slice(section.endLineIndex);

        const finalContent = [...before, ...splitContentLines(content ?? ''), ...after].join('\n');
        newContent = finalContent.replace(/\n{3,}/g, '\n\n');
        break;
      }
      case 'append_to_section': {
        const section = findMarkdownSection(lines, header ?? '');
        if (!section) {
          errors.push(`操作 ${actionNum} ("append_to_section") 失败: 未找到标题 "${header}"。`);
          break;
        }

        const before = lines.slice(0, section.endLineIndex);
        const after = lines.slice(section.endLineIndex);

        const finalContent = [...before, ...splitContentLines(content ?? ''), ...after].join('\n');
        newContent = finalContent.replace(/\n{3,}/g, '\n\n');
        break;
      }
      case 'search_and_replace': {
        const findText = getStringField(mod, 'find');
        const replacement = getStringField(mod, 'replacement');

        if (findText === null) {
          errors.push(`操作 ${actionNum} ("search_and_replace") 失败: find 必须是非空字符串。`);
          break;
        }
        if (!findText) {
          errors.push(`操作 ${actionNum} ("search_and_replace") 失败: 查找文本不能为空。`);
          break;
        }
        if (replacement === null) {
          errors.push(`操作 ${actionNum} ("search_and_replace") 失败: replacement 必须是字符串。`);
          break;
        }

        if (!newContent.includes(findText)) {
          errors.push(`操作 ${actionNum} ("search_and_replace") 警告: 未找到文本 "${findText.substring(0, 20)}..."`);
        }

        if (mod.all) {
          newContent = newContent.replaceAll(findText, replacement);
        } else {
          newContent = newContent.replace(findText, replacement);
        }
        break;
      }
      default:
        errors.push(`操作 ${actionNum} ("${actionName}") 失败: 未知的记事本操作。`);
        break;
    }
  });

  return { newContent, errors };
};

export const formatNotepadContentForAI = (content: string): string => {
  if (!content.trim()) {
    return '';
  }
  return content;
};
