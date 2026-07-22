import { afterEach, describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ApiSettings from './ApiSettings';

describe('ApiSettings', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  const renderApiSettings = (
    isLoading: boolean,
    overrides: Partial<Parameters<typeof ApiSettings>[0]> = {}
  ) => renderToStaticMarkup(createElement(ApiSettings, {
    isLoading,
    openAiApiBaseUrl: 'https://api.openai.com/v1',
    onOpenAiApiBaseUrlChange: vi.fn(),
    openAiApiKey: '',
    onOpenAiApiKeyChange: vi.fn(),
    openAiCognitoModelId: 'gpt-5.5',
    onOpenAiCognitoModelIdChange: vi.fn(),
    openAiMuseModelId: 'gpt-5.5',
    onOpenAiMuseModelIdChange: vi.fn(),
    ...overrides,
  }));

  it('renders OpenAI API settings without provider switches', () => {
    const html = renderApiSettings(true);

    expect(html).toContain('OpenAI API');
    expect(html.match(/<input[^>]*type="checkbox"/g)).toBeNull();
  });

  it('keeps browser-side API key fields for static deployments', () => {
    const openAiHtml = renderApiSettings(false);

    expect(openAiHtml).toContain('sk-...');
    expect(openAiHtml).toContain('http://localhost:11434/v1');
  });

  it('hides browser-side API key fields in Docker server proxy mode', () => {
    vi.stubEnv('VITE_API_TRANSPORT', 'server-proxy');

    const openAiHtml = renderApiSettings(false);

    expect(openAiHtml).not.toContain('sk-...');
    expect(openAiHtml).toContain('http://host.docker.internal:11434/v1');
    expect(openAiHtml).toContain('密钥由 Docker 服务端环境变量提供');
  });
});
