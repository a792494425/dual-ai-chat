import { describe, expect, it } from 'vitest';
import {
  DEFAULT_COGNITO_MODEL_API_NAME,
  DEFAULT_MUSE_MODEL_API_NAME,
  DEFAULT_OPENAI_COGNITO_MODEL_ID,
  DEFAULT_OPENAI_MUSE_MODEL_ID,
  MODELS,
} from './constants';

describe('model defaults', () => {
  it('uses OpenAI model ids for both assistant roles', () => {
    expect(DEFAULT_COGNITO_MODEL_API_NAME).toBe(DEFAULT_OPENAI_COGNITO_MODEL_ID);
    expect(DEFAULT_MUSE_MODEL_API_NAME).toBe(DEFAULT_OPENAI_MUSE_MODEL_ID);
  });

  it('keeps OpenAI-backed assistant models available', () => {
    const apiNames = MODELS.map(model => model.apiName);

    expect(apiNames).toContain(DEFAULT_OPENAI_COGNITO_MODEL_ID);
    expect(apiNames).toContain(DEFAULT_OPENAI_MUSE_MODEL_ID);
    expect(MODELS.every(model => model.supportsSystemInstruction)).toBe(true);
  });

  it('uses the latest OpenAI default model id', () => {
    expect(DEFAULT_OPENAI_COGNITO_MODEL_ID).toBe('gpt-5.5');
    expect(DEFAULT_OPENAI_MUSE_MODEL_ID).toBe('gpt-5.5');
  });
});
