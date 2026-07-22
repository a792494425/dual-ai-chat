import { useState, useEffect, useMemo } from 'react';
import {
  COGNITO_SYSTEM_PROMPT_HEADER,
  MUSE_SYSTEM_PROMPT_HEADER,
  DEFAULT_MANUAL_FIXED_TURNS,
  MIN_MANUAL_FIXED_TURNS,
  OPENAI_API_BASE_URL_STORAGE_KEY,
  OPENAI_API_KEY_STORAGE_KEY,
  OPENAI_COGNITO_MODEL_ID_STORAGE_KEY,
  OPENAI_MUSE_MODEL_ID_STORAGE_KEY,
  DEFAULT_OPENAI_API_BASE_URL,
  DEFAULT_OPENAI_COGNITO_MODEL_ID,
  DEFAULT_OPENAI_MUSE_MODEL_ID,
  FONT_SIZE_STORAGE_KEY,
  DEFAULT_FONT_SIZE_SCALE,
  DISCUSSION_MODE_STORAGE_KEY,
  MANUAL_FIXED_TURNS_STORAGE_KEY,
  COGNITO_SYSTEM_PROMPT_STORAGE_KEY,
  MUSE_SYSTEM_PROMPT_STORAGE_KEY,
} from '../constants';
import { DiscussionMode, type AiModel } from '../types';
import { isServerProxyTransport } from '../config/apiTransport';
import {
  readStoredBrowserApiKey,
  readStoredNumber,
  resolveStoredDiscussionMode,
  resolveStoredManualFixedTurns,
  resolveStoredOpenAiModelId,
  resolveStoredTextSetting,
  useBrowserApiKeyStorageSync,
  useLocalStorageSync,
} from '../utils/settingsStorage';

export const useSettings = () => {
  const usesServerProxy = isServerProxyTransport();
  const useOpenAiApiConfig = true;

  const [openAiApiBaseUrl, setOpenAiApiBaseUrl] = useState<string>(() => {
    return localStorage.getItem(OPENAI_API_BASE_URL_STORAGE_KEY) || DEFAULT_OPENAI_API_BASE_URL;
  });
  const [openAiApiKey, setOpenAiApiKey] = useState<string>(() => {
    return readStoredBrowserApiKey(OPENAI_API_KEY_STORAGE_KEY, usesServerProxy);
  });
  const [openAiCognitoModelId, setOpenAiCognitoModelId] = useState<string>(() => {
    return resolveStoredOpenAiModelId(
      localStorage.getItem(OPENAI_COGNITO_MODEL_ID_STORAGE_KEY),
      DEFAULT_OPENAI_COGNITO_MODEL_ID
    );
  });
  const [openAiMuseModelId, setOpenAiMuseModelId] = useState<string>(() => {
    return resolveStoredOpenAiModelId(
      localStorage.getItem(OPENAI_MUSE_MODEL_ID_STORAGE_KEY),
      DEFAULT_OPENAI_MUSE_MODEL_ID
    );
  });

  const [discussionMode, setDiscussionMode] = useState<DiscussionMode>(() => {
    return resolveStoredDiscussionMode(
      localStorage.getItem(DISCUSSION_MODE_STORAGE_KEY),
      DiscussionMode.AiDriven
    );
  });
  const [manualFixedTurns, setManualFixedTurns] = useState<number>(() => {
    return resolveStoredManualFixedTurns(
      localStorage.getItem(MANUAL_FIXED_TURNS_STORAGE_KEY),
      DEFAULT_MANUAL_FIXED_TURNS,
      MIN_MANUAL_FIXED_TURNS
    );
  });
  const [cognitoSystemPrompt, setCognitoSystemPrompt] = useState<string>(() => {
    return resolveStoredTextSetting(
      localStorage.getItem(COGNITO_SYSTEM_PROMPT_STORAGE_KEY),
      COGNITO_SYSTEM_PROMPT_HEADER
    );
  });
  const [museSystemPrompt, setMuseSystemPrompt] = useState<string>(() => {
    return resolveStoredTextSetting(
      localStorage.getItem(MUSE_SYSTEM_PROMPT_STORAGE_KEY),
      MUSE_SYSTEM_PROMPT_HEADER
    );
  });
  const [fontSizeScale, setFontSizeScale] = useState<number>(() => {
    return readStoredNumber(FONT_SIZE_STORAGE_KEY, DEFAULT_FONT_SIZE_SCALE);
  });

  useLocalStorageSync(OPENAI_API_BASE_URL_STORAGE_KEY, openAiApiBaseUrl);
  useBrowserApiKeyStorageSync(OPENAI_API_KEY_STORAGE_KEY, openAiApiKey, usesServerProxy);
  useLocalStorageSync(OPENAI_COGNITO_MODEL_ID_STORAGE_KEY, openAiCognitoModelId);
  useLocalStorageSync(OPENAI_MUSE_MODEL_ID_STORAGE_KEY, openAiMuseModelId);
  useLocalStorageSync(DISCUSSION_MODE_STORAGE_KEY, discussionMode);
  useLocalStorageSync(MANUAL_FIXED_TURNS_STORAGE_KEY, manualFixedTurns);
  useLocalStorageSync(COGNITO_SYSTEM_PROMPT_STORAGE_KEY, cognitoSystemPrompt);
  useLocalStorageSync(MUSE_SYSTEM_PROMPT_STORAGE_KEY, museSystemPrompt);

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontSizeScale * 100}%`;
    localStorage.setItem(FONT_SIZE_STORAGE_KEY, fontSizeScale.toString());
  }, [fontSizeScale]);

  const actualCognitoModelDetails: AiModel = useMemo(() => {
    return {
      id: 'openai-cognito',
      name: `OpenAI Cognito: ${openAiCognitoModelId || '未指定'}`,
      apiName: openAiCognitoModelId || DEFAULT_OPENAI_COGNITO_MODEL_ID,
      supportsSystemInstruction: true,
    };
  }, [openAiCognitoModelId]);

  const actualMuseModelDetails: AiModel = useMemo(() => {
    return {
      id: 'openai-muse',
      name: `OpenAI Muse: ${openAiMuseModelId || '未指定'}`,
      apiName: openAiMuseModelId || DEFAULT_OPENAI_MUSE_MODEL_ID,
      supportsSystemInstruction: true,
    };
  }, [openAiMuseModelId]);

  return {
    useOpenAiApiConfig,
    openAiApiBaseUrl, setOpenAiApiBaseUrl,
    openAiApiKey, setOpenAiApiKey,
    openAiCognitoModelId, setOpenAiCognitoModelId,
    openAiMuseModelId, setOpenAiMuseModelId,

    discussionMode, setDiscussionMode,
    manualFixedTurns, setManualFixedTurns,
    cognitoSystemPrompt, setCognitoSystemPrompt,
    museSystemPrompt, setMuseSystemPrompt,

    fontSizeScale, setFontSizeScale,

    actualCognitoModelDetails,
    actualMuseModelDetails,
  };
};
