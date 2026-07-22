import { useId, type FC } from 'react';

interface BrandLogoProps {
  className?: string;
  size?: number;
  title?: string;
}

const BrandLogo: FC<BrandLogoProps> = ({ className, size = 36, title = 'Dual AI Chat' }) => {
  const id = useId().replace(/:/g, '');
  const bgGradientId = `dual-ai-bg-${id}`;
  const cognitoGradientId = `dual-ai-cognito-${id}`;
  const museGradientId = `dual-ai-muse-${id}`;
  const bridgeGradientId = `dual-ai-bridge-${id}`;
  const shadowFilterId = `dual-ai-shadow-${id}`;

  return (
    <svg
      aria-label={title}
      className={className}
      fill="none"
      height={size}
      role="img"
      viewBox="0 0 64 64"
      width={size}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={bgGradientId} x1="10" x2="54" y1="8" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#EEF2F7" />
        </linearGradient>
        <linearGradient id={cognitoGradientId} x1="17" x2="31" y1="18" y2="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2563EB" />
          <stop offset="1" stopColor="#0F766E" />
        </linearGradient>
        <linearGradient id={museGradientId} x1="33" x2="49" y1="18" y2="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F97316" />
          <stop offset="1" stopColor="#BE185D" />
        </linearGradient>
        <linearGradient id={bridgeGradientId} x1="20" x2="44" y1="23" y2="41" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2563EB" />
          <stop offset="0.5" stopColor="#111827" />
          <stop offset="1" stopColor="#F97316" />
        </linearGradient>
        <filter id={shadowFilterId} x="1" y="2" width="62" height="62" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#111827" floodOpacity="0.18" />
        </filter>
      </defs>

      <rect x="6" y="6" width="52" height="52" rx="14" fill={`url(#${bgGradientId})`} filter={`url(#${shadowFilterId})`} />
      <rect x="6.75" y="6.75" width="50.5" height="50.5" rx="13.25" stroke="#111827" strokeOpacity="0.12" strokeWidth="1.5" />
      <path d="M20 21C27.6 15.8 36.4 15.8 44 21" stroke="#111827" strokeLinecap="round" strokeOpacity="0.18" strokeWidth="3" />
      <path d="M20 43C27.6 48.2 36.4 48.2 44 43" stroke="#111827" strokeLinecap="round" strokeOpacity="0.18" strokeWidth="3" />
      <path d="M21 24C29.5 20.4 36.1 20.4 43 24C36.4 29.5 28.4 34.5 21 40C19 34.8 19 29.2 21 24Z" fill={`url(#${cognitoGradientId})`} />
      <path d="M43 24C45 29.2 45 34.8 43 40C34.5 43.6 27.9 43.6 21 40C27.6 34.5 35.6 29.5 43 24Z" fill={`url(#${museGradientId})`} />
      <path d="M21 24C29.5 20.4 36.1 20.4 43 24M21 40C27.9 43.6 34.5 43.6 43 40" stroke="#FFFFFF" strokeLinecap="round" strokeOpacity="0.72" strokeWidth="2" />
      <circle cx="21" cy="32" r="6.5" fill="#FFFFFF" />
      <circle cx="43" cy="32" r="6.5" fill="#FFFFFF" />
      <circle cx="21" cy="32" r="3.25" fill={`url(#${cognitoGradientId})`} />
      <circle cx="43" cy="32" r="3.25" fill={`url(#${museGradientId})`} />
      <path d="M27 32H37" stroke={`url(#${bridgeGradientId})`} strokeLinecap="round" strokeWidth="4" />
      <path d="M31 27.5L34 32L31 36.5" stroke="#111827" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.72" strokeWidth="2" />
      <path d="M32 13L33.1 15.4L35.5 16.5L33.1 17.6L32 20L30.9 17.6L28.5 16.5L30.9 15.4L32 13Z" fill="#111827" fillOpacity="0.78" />
      <path d="M32 44L33 46.1L35.1 47.1L33 48L32 50.1L31.1 48L29 47.1L31.1 46.1L32 44Z" fill="#111827" fillOpacity="0.42" />
    </svg>
  );
};

export default BrandLogo;
