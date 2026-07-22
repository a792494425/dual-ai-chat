import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateOpenAiResponse } from './openaiService';

describe('generateOpenAiResponse', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('uses the Docker server proxy without sending OpenAI-compatible API keys', async () => {
    vi.stubEnv('VITE_API_TRANSPORT', 'server-proxy');
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        text: 'hello from proxy',
        durationMs: 12,
      }),
    } as Response);

    const result = await generateOpenAiResponse(
      'prompt',
      'gpt-4o',
      'sk-browser-key',
      'https://openai.example.test/v1/',
      'system',
      { mimeType: 'image/png', data: 'abc' },
    );

    expect(result.text).toBe('hello from proxy');
    expect(fetchMock).toHaveBeenCalledWith('/api/ai/generate', expect.any(Object));

    const [, init] = fetchMock.mock.calls[0];
    const body = JSON.parse(String((init as RequestInit).body));

    expect(body).toEqual({
      provider: 'openai',
      prompt: 'prompt',
      model: 'gpt-4o',
      systemInstruction: 'system',
      imagePart: {
        inlineData: {
          mimeType: 'image/png',
          data: 'abc',
        },
      },
      openai: {
        baseUrl: 'https://openai.example.test/v1/',
      },
    });
    expect(JSON.stringify(body)).not.toContain('sk-browser-key');
    expect(JSON.stringify(body)).not.toContain('apiKey');
  });

  it('normalizes a trailing slash in the base URL before calling chat completions', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: 'hello',
            },
          },
        ],
      }),
    } as Response);

    await generateOpenAiResponse(
      'prompt',
      'model',
      'key',
      'https://example.test/v1/',
    );

    expect(fetchMock).toHaveBeenCalledWith(
      'https://example.test/v1/chat/completions',
      expect.any(Object),
    );
  });

  it('accepts a pasted chat completions URL as the base URL', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: 'hello',
            },
          },
        ],
      }),
    } as Response);

    await generateOpenAiResponse(
      'prompt',
      'model',
      'key',
      'https://example.test/v1/chat/completions/',
    );

    expect(fetchMock).toHaveBeenCalledWith(
      'https://example.test/v1/chat/completions',
      expect.any(Object),
    );
  });

  it('falls back to status text when an OpenAI error message is not text', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 400,
      statusText: 'Bad Request',
      json: async () => ({
        error: {
          message: { nested: 'not text' },
        },
      }),
    } as Response);

    const result = await generateOpenAiResponse(
      'prompt',
      'model',
      'key',
      'https://example.test/v1',
    );

    expect(result.text).toBe('Bad Request');
    expect(result.error).toBe('OpenAI API error');
  });

  it('accepts an empty string message content as a valid response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: '',
            },
          },
        ],
      }),
    } as Response);

    const result = await generateOpenAiResponse(
      'prompt',
      'model',
      'key',
      'https://example.test/v1',
    );

    expect(result.text).toBe('');
    expect(result.error).toBeUndefined();
  });

  it('omits the Authorization header when the browser API key is blank', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: 'hello',
            },
          },
        ],
      }),
    } as Response);

    await generateOpenAiResponse(
      'prompt',
      'model',
      '   ',
      'https://example.test/v1',
    );

    const [, init] = fetchMock.mock.calls[0];
    expect((init as RequestInit).headers).not.toHaveProperty('Authorization');
  });

  it('returns a config error when the direct OpenAI base URL is blank', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    const result = await generateOpenAiResponse(
      'prompt',
      'model',
      'key',
      '   ',
    );

    expect(result).toEqual({
      text: 'OpenAI 兼容接口配置不完整：缺少 Base URL。',
      durationMs: expect.any(Number),
      error: 'OpenAI config incomplete',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
