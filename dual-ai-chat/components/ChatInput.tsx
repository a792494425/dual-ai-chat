import {
  useState,
  useRef,
  useCallback,
  useEffect,
  type ClipboardEvent,
  type DragEvent,
  type FC,
  type KeyboardEvent,
} from 'react';
import { AlertTriangle, ArrowUp, Plus, Square, X, Image as ImageIcon } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (message: string, imageFile?: File | null) => void;
  isLoading: boolean;
  isApiKeyMissing: boolean;
  onStopGenerating: () => void;
}

const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_IMAGE_FILE_SIZE_BYTES = 8 * 1024 * 1024;
const MAX_IMAGE_FILE_SIZE_MB = MAX_IMAGE_FILE_SIZE_BYTES / (1024 * 1024);

const inputShellClass =
  'relative flex flex-col gap-1.5 rounded-[1.625rem] border bg-[var(--amc-bg-input)] ' +
  'px-3 py-2 shadow-[0_4px_18px_rgba(0,0,0,0.05)] transition-all duration-200';

const inputShellDraggingClass =
  'border-[var(--amc-border-focus)] bg-[var(--amc-bg-secondary)] ' +
  'ring-2 ring-[rgb(64_65_79/0.14)]';

const inputShellIdleClass =
  'border-[var(--amc-border-secondary)] focus-within:border-[var(--amc-border-focus)] ' +
  'focus-within:ring-2 focus-within:ring-[rgb(64_65_79/0.12)]';

const removeImageButtonClass =
  'absolute top-0.5 right-0.5 rounded-full bg-black/60 p-0.5 text-white opacity-0 ' +
  'backdrop-blur-sm transition-colors hover:bg-black/80 group-hover:opacity-100';

const textareaClass =
  'max-h-[200px] min-h-6 w-full resize-none border-0 bg-transparent px-2 py-0.5 ' +
  'text-base leading-relaxed text-[var(--amc-text-primary)] outline-none ' +
  'placeholder:text-[var(--amc-text-tertiary)] focus:ring-0 custom-scrollbar';

const attachButtonClass =
  'flex h-8 w-8 items-center justify-center rounded-full text-[var(--amc-text-tertiary)] ' +
  'transition-colors hover:bg-[var(--amc-bg-tertiary)] hover:text-[var(--amc-text-primary)] ' +
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amc-border-focus)] ' +
  'disabled:cursor-not-allowed disabled:opacity-40';

const sendButtonBaseClass =
  'flex h-8 w-8 items-center justify-center rounded-full transition-all duration-200 ' +
  'focus:outline-none focus:ring-2 focus:ring-offset-1';

const sendButtonLoadingClass = 'bg-[var(--amc-danger)] text-white hover:bg-red-700 focus:ring-red-200';

const sendButtonReadyClass =
  'bg-[var(--amc-accent)] text-white hover:bg-[var(--amc-accent-hover)] ' +
  'disabled:bg-[var(--amc-bg-tertiary)] disabled:text-[var(--amc-text-muted)] ' +
  'focus:ring-[rgb(64_65_79/0.25)]';

const apiKeyHintClass =
  'inline-block rounded-full border border-[var(--amc-border-primary)] ' +
  'bg-[var(--amc-bg-primary)] px-2 py-0.5 text-[10px] text-[var(--amc-text-tertiary)]';

