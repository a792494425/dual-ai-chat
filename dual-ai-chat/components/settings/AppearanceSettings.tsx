import type { FC } from 'react';
import { Type, Monitor } from 'lucide-react';

interface AppearanceSettingsProps {
  isLoading: boolean;
  fontSizeScale: number;
  onFontSizeScaleChange: (scale: number) => void;
}

const FONT_SIZE_OPTIONS = [
  { label: '紧凑', value: 0.875, desc: '小' },
  { label: '标准', value: 1.0, desc: '默认' },
  { label: '大', value: 1.125, desc: '大' },
  { label: '特大', value: 1.25, desc: '极大' },
];

const AppearanceSettings: FC<AppearanceSettingsProps> = ({
  isLoading,
  fontSizeScale,
  onFontSizeScaleChange,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
           <Monitor size={18} className="text-[var(--amc-text-tertiary)]" />
           <h4 className="amc-section-title">显示选项</h4>
      </div>

      <div className="rounded-xl border border-[var(--amc-border-primary)] bg-[var(--amc-bg-primary)] p-6 shadow-sm">
        <label className="mb-4 block text-xs font-medium uppercase tracking-wide text-[var(--amc-text-tertiary)]">
           全局字体缩放
        </label>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {FONT_SIZE_OPTIONS.map((option) => {
            const isActive = fontSizeScale === option.value;
            return (
              <button
                key={option.value}
                onClick={() => !isLoading && onFontSizeScaleChange(option.value)}
                disabled={isLoading}
                className={`flex min-h-24 flex-col items-center justify-center rounded-xl border px-3 py-3 transition-all duration-200
                  ${isActive
                    ? 'border-[var(--amc-border-focus)] bg-[var(--amc-bg-secondary)] text-[var(--amc-text-primary)] ring-1 ring-[var(--amc-border-focus)]'
                    : 'border-[var(--amc-border-primary)] bg-[var(--amc-bg-primary)] text-[var(--amc-text-tertiary)] hover:border-[var(--amc-border-secondary)] hover:bg-[var(--amc-bg-secondary)]'
                  }`}
              >
                <Type size={18} className={`mb-1.5 ${isActive ? 'text-[var(--amc-text-primary)]' : 'text-[var(--amc-text-tertiary)]'}`} />
                <span className="text-sm font-medium">{option.label}</span>
                <span className="text-[10px] opacity-60 hidden sm:block mt-0.5">{option.desc}</span>
              </button>
            );
          })}
        </div>

        <div className="relative">
          <div className="absolute -top-2.5 left-4 bg-[var(--amc-bg-primary)] px-2 text-[10px] font-medium uppercase tracking-wide text-[var(--amc-text-tertiary)]">
            预览
          </div>
          <div className="overflow-hidden rounded-xl border border-[var(--amc-border-primary)] bg-[var(--amc-bg-secondary)] p-6">
             <div style={{ fontSize: `${fontSizeScale}rem` }} className="transition-all duration-300 space-y-3">
                <div className="flex items-start space-x-3">
                   <div className="h-8 w-8 shrink-0 rounded-lg border border-[var(--amc-border-secondary)] bg-[var(--amc-bg-primary)]"></div>
                   <div className="space-y-2">
                      <div className="h-4 w-24 rounded bg-[var(--amc-bg-tertiary)]"></div>
                      <p className="leading-relaxed text-[var(--amc-text-secondary)]">
                        Dual AI Chat 界面可动态缩放。清晰易读对于跟踪 Cognito 和 Muse 之间的复杂讨论至关重要。
                      </p>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppearanceSettings;
