export enum MessageSender {
  User = '用户',
  Cognito = 'Cognito',
  Muse = 'Muse',
  System = '系统',
}

export enum MessagePurpose {
  UserInput = 'user-input',
  SystemNotification = 'system-notification',
  CognitoToMuse = 'cognito-to-muse',
  MuseToCognito = 'muse-to-cognito',
  FinalResponse = 'final-response',
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: MessageSender;
  purpose: MessagePurpose;
  timestamp: Date;
  durationMs?: number;
  thoughts?: string;
  image?: {
    previewUrl: string;
    dataUrl?: string;
    name: string;
    type: string;
  };
}

export interface AiResponsePayload {
  text: string;
  thoughts?: string;
  durationMs: number;
  error?: string;
}

export type NotepadUpdatePayload = {
  modifications?: unknown[];
  error?: string;
} | null;

export interface ParsedAIResponse {
  spokenText: string;
  notepadUpdate: NotepadUpdatePayload;
  discussionShouldEnd?: boolean;
}

export interface AiImagePart {
  inlineData: {
    mimeType: string;
    data: string;
  };
}

export interface OpenAiImagePart {
  mimeType: string;
  data: string;
}

export type HandledError = Error & { isHandled?: boolean };

export interface FailedStepPayload {
  stepIdentifier: string;
  prompt: string;
  modelName: string;
  systemInstruction?: string;
  imageApiPart?: AiImagePart;
  sender: MessageSender;
  purpose: MessagePurpose;
  originalSystemErrorMsgId: string;
  userInputForFlow: string;
  imageApiPartForFlow?: AiImagePart;
  discussionLogBeforeFailure: string[];
  currentTurnIndexForResume?: number;
  previousAISignaledStopForResume?: boolean;
}

export enum DiscussionMode {
  FixedTurns = 'fixed',
  AiDriven = 'ai-driven',
}

export interface AiModel {
  id: string;
  name: string;
  apiName: string;
  supportsSystemInstruction?: boolean;
}

export interface ApiKeyStatus {
  isMissing?: boolean;
  isInvalid?: boolean;
  message?: string;
}

export type AddMessage = (
  text: string,
  sender: MessageSender,
  purpose: MessagePurpose,
  durationMs?: number,
  image?: ChatMessage['image'],
  thoughts?: string
) => string;

export interface ChatLogicCommonDependencies {
  addMessage: AddMessage;
  processNotepadUpdateFromAI: (
    parsedResponse: ParsedAIResponse,
    sender: MessageSender,
    addSystemMessage: AddMessage
  ) => string | null;
  setGlobalApiKeyStatus: (status: { isMissing?: boolean, isInvalid?: boolean, message?: string }) => void;

  cognitoModelDetails: AiModel;
  museModelDetails: AiModel;

  openAiApiKey: string;
  openAiApiBaseUrl: string;

  discussionMode: DiscussionMode;
  manualFixedTurns: number;

  cognitoSystemPrompt: string;
  museSystemPrompt: string;
  getCurrentNotepadContent: () => string;
  startProcessingTimer: () => void;
  stopProcessingTimer: () => void;
}
