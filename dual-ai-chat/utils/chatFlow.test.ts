import { describe, expect, it } from 'vitest';
import {
  CHAT_FLOW_STEP_IDS,
  getCognitoReplyStepId,
  getImageContextInstruction,
  getMuseReplyStepId,
  isApiKeyErrorMessage,
  isCancellationErrorMessage,
  isCognitoReplyStep,
  isFinalAnswerStep,
  isMuseReplyStep,
} from './chatFlow';

describe('chat flow helpers', () => {
  it('builds stable step identifiers used for retry and resume', () => {
    expect(CHAT_FLOW_STEP_IDS.cognitoInitialToMuse).toBe('cognito-initial-to-muse');
    expect(CHAT_FLOW_STEP_IDS.cognitoFinalAnswer).toBe('cognito-final-answer');
    expect(getMuseReplyStepId(3)).toBe('muse-reply-to-cognito-turn-3');
    expect(getCognitoReplyStepId(3)).toBe('cognito-reply-to-muse-turn-3');
  });

  it('classifies known step identifiers without duplicating string prefixes', () => {
    expect(isFinalAnswerStep('cognito-final-answer')).toBe(true);
    expect(isMuseReplyStep('muse-reply-to-cognito-turn-0')).toBe(true);
    expect(isCognitoReplyStep('cognito-reply-to-muse-turn-0')).toBe(true);
    expect(isMuseReplyStep('cognito-reply-to-muse-turn-0')).toBe(false);
  });

  it('returns the image context instruction only when an image is present', () => {
    expect(getImageContextInstruction(false)).toBe('');
    expect(getImageContextInstruction(true)).toContain('用户还提供了一张图片');
  });

  it('classifies cancellation and API key error messages consistently', () => {
    expect(isCancellationErrorMessage('用户取消操作')).toBe(true);
    expect(isCancellationErrorMessage('用户已停止手动重试')).toBe(false);
    expect(isApiKeyErrorMessage('API密钥无效')).toBe(true);
    expect(isApiKeyErrorMessage('API 密钥缺失')).toBe(true);
    expect(isApiKeyErrorMessage('api key not provided')).toBe(true);
    expect(isApiKeyErrorMessage('network failed')).toBe(false);
  });
});
