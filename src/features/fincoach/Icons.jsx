import React from 'react';
import Spinner from '../budgetAnalyzer/Spinner';

const baseIconProps = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  viewBox: '0 0 24 24',
};

export const SendIcon = () => (
  <svg {...baseIconProps} className="icon-sm">
    <path d="M4.5 19.5 19.5 12 4.5 4.5 7.5 12l-3 7.5Z" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M19.5 12H7.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const UserIcon = () => (
  <div className="fin-avatar user">
    <svg {...baseIconProps} className="icon-sm">
      <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4 0-6 2-6 4v1h12v-1c0-2-2-4-6-4Z" />
    </svg>
  </div>
);

export const BotIcon = () => (
  <div className="fin-avatar bot">
    <svg {...baseIconProps} className="icon-sm">
      <path d="M9 7h6a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3Z" />
      <path d="M15 5V3m-6 2V3m-2 6h.01M16 9h.01" strokeLinecap="round" />
    </svg>
  </div>
);

export const SpinnerIcon = () => <Spinner className="spinner-sm" />;

export const MicIcon = ({ size = 6 }) => (
  <svg {...baseIconProps} className={size === 8 ? 'icon-lg' : 'icon-md'}>
    <path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Z" />
    <path d="M18 11a6 6 0 0 1-12 0" />
    <path d="M12 17v4m-3 0h6" strokeLinecap="round" />
  </svg>
);

export const StopIcon = ({ size = 6 }) => (
  <svg {...baseIconProps} className={size === 8 ? 'icon-lg' : 'icon-md'}>
    <rect x="8" y="8" width="8" height="8" />
  </svg>
);

export const AudioWaveIcon = () => (
  <svg {...baseIconProps} className="icon-md">
    <path d="M5 12v2m3-4v6m3-8v10m3-12v8m3-6v4" strokeLinecap="round" />
  </svg>
);

export const SearchIcon = () => (
  <svg {...baseIconProps} className="icon-sm">
    <circle cx="11" cy="11" r="6" />
    <path d="m20 20-3.5-3.5" strokeLinecap="round" />
  </svg>
);

export const LinkIcon = ({ className = '' }) => (
  <svg {...baseIconProps} className={`icon-sm ${className}`}>
    <path d="M9.172 14.828a4 4 0 0 1 0-5.656l1.415-1.414a4 4 0 0 1 5.657 5.656l-1.414 1.414" />
    <path d="M14.828 9.172a4 4 0 0 1 0 5.656l-1.415 1.414a4 4 0 1 1-5.657-5.656l1.414-1.414" />
  </svg>
);

export const CalculatorIcon = () => (
  <svg {...baseIconProps} className="icon-sm">
    <rect x="7" y="4" width="10" height="16" rx="2" />
    <path d="M7 9h10" />
    <path d="M9.5 12h.01M9.5 15h.01M12 12h.01M12 15h.01M14.5 12h.01M14.5 15h.01" strokeLinecap="round" />
  </svg>
);

export const NoteIcon = ({ className = '' }) => (
  <svg {...baseIconProps} className={`icon-sm ${className}`}>
    <path d="M7 3h8l4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Z" />
    <path d="M15 3v4h4" strokeLinecap="round" />
  </svg>
);

export const ChatIcon = () => (
  <svg {...baseIconProps} className="icon-sm">
    <path d="M21 11.5a6.5 6.5 0 0 1-6.5 6.5H9l-4 3v-9.5a6.5 6.5 0 0 1 6.5-6.5h3a6.5 6.5 0 0 1 6.5 6.5Z" />
  </svg>
);

export const ExportIcon = () => (
  <svg {...baseIconProps} className="icon-sm">
    <path d="M12 4v10" strokeLinecap="round" />
    <path d="m8 8 4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M6 18h12" strokeLinecap="round" />
  </svg>
);

export const LogoIcon = () => (
  <div className="fin-logo">
    <svg {...baseIconProps} className="icon-md">
      <path d="M12 4v5l3 3" strokeLinecap="round" />
      <path d="M12 4a6 6 0 0 0-6 6c0 4 6 10 6 10s6-6 6-10a6 6 0 0 0-6-6Z" />
    </svg>
  </div>
);



