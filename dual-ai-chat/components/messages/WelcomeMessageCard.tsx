import type { FC } from 'react';
import { Cpu, Sparkles, Zap } from 'lucide-react';
import { WELCOME_MESSAGE_TITLE, extractWelcomeLineValue } from '../../utils/messageUtils';

interface WelcomeMetricProps {
  icon: typeof Zap;
  label: string;
  value: string;
}

const welcomeMetricClass =
  'flex flex-col gap-1 rounded-xl border border-[var(--amc-border-primary)] ' +
  'bg-[var(--amc-bg-secondary)] p-3 text-left transition-colors ' +
  'hover:border-[var(--amc-border-secondary)]';

const WelcomeMetric: FC<WelcomeMetricProps> = ({ icon: Icon, label, value }) => (
  <div className={welcomeMetricClass}>
    <div className="flex items-center gap-1.5 text-[var(--amc-text-tertiary)]">
      <Icon size={12} />
      <span className="text-[11px] font-medium">{label}</span>
    </div>
    <div className="truncate text-sm font-medium text-[var(--amc-text-primary)]" title={value}>
      {value}
    </div>
  </div>
);

interface WelcomeMessageCardProps {
  messageText: string;
}

export const WelcomeMessageCard: FC<WelcomeMessageCardProps> = ({ messageText }) => {
  const lines = messageText.split('\n');

  if (lines.length >= 4 && lines[0].includes('已就绪')) {
    const modeText = extractWelcomeLineValue(lines[1]);
    const cognitoText = extractWelcomeLineValue(lines[2]);
    const museText = extractWelcomeLineValue(lines[3]);

    return (
      <div className="my-10 flex justify-center animate-in fade-in slide-in-from-bottom-3 duration-500">
        <div className="mx-4 w-full max-w-2xl text-center">
          <h3 className="text-xl font-medium tracking-tight text-[var(--amc-text-primary)]">{WELCOME_MESSAGE_TITLE}</h3>
          <p className="mt-1 text-xs font-medium text-[var(--amc-text-tertiary)]">系统初始化完成</p>

          <div className="mt-6 grid grid-cols-1 gap-2.5 md:grid-cols-3">
            <WelcomeMetric icon={Zap} label="运行模式" value={modeText} />
            <WelcomeMetric icon={Cpu} label="逻辑模型" value={cognitoText} />
            <WelcomeMetric icon={Sparkles} label="创意模型" value={museText} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="my-10 flex justify-center animate-in fade-in slide-in-from-bottom-2 duration-700">
      <div className="max-w-3xl px-6 text-center">
        <div className="whitespace-pre-wrap text-sm font-medium leading-relaxed text-[var(--amc-text-secondary)]">
          {messageText}
        </div>
      </div>
    </div>
  );
};
