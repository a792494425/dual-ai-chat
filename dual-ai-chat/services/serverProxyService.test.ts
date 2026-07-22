import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateServerProxyResponse } from './serverProxyService';

describe('generateServerProxyResponse', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('posts OpenAI requests to the same-origin Docker proxy without API keys', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        text: 'hello',
        durationMs: 12,
      }),
    } as Response);

    await generateServerProxyResponse({
      provider: 'openai',
      prompt: 'prompt',
      model: 'gpt-5.5',
      systemInstruction: 'system',
      imagePart: {
        inlineData: {
          mimeType: 'image/png',
          data: 'abc',
        },
      },
      openai: {
        baseUrl: 'https://api.openai.com/v1',
      },
    });

    expect(fetchMock).toHaveBeenCalledWith('/api/ai/generate', expect.any(Object));
    const [, init] = fetchMock.mock.calls[0];
    const body = JSON.parse(String((init as RequestInit).body));

    expect(body).toEqual({
      provider: 'openai',
      prompt: 'prompt',
      model: 'gpt-5.5',
      systemInstruction: 'system',
      imagePart: {
        inlineData: {
          mimeType: 'image/png',
          data: 'abc',
        },
      },
      openai: {
        baseUrl: 'https://api.openai.com/v1',
      },
    });
    expect(JSON.stringify(body)).not.toContain('apiKey');
    expect(JSON.stringify(body)).not.toContain('sk-');
  });

  it('returns structured proxy errors without throwing', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
      json: async () => ({
        text: 'proxy failed',
        error: 'Proxy error',
        durationMs: 20,
      }),
    } as Response);

    const result = await generateServerProxyResponse({
      provider: 'openai',
      prompt: 'prompt',
      model: 'gpt-4o',
      openai: {
        baseUrl: 'https://api.openai.com/v1',
      },
    });

    expect(result).toEqual({
      text: 'proxy failed',
      error: 'Proxy error',
      durationMs: 20,
    });
  });

  it('keeps non-OK proxy responses readable when the body omits text', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 502,
      statusText: 'Bad Gateway',
      json: async () => ({
        error: 'Upstream failed',
      }),
    } as Response);

    const result = await generateServerProxyResponse({
      provider: 'openai',
      prompt: 'prompt',
      model: 'gpt-4o',
      openai: {
        baseUrl: 'https://api.openai.com/v1',
      },
    });

    expect(result.text).toBe('Bad Gateway');
    expect(result.error).toBe('Upstream failed');
  });
});
