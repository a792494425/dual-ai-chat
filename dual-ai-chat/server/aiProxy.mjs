import { performance } from 'node:perf_hooks';

const normalizeOpenAiBaseUrl = (baseUrl) => {
  return typeof baseUrl === 'string'
    ? baseUrl.trim().replace(/\/+$/, '').replace(/\/chat\/completions$/, '')
    : '';
};

const getDurationMs = (startTime) => performance.now() - startTime;

const createResult = (status, body) => ({ status, body });

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

const readString = (value) => typeof value === 'string' ? value : undefined;

const createAbortResult = (startTime) => createResult(499, {
  text: '用户取消操作',
  durationMs: getDurationMs(startTime),
  error: 'AbortError',
});

const readFirstNonBlankString = (...values) => {
  for (const value of values) {
    if (typeof value !== 'string') continue;

    const trimmedValue = value.trim();
    if (trimmedValue) return trimmedValue;
  }

  return undefined;
};

const readOpenAiApiKey = (env) => {
  return readFirstNonBlankString(env.OPENAI_API_KEY, env.OPENAI_COMPAT_API_KEY, env.OPENAI_COMPATIBLE_API_KEY);
};

const readImagePart = (imagePart) => {
  if (!isRecord(imagePart) || !isRecord(imagePart.inlineData)) return undefined;

  const mimeType = readString(imagePart.inlineData.mimeType);
  const data = readString(imagePart.inlineData.data);
  if (!mimeType || !data) return undefined;

  return {
    inlineData: {
      mimeType,
      data,
    },
  };
};

const readOpenAiErrorMessage = (value) => {
  return isRecord(value) && isRecord(value.error) && typeof value.error.message === 'string'
    ? value.error.message
    : undefined;
};

const mapUpstreamError = (error, defaultMessagePrefix) => {
  if (error instanceof Error) {
    if (error.name === 'AbortError' || error.message.includes('Aborted')) {
      return {
        text: '用户取消操作',
        error: 'AbortError',
      };
    }

    let message = `${defaultMessagePrefix}: ${error.message}`;
    let type = error.name || 'Upstream AI error';

    if (
      error.message.includes('API key not valid') ||
      error.message.includes('API_KEY_INVALID') ||
      error.message.includes('permission-denied') ||
      (error.message.includes('forbidden') && error.message.toLowerCase().includes('api key'))
    ) {
      message = '服务端 OpenAI API 密钥无效或权限不足。请检查 Docker 环境变量配置。';
      type = 'API key invalid or permission denied';
    } else if (error.message.includes('Quota exceeded')) {
      message = 'API配额已超出。请检查服务端密钥对应账号的配额。';
      type = 'Quota exceeded';
    }

    return {
      text: message,
      error: type,
    };
  }

  return {
    text: `${defaultMessagePrefix}: 未知错误。`,
    error: 'Unknown AI error',
  };
};

const handleOpenAiRequest = async (request, options, startTime) => {
  const baseUrl = normalizeOpenAiBaseUrl(request.openai?.baseUrl);
  if (!baseUrl) {
    return createResult(400, {
      text: 'OpenAI 接口配置不完整：缺少 Base URL。',
      durationMs: getDurationMs(startTime),
      error: 'OpenAI config incomplete',
    });
  }

  const messages = [];
  const systemInstruction = readString(request.systemInstruction);
  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }

  const imagePart = readImagePart(request.imagePart);
  const prompt = readString(request.prompt) || '';
  const userContent = imagePart
    ? [
        { type: 'text', text: prompt },
        {
          type: 'image_url',
          image_url: {
            url: `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`,
          },
        },
      ]
    : prompt;
  messages.push({ role: 'user', content: userContent });

  const headers = {
    'Content-Type': 'application/json',
  };
  const apiKey = readOpenAiApiKey(options.env);
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  try {
    const response = await options.fetchImpl(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: request.model,
        messages,
      }),
      signal: options.signal,
    });

    const durationMs = getDurationMs(startTime);
    let data;
    try {
      data = await response.json();
    } catch {
      data = undefined;
    }

    if (!response.ok) {
      let errorType = 'OpenAI API error';
      if (response.status === 401 || response.status === 403) {
        errorType = 'API key invalid or permission denied';
      } else if (response.status === 429) {
        errorType = 'Quota exceeded';
      }

      return createResult(response.status || 502, {
        text: readOpenAiErrorMessage(data) || response.statusText || `OpenAI 接口请求失败，状态码: ${response.status}`,
        durationMs,
        error: errorType,
      });
    }

    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== 'string') {
      return createResult(502, {
        text: 'AI响应格式无效。',
        durationMs,
        error: 'Invalid response structure',
      });
    }

    return createResult(200, {
      text: content,
      durationMs,
    });
  } catch (error) {
    const mapped = mapUpstreamError(error, '调用 OpenAI 接口时出错');
    return createResult(mapped.error === 'AbortError' ? 499 : 502, {
      ...mapped,
      durationMs: getDurationMs(startTime),
    });
  }
};

export const handleGenerateAiResponse = async (request, options = {}) => {
  const startTime = performance.now();
  const resolvedOptions = {
    env: process.env,
    fetchImpl: globalThis.fetch,
    ...options,
  };

  if (resolvedOptions.signal?.aborted) {
    return createAbortResult(startTime);
  }

  if (!isRecord(request)) {
    return createResult(400, {
      text: '本地代理收到的请求格式无效。',
      durationMs: getDurationMs(startTime),
      error: 'Invalid proxy request',
    });
  }

  if (readString(request.prompt) === undefined || !readString(request.model)) {
    return createResult(400, {
      text: '本地代理请求缺少 prompt 或 model。',
      durationMs: getDurationMs(startTime),
      error: 'Invalid proxy request',
    });
  }

  if (request.provider !== 'openai') {
    return createResult(400, {
      text: '本地代理只支持 OpenAI API。',
      durationMs: getDurationMs(startTime),
      error: 'Unsupported provider',
    });
  }

  return handleOpenAiRequest(request, resolvedOptions, startTime);
};
