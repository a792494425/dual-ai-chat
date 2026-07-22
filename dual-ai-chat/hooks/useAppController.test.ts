import { describe, expect, it } from 'vitest';
import { MessagePurpose, MessageSender, type ApiKeyStatus, type ChatMessage } from '../types';
import {
  areApiConfigSnapshotsEqual,
  getMissingApiConfigMessage,
  resolveApiKeyStatusAfterConfigSnapshot,
  resolveApiKeyStatusForConfigChange,
} from '../utils/apiConfigStatus';
import {
  MAX_PERSISTED_IMAGE_DATA_URL_LENGTH,
  restoreStoredMessage,
  toStoredChatMessage,
  type StoredChatMessage,
} from '../utils/chatMessageStorage';

const createMessage = (image?: ChatMessage['image']): ChatMessage => ({
  id: 'message-1',
  text: 'hello',
  sender: MessageSender.User,
  purpose: MessagePurpose.UserInput,
  timestamp: new Date('2026-05-23T12:00:00.000Z'),
  image,
});

describe('stored chat message images', () => {
  it('stores persistent image data instead of transient blob URLs', () => {
    const stored = toStoredChatMessage(createMessage({
      previewUrl: 'blob:http://localhost/image-id',
      dataUrl: 'data:image/png;base64,abc',
      name: 'image.png',
      type: 'image/png',
    }));

    expect(stored.image).toEqual({
      dataUrl: 'data:image/png;base64,abc',
      name: 'image.png',
      type: 'image/png',
    });
  });

  it('restores image previews from stored data URLs', () => {
    const restored = restoreStoredMessage({
      ...toStoredChatMessage(createMessage()),
      image: {
        dataUrl: 'data:image/png;base64,abc',
        name: 'image.png',
        type: 'image/png',
      },
    } satisfies StoredChatMessage);

    expect(restored.image).toEqual({
      previewUrl: 'data:image/png;base64,abc',
      dataUrl: 'data:image/png;base64,abc',
      name: 'image.png',
      type: 'image/png',
    });
  });

  it('omits oversized image data from stored messages', () => {
    const oversizedDataUrl = `data:image/png;base64,${'a'.repeat(MAX_PERSISTED_IMAGE_DATA_URL_LENGTH)}`;
    const stored = toStoredChatMessage(createMessage({
      previewUrl: oversizedDataUrl,
      dataUrl: oversizedDataUrl,
      name: 'large.png',
      type: 'image/png',
    }));

    expect(stored.image).toBeUndefined();
  });

  it('omits image data when fallback storage disables image persistence', () => {
    const stored = toStoredChatMessage(createMessage({
      previewUrl: 'data:image/png;base64,abc',
      dataUrl: 'data:image/png;base64,abc',
      name: 'image.png',
      type: 'image/png',
    }), { includeImageData: false });

    expect(stored.image).toBeUndefined();
  });
});

describe('API configuration status', () => {
  it('reports incomplete OpenAI-compatible config without requiring an API key', () => {
    expect(getMissingApiConfigMessage({
      useOpenAiApiConfig: true,
      openAiApiBaseUrl: 'https://example.test/v1',
      openAiApiKey: '',
      openAiCognitoModelId: 'cognito-model',
      openAiMuseModelId: 'muse-model',
    })).toBeNull();

    expect(getMissingApiConfigMessage({
      useOpenAiApiConfig: true,
      openAiApiBaseUrl: '',
      openAiApiKey: '',
      openAiCognitoModelId: 'cognito-model',
      openAiMuseModelId: 'muse-model',
    })).toContain('OpenAI API 配置不完整');
  });

  it('requires only OpenAI base URL and model ids', () => {
    expect(getMissingApiConfigMessage({
      useOpenAiApiConfig: true,
      openAiApiBaseUrl: 'https://example.test/v1',
      openAiApiKey: '',
      openAiCognitoModelId: 'cognito-model',
      openAiMuseModelId: 'muse-model',
    })).toBeNull();

    expect(getMissingApiConfigMessage({
      useOpenAiApiConfig: true,
      openAiApiBaseUrl: 'https://example.test/v1',
      openAiApiKey: '',
      openAiCognitoModelId: '',
      openAiMuseModelId: 'muse-model',
    })).toContain('OpenAI API 配置不完整');
  });

  it('clears stale missing or invalid API status when the current config is complete', () => {
    const staleStatus: ApiKeyStatus = {
      isMissing: true,
      isInvalid: true,
      message: 'old status',
    };

    expect(resolveApiKeyStatusForConfigChange(staleStatus, null)).toEqual({});
  });

  it('keeps an invalid API status when the config itself has not changed', () => {
    const invalidStatus: ApiKeyStatus = {
      isInvalid: true,
      message: 'invalid key',
    };

    expect(resolveApiKeyStatusAfterConfigSnapshot(invalidStatus, null, false)).toBe(invalidStatus);
  });

  it('treats OpenAI API key edits as a configuration change', () => {
    const baseSnapshot = {
      useOpenAiApiConfig: true,
      openAiApiBaseUrl: 'https://example.test/v1',
      openAiApiKey: 'old-key',
      openAiCognitoModelId: 'cognito-model',
      openAiMuseModelId: 'muse-model',
    };

    expect(areApiConfigSnapshotsEqual(baseSnapshot, {
      ...baseSnapshot,
      openAiApiKey: 'new-key',
    })).toBe(false);
  });
});