const ChatInput: FC<ChatInputProps> = ({ onSendMessage, isLoading, isApiKeyMissing, onStopGenerating }) => {
  const [inputValue, setInputValue] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!selectedImage) {
      setImagePreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedImage);
    setImagePreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedImage]);

  const adjustTextareaHeight = useCallback(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const newHeight = Math.min(textareaRef.current.scrollHeight, 200);
      textareaRef.current.style.height = `${newHeight}px`;
    }
  }, []);

  useEffect(() => {
    adjustTextareaHeight();
  }, [inputValue, adjustTextareaHeight]);

  const handleImageFile = useCallback((file: File | null) => {
    if (file && !ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setSelectedImage(null);
      setFileError('仅支持 JPG、PNG、GIF 或 WEBP 图片。');
    } else if (file && file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
      setSelectedImage(null);
      setFileError(`图片不能超过 ${MAX_IMAGE_FILE_SIZE_MB}MB。`);
    } else if (file) {
      setSelectedImage(file);
      setFileError(null);
    } else {
      setSelectedImage(null);
      setFileError(null);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreviewUrl(null);
    setFileError(null);
  };

  const triggerSendMessage = () => {
    if ((inputValue.trim() || selectedImage) && !isLoading && !isApiKeyMissing) {
      onSendMessage(inputValue.trim(), selectedImage);
      setInputValue('');
      removeImage();
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading) triggerSendMessage();
    }
  };

  const handlePaste = useCallback((e: ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (items) {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (ACCEPTED_IMAGE_TYPES.includes(item.type)) {
          const file = item.getAsFile();
          if (file) {
            handleImageFile(file);
            e.preventDefault();
            break;
          }
        }
      }
    }
  }, [handleImageFile]);

  const handleDrop = useCallback((e: DragEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleImageFile(e.dataTransfer.files[0] ?? null);
      e.dataTransfer.clearData();
    }
  }, [handleImageFile]);

  return (
    <div className={`mx-auto w-full transition-transform duration-200 ${isDraggingOver ? 'scale-[1.005]' : ''}`}>
      <div
        className={`${inputShellClass} ${isDraggingOver ? inputShellDraggingClass : inputShellIdleClass}`}
      >

        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => handleImageFile(e.target.files?.[0] ?? null)}
          accept={ACCEPTED_IMAGE_TYPES.join(',')}
          className="hidden"
          aria-label="选择图片"
        />

        {imagePreviewUrl && selectedImage && (
          <div className="flex gap-2 overflow-x-auto pb-2 px-1 mb-1 custom-scrollbar">
            <div className="relative inline-block w-fit group animate-in fade-in zoom-in-95 duration-200">
              <div className="relative h-16 w-16 overflow-hidden rounded-xl border border-[var(--amc-border-primary)] bg-[var(--amc-bg-secondary)]">
                <img src={imagePreviewUrl} alt="预览" className="w-full h-full object-cover" />
                <button
                  onClick={removeImage}
                  className={removeImageButtonClass}
                  aria-label="移除图片"
                >
                  <X size={12} strokeWidth={2.5} />
                </button>
              </div>
              <div className="absolute -bottom-1 -right-1 rounded-full border border-[var(--amc-border-primary)] bg-[var(--amc-bg-primary)] p-0.5">
                <ImageIcon size={10} className="text-[var(--amc-text-tertiary)]" />
              </div>
            </div>
          </div>
        )}

        {fileError && (
          <div role="alert" className="flex items-center gap-1.5 px-2 pb-1 text-xs leading-5 text-[var(--amc-danger)]">
            <AlertTriangle size={14} strokeWidth={2} className="shrink-0" />
            <span>{fileError}</span>
          </div>
        )}

        <textarea
          ref={textareaRef}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setIsDraggingOver(true); }}
          onDragLeave={(e) => { e.preventDefault(); setIsDraggingOver(false); }}
          placeholder={isApiKeyMissing ? "缺少 API 密钥" : "询问任何内容..."}
          rows={1}
          className={textareaClass}
          disabled={isLoading || isApiKeyMissing}
          aria-label="消息内容"
        />

        <div className="flex items-center justify-between pt-0.5">
          <div className="flex gap-1">
            <button
              onClick={() => fileInputRef.current?.click()}
              className={attachButtonClass}
              title="附加图片"
              aria-label="附加图片"
              disabled={isLoading || isApiKeyMissing}
            >
              <Plus size={18} strokeWidth={2} />
            </button>
          </div>

          <div>
            <button
              onClick={isLoading ? onStopGenerating : triggerSendMessage}
              disabled={!isLoading && (isApiKeyMissing || (!inputValue.trim() && !selectedImage))}
              className={`${sendButtonBaseClass} ${isLoading ? sendButtonLoadingClass : sendButtonReadyClass}`}
              title={isLoading ? "停止生成" : "发送消息"}
              aria-label={isLoading ? "停止生成" : "发送消息"}
            >
              {isLoading
                ? <Square size={11} fill="currentColor" strokeWidth={0} />
                : <ArrowUp size={17} strokeWidth={2.5} />}
            </button>
          </div>
        </div>
      </div>

      {isApiKeyMissing && (
        <div className="text-center mt-2 animate-in fade-in slide-in-from-bottom-2">
          <p className={apiKeyHintClass}>
            请在设置中配置 API 密钥以开始。
          </p>
        </div>
      )}
    </div>
  );
};

export default ChatInput;
