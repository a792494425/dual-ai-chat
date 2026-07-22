import { useId, type ChangeEvent, type InputHTMLAttributes, type ReactNode } from 'react';
import { Info, ShieldCheck, type LucideIcon } from 'lucide-react';

const INPUT_ICON_CLASS_NAME = [
  'absolute left-3 top-1/2 -translate-y-1/2 text-[var(--amc-text-tertiary)]',
  'transition-colors group-focus-within:text-[var(--amc-text-primary)]',
].join(' ');

const INPUT_CLASS_NAME = [
  'w-full rounded-lg border border-[var(--amc-border-primary)] bg-[var(--amc-bg-primary)]',
  'py-2.5 pl-10 pr-4 text-sm text-[var(--amc-text-primary)] transition-all',
  'placeholder:text-[var(--amc-text-tertiary)] focus:border-[var(--amc-border-focus)]',
  'focus:ring-2 focus:ring-[rgba(64,65,79,0.1)] disabled:opacity-60',
].join(' ');

const CREDENTIAL_NOTICE_CLASS_NAME = [
  'flex items-center gap-2 rounded-md border border-[var(--amc-border-primary)]',
  'bg-[var(--amc-bg-primary)] p-2 text-sm text-[var(--amc-text-secondary)]',
].join(' ');

interface SettingsInputGroupProps {
  label: string;
  icon: LucideIcon;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  disabled: boolean;
  type?: InputHTMLAttributes<HTMLInputElement>['type'];
  helper?: string;
}

export const SettingsInputGroup = ({
  label,
  icon: Icon,
  value,
  onChange,
  placeholder,
  disabled,
  type = 'text',
  helper,
}: SettingsInputGroupProps) => {
  const inputId = useId();

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block text-xs font-medium uppercase tracking-wide text-[var(--amc-text-tertiary)]">{label}</label>
      <div className="relative group">
        <div className={INPUT_ICON_CLASS_NAME}>
          <Icon size={16} />
        </div>
        <input
          id={inputId}
          type={type}
          value={value}
          onChange={onChange}
          className={INPUT_CLASS_NAME}
          placeholder={placeholder}
          disabled={disabled}
        />
      </div>
      {helper && (
        <p className="flex items-center gap-1 text-[10px] text-[var(--amc-text-tertiary)]">
          <Info size={10} /> {helper}
        </p>
      )}
    </div>
  );
};

export const CredentialNotice = ({ children }: { children: ReactNode }) => (
  <div className={CREDENTIAL_NOTICE_CLASS_NAME}>
    <ShieldCheck size={16} className="shrink-0" />
    <span className="font-medium">{children}</span>
  </div>
);
