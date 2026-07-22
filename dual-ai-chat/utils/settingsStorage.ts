import { useEffect } from 'react';
import {
  LEGACY_OPENAI_MODEL_ID_REPLACEMENTS,
} from '../constants';
import { DiscussionMode } from '../types';

export const readStoredNumber = (storageKey: string, fallback: number): number => {
  const storedValue = localStorage.getItem(storageKey);
  if (!storedValue?.trim()) return fallback;

  const parsedValue = Number(storedValue);
  return Number.isFinite(parsedValue) ? parsedValue : fallback;
};

export const readStoredInteger = (storageKey: string, fallback: number): number => {
  const parsedValue = readStoredNumber(storageKey, fallback);
  return Number.isInteger(parsedValue) ? parsedValue : fallback;
};

export const resolveStoredOpenAiModelId = (storedValue: string | null, fallback: string): string => {
  if (!storedValue?.trim()) return fallback;

  return LEGACY_OPENAI_MODEL_ID_REPLACEMENTS[storedValue] || storedValue;
};

export const resolveStoredDiscussionMode = (
  storedValue: string | null,
  fallback: DiscussionMode
): DiscussionMode => {
  return storedValue === DiscussionMode.FixedTurns || storedValue === DiscussionMode.AiDriven
    ? storedValue
    : fallback;
};

export const resolveStoredManualFixedTurns = (
  storedValue: string | null,
  fallback: number,
  minimum: number
): number => {
  if (!storedValue?.trim()) return fallback;
  const parsedValue = Number.parseInt(storedValue, 10);
  if (!Number.isFinite(parsedValue)) return fallback;
  return Math.max(minimum, parsedValue);
};

export const resolveStoredTextSetting = (storedValue: string | null, fallback: string): string => {
  return storedValue === null ? fallback : storedValue;
};

export const readStoredBrowserApiKey = (storageKey: string, usesServerProxy: boolean): string => {
  if (usesServerProxy) return '';
  return localStorage.getItem(storageKey) || '';
};

export const syncBrowserApiKeyStorage = (storageKey: string, value: string, usesServerProxy: boolean): void => {
  if (usesServerProxy) {
    localStorage.removeItem(storageKey);
    return;
  }

  localStorage.setItem(storageKey, value);
};

export const useLocalStorageSync = (storageKey: string, value: string | number | boolean) => {
  useEffect(() => {
    localStorage.setItem(storageKey, String(value));
  }, [storageKey, value]);
};

export const useBrowserApiKeyStorageSync = (
  storageKey: string,
  value: string,
  usesServerProxy: boolean
) => {
  useEffect(() => {
    syncBrowserApiKeyStorage(storageKey, value, usesServerProxy);
  }, [storageKey, usesServerProxy, value]);
};
