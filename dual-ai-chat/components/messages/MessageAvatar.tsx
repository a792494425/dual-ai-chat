import type { FC } from 'react';
import { Cpu, Info, Sparkles } from 'lucide-react';
import { MessageSender } from '../../types';

interface MessageAvatarProps {
  sender: MessageSender;
}

const avatarClass =
  'w-8 h-8 rounded-lg flex items-center justify-center text-[var(--amc-text-tertiary)] ' +
  'bg-[var(--amc-bg-secondary)] border border-[var(--amc-border-primary)] shrink-0 mt-1';

export const MessageAvatar: FC<MessageAvatarProps> = ({ sender }) => {
  switch (sender) {
    case MessageSender.Cognito:
      return <div className={avatarClass}><Cpu size={16} /></div>;
    case MessageSender.Muse:
      return <div className={avatarClass}><Sparkles size={16} /></div>;
    case MessageSender.System:
      return <div className={avatarClass}><Info size={16} /></div>;
    default:
      return null;
  }
};
