import { useState, useRef, useEffect, type ElementType, type FC } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import type { AiModel } from '../types';

interface ModelSelectorProps {
  value: string;
  onChange: (value: string) => void;
  models: AiModel[];
  icon: ElementType;
  disabled: boolean;
  label: string;
}

const selectorStyles = {
  text: 'text-[var(--amc-text-primary)]',
  bg: 'bg-[var(--amc-bg-tertiary)]',
  hoverBorder: 'hover:border-[var(--amc-border-secondary)]',
  iconBg: 'bg-transparent',
  iconColor: 'text-[var(--amc-text-tertiary)]',
  check: 'text-[var(--amc-text-primary)]',
  ring: 'focus:ring-[rgba(64,65,79,0.12)]',
};

const triggerBaseClass =
  'group flex min-h-9 items-center gap-2 rounded-xl border border-transparent bg-transparent ' +
  'px-2.5 py-1.5 transition-all duration-200 outline-none';

const triggerDisabledClass = 'opacity-60 cursor-not-allowed';

const triggerEnabledClass =
  `${selectorStyles.hoverBorder} hover:bg-[var(--amc-bg-tertiary)] ` +
  `active:bg-[var(--amc-bg-tertiary)] ${selectorStyles.ring} focus:ring-2`;

const menuClass =
  'absolute top-full left-0 z-50 mt-2 w-60 origin-top-left animate-in fade-in ' +
  'zoom-in-95 rounded-xl border border-[var(--amc-border-primary)] ' +
  'bg-[var(--amc-bg-primary)] p-1.5 shadow-lg duration-150';

const optionBaseClass =
  'group mb-0.5 flex w-full items-center justify-between rounded-lg px-3 py-2 ' +
  'text-left text-sm transition-colors duration-150 last:mb-0';

const optionInactiveClass =
  'text-[var(--amc-text-secondary)] hover:bg-[var(--amc-bg-secondary)] ' +
  'hover:text-[var(--amc-text-primary)]';

const ModelSelector: FC<ModelSelectorProps> = ({
  value,
  onChange,
  models,
  icon: Icon,
  disabled,
  label
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedModel = models.find(m => m.apiName === value) ?? models[0];
  const selectedModelName = selectedModel?.name ?? value;
  const triggerStateClass = disabled ? triggerDisabledClass : triggerEnabledClass;

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`${triggerBaseClass} ${triggerStateClass}`}
        title={`选择 ${label} 模型`}
        aria-label={`选择 ${label} 模型`}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
         <div className={`rounded-md ${selectorStyles.iconBg} ${selectorStyles.iconColor}`}>
            <Icon size={16} strokeWidth={2} />
         </div>

         <span className={`max-w-[150px] truncate text-sm font-medium ${selectorStyles.text}`}>
            {selectedModelName}
         </span>

         <ChevronDown
            size={14}
            className={`text-[var(--amc-text-tertiary)] transition-transform duration-300 ${isOpen ? 'rotate-180' : 'rotate-0'}`}
         />
      </button>

      {isOpen && (
        <div className={menuClass} role="listbox" aria-label={`${label} 模型`}>
           <div className="mb-1 border-b border-[var(--amc-border-primary)] px-3 py-2 text-[11px] font-medium text-[var(--amc-text-tertiary)]">
              {label} 模型
           </div>
           <div className="max-h-80 overflow-y-auto custom-scrollbar">
              {models.map(model => {
                const isSelected = model.apiName === value;
                const optionStateClass = isSelected
                  ? `${selectorStyles.bg} ${selectorStyles.text} font-medium`
                  : optionInactiveClass;

                return (
                  <button
                    key={model.id}
                    onClick={() => {
                      onChange(model.apiName);
                      setIsOpen(false);
                    }}
                    className={`${optionBaseClass} ${optionStateClass}`}
                    role="option"
                    aria-selected={isSelected}
                  >
                    <span className="truncate mr-2">{model.name}</span>
                    {isSelected && (
                      <Check size={14} className={`${selectorStyles.check} shrink-0`} strokeWidth={2.5} />
                    )}
                  </button>
                );
              })}
           </div>
        </div>
      )}
    </div>
  );
};

export default ModelSelector;
