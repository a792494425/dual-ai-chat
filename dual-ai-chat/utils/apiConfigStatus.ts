import type { ApiKeyStatus } from '../types';

export interface ApiConfigSnapshot {
  useOpenAiApiConfig: boolean;
  openAiApiBaseUrl: string;
  openAiApiKey: string;
  openAiCognitoModelId: string;
  openAiMuseModelId: string;
}

export const getMissingApiConfigMessage = (snapshot: ApiConfigSnapshot): string | null => {
  if (!snapshot.openAiApiBaseUrl.trim() || !snapshot.openAiCognitoModelId.trim() || !snapshot.openAiMuseModelId.trim()) {
    return "OpenAI API 配置不完整 (需要基地址和Cognito/Muse的模型ID)。请在设置中提供。";
  }

  return null;
};

export const areApiConfigSnapshotsEqual = (a: ApiConfigSnapshot, b: ApiConfigSnapshot): boolean => {
  return (
    a.useOpenAiApiConfig === b.useOpenAiApiConfig &&
    a.openAiApiBaseUrl === b.openAiApiBaseUrl &&
    a.openAiApiKey === b.openAiApiKey &&
    a.openAiCognitoModelId === b.openAiCognitoModelId &&
    a.openAiMuseModelId === b.openAiMuseModelId
  );
};

export const resolveApiKeyStatusForConfigChange = (
  currentStatus: ApiKeyStatus,
  missingKeyMsg: string | null
): ApiKeyStatus => {
  if (missingKeyMsg) {
    return { isMissing: true, message: missingKeyMsg };
  }

  if (currentStatus.isMissing || currentStatus.isInvalid) {
    return {};
  }

  return currentStatus;
};

export const resolveApiKeyStatusAfterConfigSnapshot = (
  currentStatus: ApiKeyStatus,
  missingKeyMsg: string | null,
  hasConfigChanged: boolean
): ApiKeyStatus => {
  if (missingKeyMsg) {
    return { isMissing: true, message: missingKeyMsg };
  }

  if (hasConfigChanged) {
    return resolveApiKeyStatusForConfigChange(currentStatus, missingKeyMsg);
  }

  return currentStatus;
};
