import { describe, expect, it } from 'vitest';
import { applyNotepadModifications } from './notepadUtils';

describe('applyNotepadModifications', () => {
  it('appends to an empty notepad without adding a leading newline', () => {
    const { newContent } = applyNotepadModifications('', [
      { action: 'append', content: '第一行' },
    ]);

    expect(newContent).toBe('第一行');
  });

  it('prepends to an empty notepad without adding a trailing newline', () => {
    const { newContent } = applyNotepadModifications('', [
      { action: 'prepend', content: '第一行' },
    ]);

    expect(newContent).toBe('第一行');
  });

  it('rejects empty search strings instead of inserting replacement text everywhere', () => {
    const { newContent, errors } = applyNotepadModifications('abc', [
      { action: 'search_and_replace', find: '', replacement: 'x', all: true },
    ]);

    expect(newContent).toBe('abc');
    expect(errors[0]).toContain('查找文本不能为空');
  });

  it('warns when replacing all occurrences but the search text is missing', () => {
    const { newContent, errors } = applyNotepadModifications('abc', [
      { action: 'search_and_replace', find: 'z', replacement: 'x', all: true },
    ]);

    expect(newContent).toBe('abc');
    expect(errors[0]).toContain('未找到文本');
  });

  it('replaces a section without inserting extra blank lines around the new content', () => {
    const { newContent } = applyNotepadModifications('# A\nold\n# B\nnext', [
      { action: 'replace_section', header: 'A', content: 'new' },
    ]);

    expect(newContent).toBe('# A\nnew\n# B\nnext');
  });

  it('appends to a section without inserting extra blank lines before the next section', () => {
    const { newContent } = applyNotepadModifications('# A\nold\n# B\nnext', [
      { action: 'append_to_section', header: 'A', content: 'new' },
    ]);

    expect(newContent).toBe('# A\nold\nnew\n# B\nnext');
  });

  it('clears a section without leaving a blank line when replacement content is empty', () => {
    const { newContent } = applyNotepadModifications('# A\nold\n# B\nnext', [
      { action: 'replace_section', header: 'A', content: '' },
    ]);

    expect(newContent).toBe('# A\n# B\nnext');
  });

  it('leaves a section unchanged when appending empty content', () => {
    const { newContent } = applyNotepadModifications('# A\nold\n# B\nnext', [
      { action: 'append_to_section', header: 'A', content: '' },
    ]);

    expect(newContent).toBe('# A\nold\n# B\nnext');
  });

  it('stops section replacement at compact markdown headers without a space', () => {
    const { newContent } = applyNotepadModifications('# A\nold\n#B\nnext', [
      { action: 'replace_section', header: 'A', content: 'new' },
    ]);

    expect(newContent).toBe('# A\nnew\n#B\nnext');
  });

  it('appends before compact markdown headers without a space', () => {
    const { newContent } = applyNotepadModifications('# A\nold\n#B\nnext', [
      { action: 'append_to_section', header: 'A', content: 'new' },
    ]);

    expect(newContent).toBe('# A\nold\nnew\n#B\nnext');
  });

  it('reports malformed append actions without writing undefined into the notepad', () => {
    const { newContent, errors } = applyNotepadModifications('abc', [
      { action: 'append' },
    ]);

    expect(newContent).toBe('abc');
    expect(errors[0]).toContain('content 必须是字符串');
  });

  it('reports unknown notepad actions instead of silently ignoring them', () => {
    const { newContent, errors } = applyNotepadModifications('abc', [
      { action: 'rename_section', content: 'x' },
    ]);

    expect(newContent).toBe('abc');
    expect(errors[0]).toContain('未知的记事本操作');
  });

  it('reports malformed search text without throwing', () => {
    const { newContent, errors } = applyNotepadModifications('abc', [
      { action: 'search_and_replace', find: 123, replacement: 'x' },
    ]);

    expect(newContent).toBe('abc');
    expect(errors[0]).toContain('find 必须是非空字符串');
  });
});
