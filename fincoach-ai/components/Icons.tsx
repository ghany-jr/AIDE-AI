import React from 'react';

export const SendIcon: React.FC = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
  </svg>
);

export const UserIcon: React.FC = () => (
  <div className="w-8 h-8 rounded-full bg-emerald-200 dark:bg-emerald-800 flex items-center justify-center flex-shrink-0">
    <i className="fa-solid fa-user text-emerald-600 dark:text-emerald-300"></i>
  </div>
);

export const BotIcon: React.FC = () => (
  <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center flex-shrink-0">
     <i className="fa-solid fa-robot text-gray-700 dark:text-gray-200"></i>
  </div>
);

export const SpinnerIcon: React.FC = () => (
  <svg className="animate-spin h-5 w-5 text-gray-600 dark:text-gray-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

export const MicIcon: React.FC<{ size?: number }> = ({ size = 5 }) => (
    <i className={`fa-solid fa-microphone text-${size === 8 ? '4xl' : 'xl'}`}></i>
);

export const StopIcon: React.FC<{ size?: number }> = ({ size = 5 }) => (
    <i className={`fa-solid fa-stop text-${size === 8 ? '4xl' : 'xl'}`}></i>
);

export const AudioWaveIcon: React.FC = () => (
    <i className="fa-solid fa-waveform text-xl mr-2"></i>
);

export const SearchIcon: React.FC = () => <i className="fa-solid fa-search"></i>;
export const LinkIcon: React.FC<{className?: string}> = ({className}) => <i className={`fa-solid fa-link text-gray-400 dark:text-gray-500 ${className}`}></i>;
export const CalculatorIcon: React.FC = () => <i className="fa-solid fa-calculator"></i>;
export const NoteIcon: React.FC<{className?: string}> = ({className}) => <i className={`fa-solid fa-note-sticky ${className}`}></i>;
export const ChatIcon: React.FC = () => <i className="fa-solid fa-comments"></i>;
export const ExportIcon: React.FC = () => <i className="fa-solid fa-download"></i>;

export const LogoIcon: React.FC = () => (
    <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
        <i className="fa-solid fa-seedling"></i>
    </div>
);