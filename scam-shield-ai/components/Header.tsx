
import React from 'react';
import { SparklesIcon } from './icons/SparklesIcon';

export const Header: React.FC = () => {
  return (
    <header className="text-center w-full">
      <div className="flex items-center justify-center gap-3">
        <SparklesIcon className="h-8 w-8 text-accent" />
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-100 tracking-tight">
          Scam Shield AI
        </h1>
      </div>
      <p className="mt-2 text-md sm:text-lg text-gray-400">
        Your AI assistant for identifying scam & phishing messages.
      </p>
    </header>
  );
};
