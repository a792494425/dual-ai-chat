import type { FC } from 'react';
import SettingsDialogView from './SettingsDialogView';
import type { useSettings } from '../hooks/useSettings';
import {
  COGNITO_SYSTEM_PROMPT_HEADER,
  DEFAULT_MANUAL_FIXED_TURNS,
  MIN_MANUAL_FIXED_TURNS,
  MUSE_SYSTEM_PROMPT_HEADER,
} from '../constants';

type SettingsType = ReturnType<typeof useSettings>;

interface SettingsDialogContainerProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  settings: SettingsType;
}

const SettingsDialogContainer: FC<SettingsDialogContainerProps> = ({
  isOpen,
  onClose,
  isLoading,
  settings,
}) => {
  const supportsSystemInstruction = Boolean(
    settings.actualCognitoModelDetails.supportsSystemInstruction ||
    settings.actualMuseModelDetails.supportsSystemInstruction
  );

  return (
    <SettingsDialogView
      isOpen={isOpen}
      onClose={onClose}
      isLoading={isLoading}
      modelSettings={{
        discussionMode: settings.discussionMode,
        onDiscussionModeChange: settings.setDiscussionMode,
        manualFixedTurns: settings.manualFixedTurns,
        onManualFixedTurnsChange: (e) => {
          let value = Number.parseInt(e.target.value, 10);
          if (!Number.isFinite(value)) value = DEFAULT_MANUAL_FIXED_TURNS;
          value = Math.max(MIN_MANUAL_FIXED_TURNS, value);
          settings.setManualFixedTurns(value);
        },
        minManualFixedTurns: MIN_MANUAL_FIXED_TURNS,
      }}
      personaSettings={{
        cognitoSystemPrompt: settings.cognitoSystemPrompt,
        onCognitoPromptChange: (e) => settings.setCognitoSystemPrompt(e.target.value),
        onResetCognitoPrompt: () => settings.setCognitoSystemPrompt(COGNITO_SYSTEM_PROMPT_HEADER),
        museSystemPrompt: settings.museSystemPrompt,
        onMusePromptChange: (e) => settings.setMuseSystemPrompt(e.target.value),
        onResetMusePrompt: () => settings.setMuseSystemPrompt(MUSE_SYSTEM_PROMPT_HEADER),
        supportsSystemInstruction,
      }}
      appearanceSettings={{
        fontSizeScale: settings.fontSizeScale,
        onFontSizeScaleChange: settings.setFontSizeScale,
      }}
      apiSettings={{
        openAiApiBaseUrl: settings.openAiApiBaseUrl,
        onOpenAiApiBaseUrlChange: (e) => settings.setOpenAiApiBaseUrl(e.target.value),
        openAiApiKey: settings.openAiApiKey,
        onOpenAiApiKeyChange: (e) => settings.setOpenAiApiKey(e.target.value),
        openAiCognitoModelId: settings.openAiCognitoModelId,
        onOpenAiCognitoModelIdChange: (e) => settings.setOpenAiCognitoModelId(e.target.value),
        openAiMuseModelId: settings.openAiMuseModelId,
        onOpenAiMuseModelIdChange: (e) => settings.setOpenAiMuseModelId(e.target.value),
      }}
    />
  );
};

export default SettingsDialogContainer;
