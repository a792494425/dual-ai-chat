export const DISCUSSION_MODE_STORAGE_KEY = 'dualAiChatDiscussionMode';
export const MANUAL_FIXED_TURNS_STORAGE_KEY = 'dualAiChatManualFixedTurns';
export const COGNITO_SYSTEM_PROMPT_STORAGE_KEY = 'dualAiChatCognitoSystemPrompt';
export const MUSE_SYSTEM_PROMPT_STORAGE_KEY = 'dualAiChatMuseSystemPrompt';

export const OPENAI_API_BASE_URL_STORAGE_KEY = 'dualAiChatOpenAiApiBaseUrl';
export const OPENAI_API_KEY_STORAGE_KEY = 'dualAiChatOpenAiApiKey';
export const OPENAI_COGNITO_MODEL_ID_STORAGE_KEY = 'dualAiChatOpenAiCognitoModelId';
export const OPENAI_MUSE_MODEL_ID_STORAGE_KEY = 'dualAiChatOpenAiMuseModelId';

export const DEFAULT_OPENAI_API_BASE_URL = 'https://api.openai.com/v1';
export const DEFAULT_OPENAI_COGNITO_MODEL_ID = 'gpt-5.5';
export const DEFAULT_OPENAI_MUSE_MODEL_ID = 'gpt-5.5';

export const LEGACY_OPENAI_MODEL_ID_REPLACEMENTS: Record<string, string> = {
  'o4-mini': DEFAULT_OPENAI_COGNITO_MODEL_ID,
};

export const NOTEPAD_CONTENT_STORAGE_KEY = 'dualAiChatNotepadContent';
export const CHAT_MESSAGES_STORAGE_KEY = 'dualAiChatMessages';
export const FONT_SIZE_STORAGE_KEY = 'dualAiChatFontSizeScale';
export const DEFAULT_FONT_SIZE_SCALE = 0.875;
