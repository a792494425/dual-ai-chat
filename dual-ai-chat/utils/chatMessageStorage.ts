import type { ChatMessage } from '../types';

export const MAX_PERSISTED_IMAGE_DATA_URL_LENGTH = 512 * 1024;

export type StoredChatMessage = Omit<ChatMessage, 'timestamp' | 'image'> & {
  timestamp: string;
  image?: StoredChatImage;
};

type StoredChatImage = Omit<NonNullable<ChatMessage['image']>, 'previewUrl'> & {
  previewUrl?: string;
  dataUrl?: string;
};

interface StoredChatMessageOptions {
  includeImageData?: boolean;
}

const restoreStoredImage = (image: StoredChatMessage['image']): ChatMessage['image'] => {
  if (!image) return undefined;
  if (image.dataUrl) {
    return {
      ...image,
      previewUrl: image.dataUrl,
    };
  }

  if (image.previewUrl) {
    return {
      ...image,
      previewUrl: image.previewUrl,
    };
  }

  return undefined;
};

export const restoreStoredMessage = (message: StoredChatMessage): ChatMessage => {
  return {
    ...message,
    timestamp: new Date(message.timestamp),
    image: restoreStoredImage(message.image),
  };
};

const isPersistablePreviewUrl = (previewUrl: string): boolean => {
  return !previewUrl.startsWith('blob:') && previewUrl.length <= MAX_PERSISTED_IMAGE_DATA_URL_LENGTH;
};

const toStoredChatImage = (
  image: ChatMessage['image'],
  options: StoredChatMessageOptions = {}
): StoredChatMessage['image'] => {
  if (!image) return undefined;
  const { dataUrl, name, type } = image;
  const includeImageData = options.includeImageData !== false;

  if (includeImageData && dataUrl && dataUrl.length <= MAX_PERSISTED_IMAGE_DATA_URL_LENGTH) {
    return { dataUrl, name, type };
  }

  if (includeImageData && isPersistablePreviewUrl(image.previewUrl)) {
    return { previewUrl: image.previewUrl, name, type };
  }

  return undefined;
};

export const toStoredChatMessage = (
  message: ChatMessage,
  options: StoredChatMessageOptions = {}
): StoredChatMessage => {
  return {
    ...message,
    timestamp: message.timestamp.toISOString(),
    image: toStoredChatImage(message.image, options),
  };
};
