
import React from 'react';

interface MessageInputProps {
  message: string;
  setMessage: (message: string) => void;
  onAnalyze: () => void;
  isLoading: boolean;
}

export const MessageInput: React.FC<MessageInputProps> = ({ message, setMessage, onAnalyze, isLoading }) => {
  return (
    <div className="w-full flex flex-col gap-4">
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Paste the suspicious message here..."
        className="w-full h-40 p-4 bg-secondary border border-slate-600 rounded-lg focus:ring-2 focus:ring-accent focus:outline-none transition-shadow text-gray-200 placeholder-gray-500 resize-none"
        disabled={isLoading}
      />
      <button
        onClick={onAnalyze}
        disabled={isLoading || !message.trim()}
        className="w-full sm:w-auto self-center px-8 py-3 bg-accent text-primary font-bold rounded-lg shadow-lg hover:bg-sky-400 disabled:bg-slate-600 disabled:text-gray-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 disabled:scale-100"
      >
        {isLoading ? 'Analyzing...' : 'Analyze Message'}
      </button>
    </div>
  );
};
