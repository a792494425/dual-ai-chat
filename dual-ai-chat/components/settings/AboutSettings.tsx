import type { FC } from 'react';
import { Github, Info, ExternalLink } from 'lucide-react';
import BrandLogo from '../BrandLogo';

const REPO_OWNER = 'yeahhe365';
const REPO_NAME = 'Dual-AI-Chat';
const REPO_URL = `https://github.com/${REPO_OWNER}/${REPO_NAME}`;

const AboutSettings: FC = () => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex items-center gap-2 mb-4">
           <Info size={18} className="text-[var(--amc-text-tertiary)]" />
           <h4 className="amc-section-title">关于</h4>
      </div>

      <div className="relative flex flex-col items-center overflow-hidden rounded-xl border border-[var(--amc-border-primary)] bg-[var(--amc-bg-primary)] p-8 text-center shadow-sm">
         <div className="relative group mb-4">
             <div className="relative flex h-16 w-16 items-center justify-center">
                 <BrandLogo size={64} />
             </div>
         </div>

         <h2 className="relative z-10 mb-2 text-2xl font-medium text-[var(--amc-text-primary)]">Dual AI Chat</h2>
         <p className="relative z-10 mb-6 max-w-md text-[var(--amc-text-tertiary)]">
            一个基于 OpenAI API 的协作式 AI 聊天应用。Cognito (逻辑) 和 Muse (创意) 协同工作，为您提供最佳答案。
         </p>

         <div className="flex items-center justify-center gap-2 mb-8 relative z-10">
            <span className="rounded-full border border-[var(--amc-border-primary)] bg-[var(--amc-bg-secondary)] px-3 py-1 text-xs font-medium text-[var(--amc-text-tertiary)]">
               版本 v{__APP_VERSION__}
            </span>
         </div>

         <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative z-10 flex items-center gap-3 rounded-xl bg-[var(--amc-accent)] px-6 py-3 text-white transition-colors hover:bg-[var(--amc-accent-hover)] active:scale-95"
         >
            <Github size={20} />
            <span className="font-medium">GitHub 仓库</span>
            <ExternalLink size={14} className="ml-1 text-white/70 opacity-0 transition-opacity group-hover:opacity-100" />
         </a>
      </div>

      <div className="mt-4 text-center text-xs text-[var(--amc-text-tertiary)]">
         <p>Copyright © {new Date().getFullYear()} Dual AI Chat.</p>
      </div>
    </div>
  );
};

export default AboutSettings;
