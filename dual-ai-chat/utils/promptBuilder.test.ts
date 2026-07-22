import { describe, expect, it } from 'vitest';
import { DiscussionMode } from '../types';
import { buildFinalAnswerPrompt } from './promptBuilder';

describe('prompt builders', () => {
  it('preserves dollar replacement tokens from notepad content literally', () => {
    const prompt = buildFinalAnswerPrompt(
      '测试问题',
      '',
      [],
      '价格标记: $& / $1',
      DiscussionMode.AiDriven
    );

    expect(prompt).toContain('价格标记: $& / $1');
  });
});
