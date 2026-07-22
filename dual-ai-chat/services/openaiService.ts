import type { AiResponsePayload, OpenAiImagePart } from '../types';
import { isServerProxyTransport } from '../config/apiTransport';
import { generateServerProxyResponse } from './serverProxyService';
import { USER_CANCELLED_OPERATION_MESSAGE } from '../utils/chatFlow';
import { logError } from '../utils/logger';

interface OpenAiMessageContentPartText {
  type: 'text';
  text: string;
}
interface OpenAiMessageContentPartImage {
  type: 'image_url';
  image_url: {
    url: string;
    detail?: 'low' | 'high' | 'auto';
  };
}
type OpenAiMessageContentPart = OpenAiMessageContentPartText | OpenAiMessageContentPartImage;

interface OpenAiChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string | Array<OpenAiMessageContentPart>;
}

interface OpenAiErrorResponse {
  error?: {
    message?: string;
  };
}

const readOpenAiErrorMessage = (value: unknown): string | undefined => {
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }

  const errorResponse = value as OpenAiErrorResponse;
  const message = errorResponse.error?.message;
  return typeof message === 'string' ? message : undefined;
};

const normalizeOpenAiBaseUrl = (baseUrl?: string): string => {
  return typeof baseUrl === 'string'
    ? baseUrl
        .trim()
        .replace(/\/+$/, '')
        .replace(/\/chat\/completions$/, '')
    : '';
};

export const generateOpenAiResponse = async (
  prompt: string,
  modelId: string,
  apiKey: string,
  baseUrl?: string,
  systemInstruction?: string,
  imagePart?: OpenAiImagePart,
  signal?: AbortSignal
): Promise<AiResponsePayload> => {
  const startTime = performance.now();
  const normalizedBaseUrl = normalizeOpenAiBaseUrl(baseUrl);
  if (isServerProxyTransport()) {
    return generateServerProxyResponse({
      provider: 'openai',
      prompt,
      model: modelId,
      systemInstruction,
      imagePart: imagePart && imagePart.data ? {
        inlineData: {
          mimeType: imagePart.mimeType,
          data: imagePart.data,
        },
      } : undefined,
      openai: {
        baseUrl: baseUrl ?? '',
      },
    }, signal);
  }

  if (!normalizedBaseUrl) {
    return {
      text: 'OpenAI 兼容接口配置不完整：缺少 Base URL。',
      durationMs: performance.now() - startTime,
      error: 'OpenAI config incomplete',
    };
  }

  const messages: OpenAiChatMessage[] = [];

  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }

  let userMessageContent: string | Array<OpenAiMessageContentPart>;
  if (imagePart && imagePart.data) {
    userMessageContent = [
      { type: 'text', text: prompt },
      {
        type: 'image_url',
        image_url: {
          url: `data:${imagePart.mimeType};base64,${imagePart.data}`,
        },
      },
    ];
  } else {
    userMessageContent = prompt;
  }
  messages.push({ role: 'user', content: userMessageContent });

  const requestBody = {
    model: modelId,
    messages: messages,
  };
  const trimmedApiKey = apiKey.trim();

  try {
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }

    const response = await fetch(`${normalizedBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(trimmedApiKey ? { Authorization: `Bearer ${trimmedApiKey}` } : {}),
      },
      body: JSON.stringify(requestBody),
      signal,
    });

    const durationMs = performance.now() - startTime;

    if (!response.ok) {
      let errorBody: unknown;
      try {
        errorBody = await response.json();
      } catch {
        errorBody = undefined;
      }
      const errorMessage =
        readOpenAiErrorMessage(errorBody) ||
        response.statusText ||
        `请求失败，状态码: ${response.status}`;

      let errorType = "OpenAI API error";
      if (response.status === 401 || response.status === 403) {
        errorType = "API key invalid or permission denied";
      } else if (response.status === 429) {
        errorType = "Quota exceeded";
      }
      logError("OpenAI API Error:", errorMessage, "Status:", response.status, "Body:", errorBody);
      return { text: errorMessage, durationMs, error: errorType };
    }

    const data = await response.json();

    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== 'string') {
      logError("OpenAI API: 无效的响应结构", data);
      return { text: "AI响应格式无效。", durationMs, error: "Invalid response structure" };
    }

    return { text: content, durationMs };

  } catch (error) {
    if (error instanceof Error && (error.name === 'AbortError' || error.message.includes('Aborted'))) {
      const durationMs = performance.now() - startTime;
      return { text: USER_CANCELLED_OPERATION_MESSAGE, durationMs, error: "AbortError" };
    }

    logError("调用OpenAI API时出错:", error);
    const durationMs = performance.now() - startTime;
    let errorMessage = "与AI通信时发生未知错误。";
    let errorType = "Unknown AI error";
    if (error instanceof Error) {
      errorMessage = `与AI通信时出错: ${error.message}`;
      errorType = error.name;
    }
    return { text: errorMessage, durationMs, error: errorType };
  }
};
