import { useId, type MouseEvent, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

const TOGGLE_TRACK_CLASS_NAME = [
  'h-6 w-11 rounded-full bg-[var(--amc-bg-tertiary)] transition-colors',
  'peer-focus:ring-2 peer-focus:ring-[rgba(64,65,79,0.12)]',
  'peer-checked:bg-[var(--amc-accent)] peer-checked:after:translate-x-full peer-checked:after:border-white',
  'after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full',
  'after:border after:border-[var(--amc-border-secondary)] after:bg-white after:transition-all after:content-[\'\']',
].join(' ');

const Toggle = ({
  checked,
  disabled,
  onChange,
  id,
  ariaLabel,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
  id?: string;
  ariaLabel: string;
}) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <label htmlFor={inputId} className={`flex items-center relative ${disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}>
      <input
        type="checkbox"
        id={inputId}
        className="sr-only peer"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        aria-label={ariaLabel}
      />
      <div className={TOGGLE_TRACK_CLASS_NAME}></div>
    </label>
  );
};

interface ClosestTarget {
  closest: (selector: string) => unknown;
}

type ProviderCardClickEvent = Pick<MouseEvent<HTMLElement>, 'target'>;

const hasClosest = (target: EventTarget | null): target is EventTarget & ClosestTarget => {
  if (!target || typeof target !== 'object' || !('closest' in target)) return false;
  return typeof target.closest === 'function';
};

export const createProviderCardClickHandler = (
  onToggle: () => void,
  disabled = false
) => (event: ProviderCardClickEvent) => {
  if (disabled) return;

  if (hasClosest(event.target)) {
    const clickedToggleControl = event.target.closest('[data-provider-toggle-control]');
    if (clickedToggleControl) return;
  }

  onToggle();
};

interface ProviderCardProps {
  isActive: boolean;
  disabled?: boolean;
  onToggle: () => void;
  icon: LucideIcon;
  title: string;
  description: string;
  children?: ReactNode;
}

const ProviderCard = ({
  isActive,
  disabled,
  onToggle,
  icon: Icon,
  title,
  description,
  children,
}: ProviderCardProps) => {
  return (
    <div className={`rounded-xl border transition-all duration-200 ${
      isActive
        ? 'border-[var(--amc-border-secondary)] bg-[var(--amc-bg-primary)]'
        : 'border-[var(--amc-border-primary)] bg-[var(--amc-bg-primary)] hover:bg-[var(--amc-bg-secondary)]'
    }`}>
      <div
        className={`flex items-center justify-between p-4 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
        onClick={createProviderCardClickHandler(onToggle, disabled)}
      >
        <div className="flex items-start gap-3">
          <div className={`mt-0.5 rounded-lg border p-2 ${
            isActive
              ? 'border-[var(--amc-border-secondary)] bg-[var(--amc-bg-tertiary)] text-[var(--amc-text-primary)]'
              : 'border-transparent bg-[var(--amc-bg-secondary)] text-[var(--amc-text-tertiary)]'
          }`}>
            <Icon size={20} />
          </div>
          <div>
            <h4 className="text-sm font-medium text-[var(--amc-text-primary)]">{title}</h4>
            <p className="mt-0.5 max-w-sm text-xs leading-relaxed text-[var(--amc-text-tertiary)]">{description}</p>
          </div>
        </div>
        <div className="flex-shrink-0 ml-4" data-provider-toggle-control>
          <Toggle checked={isActive} disabled={disabled} onChange={onToggle} ariaLabel={`启用${title}`} />
        </div>
      </div>

      {isActive && children && (
        <div className="px-4 pb-4 pt-0 animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="space-y-4 rounded-lg border border-[var(--amc-border-primary)] bg-[var(--amc-bg-secondary)] p-4">
            {children}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProviderCard;
