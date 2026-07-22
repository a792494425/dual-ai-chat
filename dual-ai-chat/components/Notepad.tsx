import { useState, useMemo, useEffect, type FC, type KeyboardEvent } from 'react';
import { FileText, Eye, Code, Copy, Check, Maximize, Minimize, Undo2, Redo2, GitCompare } from 'lucide-react';
import { renderMarkdown } from '../utils/markdownUtils';
import { logError } from '../utils/logger';
import * as Diff from 'diff';

interface NotepadProps {
  content: string;
  previousContent: string;
  isLoading: boolean;
  isNotepadFullscreen: boolean;
  onToggleFullscreen: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onContentChange: (newContent: string) => void;
}

type ViewMode = 'edit' | 'preview' | 'diff';

const toolbarBtnClass = 'amc-icon-button disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent';
const activeBtnClass = 'amc-icon-button bg-[var(--amc-bg-tertiary)] text-[var(--amc-text-primary)]';

const notepadHeaderClass =
  'h-12 px-2 sm:px-3 border-b border-[var(--amc-border-primary)] flex items-center ' +
  'justify-between shrink-0 bg-[var(--amc-bg-primary)] z-20';

const diffLineClass = 'flex border-l-2 px-2 font-mono leading-relaxed whitespace-pre-wrap';

const editorTextareaClass =
  'w-full h-full p-5 text-[var(--amc-text-secondary)] font-mono text-base leading-7 ' +
  'bg-[var(--amc-bg-primary)] resize-none outline-none transition-colors disabled:opacity-50 ' +
  'disabled:cursor-not-allowed custom-scrollbar';

const Notepad: FC<NotepadProps> = ({
  content,
  previousContent,
  isLoading,
  isNotepadFullscreen,
  onToggleFullscreen,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onContentChange
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('preview');
  const [isCopied, setIsCopied] = useState(false);
  const [localContent, setLocalContent] = useState(content);

  useEffect(() => {
    setLocalContent(content);
  }, [content]);

  const processedHtml = useMemo(() => {
    return viewMode === 'preview' ? renderMarkdown(content) : '';
  }, [content, viewMode]);

  const diffElements = useMemo(() => {
    if (viewMode !== 'diff') return null;

    const diff = Diff.diffLines(previousContent || '', content || '');
    return diff.map((part, index) => {
      const colorClass = part.added
        ? 'bg-[rgba(16,163,127,0.08)] text-[var(--amc-text-primary)]'
        : part.removed
          ? 'bg-[rgba(223,52,52,0.08)] text-[var(--amc-text-primary)] opacity-70'
          : 'text-[var(--amc-text-secondary)]';
      const borderClass = part.added
        ? 'border-[var(--amc-success)]'
        : part.removed
          ? 'border-[var(--amc-danger)]'
          : 'border-transparent';
      const sign = part.added ? '+' : part.removed ? '-' : ' ';
      return (
        <div key={index} className={`${colorClass} ${borderClass} ${diffLineClass}`}>
           <span className="w-4 shrink-0 select-none opacity-70">{sign}</span>
           <span>{part.value}</span>
        </div>
      );
    });
  }, [content, previousContent, viewMode]);

  const handleCopyNotepad = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      logError('Failed to copy: ', err);
    }
  };

  const handleBlur = () => {
    if (localContent !== content) {
      onContentChange(localContent);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.target as HTMLTextAreaElement;
      const start = target.selectionStart;
      const end = target.selectionEnd;

      const newValue = localContent.substring(0, start) + '  ' + localContent.substring(end);
      setLocalContent(newValue);

      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      }, 0);
    }
  };

  return (
    <div className="h-full flex flex-col bg-[var(--amc-bg-primary)]">
      <header className={notepadHeaderClass}>
        <div className="flex items-center space-x-2 min-w-0">
           <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-transparent bg-transparent text-[var(--amc-text-tertiary)]">
              <FileText size={18} />
           </div>
           <h2 className="text-base font-medium text-[var(--amc-text-primary)] truncate">记事本</h2>
        </div>

        <div className="flex items-center space-x-1 overflow-x-auto no-scrollbar">
          <button onClick={onUndo} disabled={!canUndo || isLoading} className={toolbarBtnClass} title="撤销">
            <Undo2 size={18} />
          </button>
          <button onClick={onRedo} disabled={!canRedo || isLoading} className={toolbarBtnClass} title="重做">
            <Redo2 size={18} />
          </button>
          <div className="w-px h-5 bg-[var(--amc-border-primary)] mx-1"></div>

          <button onClick={() => setViewMode('edit')} className={viewMode === 'edit' ? activeBtnClass : toolbarBtnClass} title="编辑源码">
             <Code size={18} />
          </button>
          <button onClick={() => setViewMode('preview')} className={viewMode === 'preview' ? activeBtnClass : toolbarBtnClass} title="预览 Markdown">
             <Eye size={18} />
          </button>
          <button onClick={() => setViewMode('diff')} className={viewMode === 'diff' ? activeBtnClass : toolbarBtnClass} title="查看变更对比">
             <GitCompare size={18} />
          </button>

          <div className="w-px h-5 bg-[var(--amc-border-primary)] mx-1"></div>

          <button onClick={handleCopyNotepad} className={toolbarBtnClass} title="复制内容">
            {isCopied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
          </button>
          <button onClick={onToggleFullscreen} className={toolbarBtnClass} title={isNotepadFullscreen ? "退出全屏" : "全屏"}>
             {isNotepadFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>
        </div>
      </header>

      <div className="flex-grow overflow-hidden relative bg-[var(--amc-bg-primary)]">
        {viewMode === 'preview' && (
          <div className="w-full h-full overflow-y-auto custom-scrollbar px-5 py-3">
            <div className="max-w-3xl mx-auto min-h-full">
              <div
                className="markdown-preview"
                dangerouslySetInnerHTML={{ __html: processedHtml }}
              />
            </div>
          </div>
        )}

        {viewMode === 'edit' && (
          <textarea
            value={localContent}
            onChange={(e) => setLocalContent(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            placeholder="记事本内容..."
            className={editorTextareaClass}
            spellCheck={false}
          />
        )}

        {viewMode === 'diff' && (
          <div className="w-full h-full overflow-y-auto custom-scrollbar bg-[var(--amc-bg-primary)] px-5 py-4">
             <div className="max-w-3xl mx-auto min-h-full">
                <h3 className="text-xs font-medium text-[var(--amc-text-tertiary)] mb-4 pb-2 border-b border-[var(--amc-border-primary)]">
                  上次变更对比
                </h3>
                {content === previousContent ? (
                  <div className="text-center py-10 text-[var(--amc-text-tertiary)]">
                     没有检测到变更
                  </div>
                ) : (
                  <div className="text-sm font-mono overflow-x-auto">
                    {diffElements}
                  </div>
                )}
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notepad;
