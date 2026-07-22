import type { ChangeEvent } from 'react';
import { DiscussionMode } from '../../types';

export interface ModelSettingsGroup {
  discussionMode: DiscussionMode;
  onDiscussionModeChange: (mode: DiscussionMode) => void;
  manualFixedTurns: number;
  onManualFixedTurnsChange: (e: ChangeEvent<HTMLInputElement>) => void;
  minManualFixedTurns: number;
}

export interface PersonaSettingsGroup {
  cognitoSystemPrompt: string;
  onCognitoPromptChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  onResetCognitoPrompt: () => void;
  museSystemPrompt: string;
  onMusePromptChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  onResetMusePrompt: () => void;
  supportsSystemInstruction: boolean;
}

export interface AppearanceSettingsGroup {
  fontSizeScale: number;
  onFontSizeScaleChange: (scale: number) => void;
}

export interface ApiSettingsGroup {
  openAiApiBaseUrl: string;
  onOpenAiApiBaseUrlChange: (e: ChangeEvent<HTMLInputElement>) => void;
  openAiApiKey: string;
  onOpenAiApiKeyChange: (e: ChangeEvent<HTMLInputElement>) => void;
  openAiCognitoModelId: string;
  onOpenAiCognitoModelIdChange: (e: ChangeEvent<HTMLInputElement>) => void;
  openAiMuseModelId: string;
  onOpenAiMuseModelIdChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

export interface SettingsDialogViewProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  modelSettings: ModelSettingsGroup;
  personaSettings: PersonaSettingsGroup;
  appearanceSettings: AppearanceSettingsGroup;
  apiSettings: ApiSettingsGroup;
}
