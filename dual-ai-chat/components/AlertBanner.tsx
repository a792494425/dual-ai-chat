import type { FC } from 'react';
import { AlertTriangle } from 'lucide-react';

interface AlertBannerProps {
  message: string | null;
  isVisible: boolean;
}

const alertBannerClass =
  'fixed bottom-20 left-1/2 z-50 flex max-w-lg -translate-x-1/2 items-center rounded-xl ' +
  'border border-red-100 bg-red-50 px-3 py-2 text-center text-sm font-medium ' +
  'text-[var(--amc-danger)] shadow-[0_4px_18px_rgba(0,0,0,0.05)]';

const AlertBanner: FC<AlertBannerProps> = ({ message, isVisible }) => {
  if (!message || !isVisible) return null;

  return (
    <div className={alertBannerClass}>
      <AlertTriangle size={18} className="mr-2 shrink-0" />
      <span>{message}</span>
    </div>
  );
};

export default AlertBanner;
