import { memo } from 'react';

interface ZaplineBoltLogoProps {
  className?: string;
  glow?: boolean;
}

export const ZaplineBoltLogo = memo(function ZaplineBoltLogo({
  className = 'w-7 h-7',
  glow = false,
}: ZaplineBoltLogoProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={
        glow
          ? `${className} [filter:drop-shadow(0_0_8px_rgba(160,32,255,0.65))]`
          : className
      }
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="zapline-bolt-grad"
          x1="10"
          y1="3"
          x2="26"
          y2="33"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#e8c8ff" />
          <stop offset="45%" stopColor="#a020ff" />
          <stop offset="100%" stopColor="#6f16f0" />
        </linearGradient>
      </defs>
      <path
        d="M20.8 3.5L7.5 20.1H17.1L15.1 32.5L28.5 15.6H18.8L20.8 3.5Z"
        fill="url(#zapline-bolt-grad)"
      />
    </svg>
  );
});
