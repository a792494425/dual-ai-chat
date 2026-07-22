import type { AiModel } from '../types';
import {
  DEFAULT_OPENAI_COGNITO_MODEL_ID,
  DEFAULT_OPENAI_MUSE_MODEL_ID,
} from './storage';

export const DEFAULT_COGNITO_MODEL_API_NAME = DEFAULT_OPENAI_COGNITO_MODEL_ID;
export const DEFAULT_MUSE_MODEL_API_NAME = DEFAULT_OPENAI_MUSE_MODEL_ID;

export const MODELS: AiModel[] = [
  {
    id: 'openai-cognito-default',
    name: `OpenAI Cognito: ${DEFAULT_OPENAI_COGNITO_MODEL_ID}`,
    apiName: DEFAULT_OPENAI_COGNITO_MODEL_ID,
    supportsSystemInstruction: true,
  },
  {
    id: 'openai-muse-default',
    name: `OpenAI Muse: ${DEFAULT_OPENAI_MUSE_MODEL_ID}`,
    apiName: DEFAULT_OPENAI_MUSE_MODEL_ID,
    supportsSystemInstruction: true,
  },
];
