import type { ChangeEvent, FC } from 'react';
import { Info, RotateCcw, Cpu, Sparkles, UserCircle, type LucideIcon } from 'lucide-react';

interface PersonaSettingsProps {
  isLoading: boolean;
  supportsSystemInstruction: boolean;
  cognitoSystemPrompt: string;
  onCognitoPromptChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  onResetCognitoPrompt: () => void;
  museSystemPrompt: string;
  onMusePromptChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  onResetMusePrompt: () => void;
}

const PersonaCard = ({
  title,
  subtitle,
  icon: Icon,
  value,
  onChange,
  onReset,
  disabled,
}: {
  title: string,
  subtitle: string,
  icon: LucideIcon,
  value: string,
  onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void,
  onReset: () => void,
  disabled: boolean,
}) => (
  <div className="group flex h-full flex-col overflow-hidden rounded-xl border border-[var(--amc-border-primary)] bg-[var(--amc-bg-primary)] shadow-sm transition-colors duration-200 hover:border-[var(--amc-border-secondary)]">
    <div className="flex items-center justify-between border-b border-[var(--amc-border-primary)] bg-[var(--amc-bg-secondary)] px-5 py-4">
       <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--amc-border-primary)] bg-[var(--amc-bg-primary)] text-[var(--amc-text-tertiary)]">
             <Icon size={20} strokeWidth={2.5} />
          </div>
          <div>
             <h4 className="text-base font-medium text-[var(--amc-text-primary)]">{title}</h4>
             <p className="text-xs font-medium text-[var(--amc-text-tertiary)]">{subtitle}</p>
          </div>
       </div>
       <button
        onClick={onReset}
        disabled={disabled}
        className="amc-icon-button opacity-0 group-hover:opacity-100 focus:opacity-100 disabled:pointer-events-none disabled:opacity-0"
        title="重置为默认"
        aria-label={`重置 ${title} 系统指令`}
      >
        <RotateCcw size={14} />
      </button>
    </div>

    <div className="flex-1 bg-[var(--amc-bg-primary)] p-1">
      <textarea
        value={value}
        onChange={onChange}
        className="h-full min-h-[180px] w-full resize-none border-none bg-transparent p-5 font-mono text-sm leading-relaxed text-[var(--amc-text-secondary)] outline-none focus:ring-0 disabled:opacity-60"
        disabled={disabled}
        placeholder={`定义系统指令...`}
        spellCheck={false}
        aria-label={`${title} 系统指令`}
      />
    </div>

    <div className="flex items-center justify-between border-t border-[var(--amc-border-primary)] bg-[var(--amc-bg-secondary)] px-5 py-2">
       <div className="flex gap-1">
          <div className="h-2 w-2 rounded-full bg-[var(--amc-border-secondary)]"></div>
          <div className="h-2 w-2 rounded-full bg-[var(--amc-border-secondary)]"></div>
          <div className="h-2 w-2 rounded-full bg-[var(--amc-border-secondary)]"></div>
       </div>
       <span className="text-[10px] font-medium uppercase tracking-wide text-[var(--amc-text-tertiary)]">
         {value.length} 字符
       </span>
    </div>
  </div>
);

const PersonaSettings: FC<PersonaSettingsProps> = ({
  isLoading,
  supportsSystemInstruction,
  cognitoSystemPrompt,
  onCognitoPromptChange,
  onResetCognitoPrompt,
  museSystemPrompt,
  onMusePromptChange,
  onResetMusePrompt,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
           <UserCircle size={18} className="text-[var(--amc-text-tertiary)]" />
           <h4 className="amc-section-title">AI 角色定义</h4>
      </div>

      {!supportsSystemInstruction && (
        <div className="mb-6 flex items-start rounded-xl border border-[var(--amc-border-primary)] bg-[var(--amc-bg-secondary)] p-4 text-sm text-[var(--amc-text-secondary)]">
          <Info size={18} className="mr-2 mt-0.5 shrink-0 text-[var(--amc-text-tertiary)]" />
          <span>当前选择的模型不支持系统指令。这些设置将被忽略。</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PersonaCard
          title="Cognito"
          subtitle="逻辑与分析引擎"
          icon={Cpu}
          value={cognitoSystemPrompt}
          onChange={onCognitoPromptChange}
          onReset={onResetCognitoPrompt}
          disabled={isLoading || !supportsSystemInstruction}
        />

        <PersonaCard
          title="Muse"
          subtitle="创意与质疑引擎"
          icon={Sparkles}
          value={museSystemPrompt}
          onChange={onMusePromptChange}
          onReset={onResetMusePrompt}
          disabled={isLoading || !supportsSystemInstruction}
        />
      </div>

      <p className="pt-2 text-center text-xs text-[var(--amc-text-tertiary)]">
         修改系统指令可能会显著改变 AI 的个性和回答风格。
      </p>
    </div>
  );
};

export default PersonaSettings;
