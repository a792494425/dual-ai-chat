import type { AiImagePart, AiResponsePayload } from '../types';
import { USER_CANCELLED_OPERATION_MESSAGE } from '../utils/chatFlow';
import { logError } from '../utils/logger';

interface ServerProxyOpenAiOptions {
  baseUrl: string;
}

interface ServerProxyGenerateRequest {
  provider: 'openai';
  prompt: string;
  model: string;
  systemInstruction?: string;
  imagePart?: AiImagePart;
  openai?: ServerProxyOpenAiOptions;
}

const readProxyResponsePayload = (value: unknown, durationMs: number): AiResponsePayload => {
  if (typeof value !== 'object' || value === null) {
    return {
      text: '本地代理返回了无效响应。',
      durationMs,
      error: 'Invalid proxy response',
    };
  }

  const payload = value as Partial<AiResponsePayload>;
  return {
    text: typeof payload.text === 'string' ? payload.text : '',
    thoughts: typeof payload.thoughts === 'string' ? payload.thoughts : undefined,
    durationMs: typeof payload.durationMs === 'number' ? payload.durationMs : durationMs,
    error: typeof payload.error === 'string' ? payload.error : undefined,
  };
};

export const generateServerProxyResponse = async (
  request: ServerProxyGenerateRequest,
  signal?: AbortSignal
): Promise<AiResponsePayload> => {
  const startTime = performance.now();

  try {
    const response = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
      signal,
    });

    const durationMs = performance.now() - startTime;
    let responsePayload: unknown;
    try {
      responsePayload = await response.json();
    } catch {
      responsePayload = undefined;
    }

    const payload = readProxyResponsePayload(responsePayload, durationMs);
    if (!response.ok) {
      return {
        ...payload,
        text: payload.text || response.statusText || `本地代理请求失败，状态码: ${response.status}`,
        error: payload.error || 'Proxy request failed',
      };
    }

    return payload;
  } catch (error) {
    const durationMs = performance.now() - startTime;
    if (error instanceof Error && (error.name === 'AbortError' || error.message.includes('Aborted'))) {
      return { text: USER_CANCELLED_OPERATION_MESSAGE, durationMs, error: 'AbortError' };
    }

    logError('调用本地代理时出错:', error);
    return {
      text: error instanceof Error ? `调用本地代理时出错: ${error.message}` : '调用本地代理时发生未知错误。',
      durationMs,
      error: error instanceof Error ? error.name : 'Unknown proxy error',
    };
  }
};
