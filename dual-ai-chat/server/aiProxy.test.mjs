import { describe, expect, it, vi } from 'vitest';
import { handleGenerateAiResponse } from './aiProxy.mjs';

describe('handleGenerateAiResponse', () => {
  it('posts OpenAI requests with only the server-side API key', async () => {
    const fetchImpl = vi.fn(async () => ({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: 'openai answer',
            },
          },
        ],
      }),
    }));

    const result = await handleGenerateAiResponse({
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
    }, {
      env: {
        OPENAI_API_KEY: 'server-openai-key',
      },
      fetchImpl,
    });

    expect(result.status).toBe(200);
    expect(result.body.text).toBe('openai answer');
    expect(fetchImpl).toHaveBeenCalledWith(
      'https://openai.example.test/v1/chat/completions',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer server-openai-key',
        }),
      }),
    );

    const [, init] = fetchImpl.mock.calls[0];
    const body = JSON.parse(init.body);
    expect(body).toEqual({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: 'system' },
        {
          role: 'user',
          content: [
            { type: 'text', text: 'prompt' },
            {
              type: 'image_url',
              image_url: {
                url: 'data:image/png;base64,abc',
              },
            },
          ],
        },
      ],
    });
    expect(JSON.stringify(init)).not.toContain('sk-browser-key');
    expect(JSON.stringify(init)).not.toContain('apiKey');
  });

  it('allows OpenAI-compatible local endpoints without an API key', async () => {
    const fetchImpl = vi.fn(async () => ({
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
    }));

    const result = await handleGenerateAiResponse({
      provider: 'openai',
      prompt: 'prompt',
      model: 'local-model',
      openai: {
        baseUrl: 'http://host.docker.internal:11434/v1',
      },
    }, {
      env: {},
      fetchImpl,
    });

    const [, init] = fetchImpl.mock.calls[0];
    expect(result.body.error).toBeUndefined();
    expect(result.body.text).toBe('');
    expect(init.headers).not.toHaveProperty('Authorization');
  });

  it('treats blank OpenAI server keys as unset', async () => {
    const fetchImpl = vi.fn(async () => ({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: 'local answer',
            },
          },
        ],
      }),
    }));

    await handleGenerateAiResponse({
      provider: 'openai',
      prompt: 'prompt',
      model: 'local-model',
      openai: {
        baseUrl: 'http://host.docker.internal:11434/v1',
      },
    }, {
      env: {
        OPENAI_API_KEY: '   ',
      },
      fetchImpl,
    });

    const [, init] = fetchImpl.mock.calls[0];
    expect(init.headers).not.toHaveProperty('Authorization');
  });

  it('falls back to OpenAI key aliases when earlier env vars are blank', async () => {
    const fetchImpl = vi.fn(async () => ({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: 'openai answer',
            },
          },
        ],
      }),
    }));

    await handleGenerateAiResponse({
      provider: 'openai',
      prompt: 'prompt',
      model: 'gpt-4o',
      openai: {
        baseUrl: 'https://openai.example.test/v1',
      },
    }, {
      env: {
        OPENAI_API_KEY: '   ',
        OPENAI_COMPAT_API_KEY: '',
        OPENAI_COMPATIBLE_API_KEY: 'fallback-key',
      },
      fetchImpl,
    });

    const [, init] = fetchImpl.mock.calls[0];
    expect(init.headers.Authorization).toBe('Bearer fallback-key');
  });

  it('normalizes a pasted OpenAI chat completions URL before forwarding', async () => {
    const fetchImpl = vi.fn(async () => ({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: 'openai answer',
            },
          },
        ],
      }),
    }));

    await handleGenerateAiResponse({
      provider: 'openai',
      prompt: 'prompt',
      model: 'gpt-4o',
      openai: {
        baseUrl: 'https://openai.example.test/v1/chat/completions/',
      },
    }, {
      env: {
        OPENAI_API_KEY: 'server-openai-key',
      },
      fetchImpl,
    });

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://openai.example.test/v1/chat/completions',
      expect.any(Object),
    );
  });

  it('accepts an empty prompt when a model is provided', async () => {
    const fetchImpl = vi.fn(async () => ({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: 'image-only answer',
            },
          },
        ],
      }),
    }));

    const result = await handleGenerateAiResponse({
      provider: 'openai',
      prompt: '',
      model: 'gpt-4o',
      imagePart: {
        inlineData: {
          mimeType: 'image/png',
          data: 'abc',
        },
      },
      openai: {
        baseUrl: 'https://openai.example.test/v1',
      },
    }, {
      env: {
        OPENAI_API_KEY: 'server-openai-key',
      },
      fetchImpl,
    });

    expect(result.status).toBe(200);
    expect(result.body.text).toBe('image-only answer');
  });

  it('passes abort signals through to OpenAI requests', async () => {
    const abortController = new AbortController();
    const fetchImpl = vi.fn(async () => ({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: 'openai answer',
            },
          },
        ],
      }),
    }));

    await handleGenerateAiResponse({
      provider: 'openai',
      prompt: 'prompt',
      model: 'gpt-4o',
      openai: {
        baseUrl: 'https://openai.example.test/v1',
      },
    }, {
      env: {
        OPENAI_API_KEY: 'server-openai-key',
      },
      fetchImpl,
      signal: abortController.signal,
    });

    const [, init] = fetchImpl.mock.calls[0];
    expect(init.signal).toBe(abortController.signal);
  });

  it('short-circuits before upstream calls when the request is already aborted', async () => {
    const abortController = new AbortController();
    abortController.abort();
    const fetchImpl = vi.fn();

    const result = await handleGenerateAiResponse({
      provider: 'openai',
      prompt: 'prompt',
      model: 'gpt-4o',
      openai: {
        baseUrl: 'https://openai.example.test/v1',
      },
    }, {
      env: {
        OPENAI_API_KEY: 'server-openai-key',
      },
      fetchImpl,
      signal: abortController.signal,
    });

    expect(result.status).toBe(499);
    expect(result.body.error).toBe('AbortError');
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('rejects non-OpenAI providers without contacting upstream', async () => {
    const fetchImpl = vi.fn();

    const result = await handleGenerateAiResponse({
      provider: 'legacy-provider',
      prompt: 'prompt',
      model: 'legacy-model',
    }, {
      env: {},
      fetchImpl,
    });

    expect(result.status).toBe(400);
    expect(result.body.error).toBe('Unsupported provider');
    expect(result.body.text).toContain('OpenAI API');
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
