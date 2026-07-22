import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_MANUAL_FIXED_TURNS,
  MIN_MANUAL_FIXED_TURNS,
  OPENAI_API_KEY_STORAGE_KEY,
} from '../constants';
import { DiscussionMode } from '../types';
import {
  readStoredBrowserApiKey,
  resolveStoredDiscussionMode,
  resolveStoredManualFixedTurns,
  resolveStoredOpenAiModelId,
  resolveStoredTextSetting,
  syncBrowserApiKeyStorage,
} from '../utils/settingsStorage';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('stored setting resolvers', () => {
  it('migrates the previous OpenAI default without overriding custom ids', () => {
    expect(resolveStoredOpenAiModelId('o4-mini', 'gpt-5.5')).toBe('gpt-5.5');
    expect(resolveStoredOpenAiModelId('local-model', 'gpt-5.5')).toBe('local-model');
    expect(resolveStoredOpenAiModelId(null, 'gpt-5.5')).toBe('gpt-5.5');
  });

  it('restores a valid discussion mode and falls back for unknown values', () => {
    expect(resolveStoredDiscussionMode(DiscussionMode.FixedTurns, DiscussionMode.AiDriven)).toBe(DiscussionMode.FixedTurns);
    expect(resolveStoredDiscussionMode('unknown-mode', DiscussionMode.AiDriven)).toBe(DiscussionMode.AiDriven);
  });

  it('restores manual fixed turns with the minimum enforced', () => {
    expect(resolveStoredManualFixedTurns('4', DEFAULT_MANUAL_FIXED_TURNS, MIN_MANUAL_FIXED_TURNS)).toBe(4);
    expect(resolveStoredManualFixedTurns('0', DEFAULT_MANUAL_FIXED_TURNS, MIN_MANUAL_FIXED_TURNS)).toBe(MIN_MANUAL_FIXED_TURNS);
    expect(resolveStoredManualFixedTurns('not-a-number', DEFAULT_MANUAL_FIXED_TURNS, MIN_MANUAL_FIXED_TURNS)).toBe(DEFAULT_MANUAL_FIXED_TURNS);
  });

  it('preserves an intentionally empty stored text setting', () => {
    expect(resolveStoredTextSetting('', 'default prompt')).toBe('');
    expect(resolveStoredTextSetting(null, 'default prompt')).toBe('default prompt');
  });
});

describe('readStoredBrowserApiKey', () => {
  it('ignores browser-side OpenAI API keys in server proxy mode', () => {
    expect(readStoredBrowserApiKey(OPENAI_API_KEY_STORAGE_KEY, true)).toBe('');
  });

  it('restores browser-side OpenAI API keys for static deployments', () => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => 'stored-browser-key'),
    });

    expect(readStoredBrowserApiKey(OPENAI_API_KEY_STORAGE_KEY, false)).toBe('stored-browser-key');
  });
});

describe('syncBrowserApiKeyStorage', () => {
  it('removes stale browser-side API keys in server proxy mode', () => {
    const removeItem = vi.fn();
    const setItem = vi.fn();
    vi.stubGlobal('localStorage', {
      removeItem,
      setItem,
    });

    syncBrowserApiKeyStorage(OPENAI_API_KEY_STORAGE_KEY, 'stale-browser-key', true);

    expect(removeItem).toHaveBeenCalledWith(OPENAI_API_KEY_STORAGE_KEY);
    expect(setItem).not.toHaveBeenCalled();
  });

  it('stores browser-side API keys for static deployments', () => {
    const removeItem = vi.fn();
    const setItem = vi.fn();
    vi.stubGlobal('localStorage', {
      removeItem,
      setItem,
    });

    syncBrowserApiKeyStorage(OPENAI_API_KEY_STORAGE_KEY, 'browser-key', false);

    expect(setItem).toHaveBeenCalledWith(OPENAI_API_KEY_STORAGE_KEY, 'browser-key');
    expect(removeItem).not.toHaveBeenCalled();
  });
});
