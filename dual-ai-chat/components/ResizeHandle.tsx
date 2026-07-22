import type { FC, KeyboardEvent, MouseEvent } from 'react';

interface ResizeHandleProps {
  onMouseDown: (e: MouseEvent<HTMLDivElement>) => void;
  onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void;
}

const ResizeHandle: FC<ResizeHandleProps> = ({ onMouseDown, onKeyDown }) => {
  return (
    <div
      id="panel-resizer"
      className="w-1 hover:cursor-col-resize select-none shrink-0 z-30 flex items-center justify-center -ml-0.5 group outline-none focus:outline-none"
      onMouseDown={onMouseDown}
      onKeyDown={onKeyDown}
      role="separator"
      tabIndex={0}
      title="拖动调整大小"
    >
       <div className="w-px h-full bg-[var(--amc-border-primary)] group-hover:bg-[var(--amc-border-focus)] transition-colors duration-200"></div>
    </div>
  );
};

export default ResizeHandle;
