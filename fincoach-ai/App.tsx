
import React, { useState } from 'react';
import FinCoachChat from './components/FinCoachChat';
import LiveConversation from './components/LiveConversation';
import GroundedSearch from './components/GroundedSearch';
import BudgetAnalyzer from './components/BudgetAnalyzer';
import AudioTranscriber from './components/AudioTranscriber';
import { ChatIcon, MicIcon, SearchIcon, CalculatorIcon, NoteIcon, LogoIcon } from './components/Icons';

type Tab = 'chat' | 'live' | 'search' | 'analyzer' | 'transcriber';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('chat');

  const renderContent = () => {
    switch (activeTab) {
      case 'chat':
        return <FinCoachChat />;
      case 'live':
        return <LiveConversation />;
      case 'search':
        return <GroundedSearch />;
      case 'analyzer':
        return <BudgetAnalyzer />;
      case 'transcriber':
        return <AudioTranscriber />;
      default:
        return <FinCoachChat />;
    }
  };

  // Fix: Replaced JSX.Element with React.ReactElement to resolve "Cannot find namespace 'JSX'" error.
  const NavButton = ({ tab, icon, label }: { tab: Tab, icon: React.ReactElement, label: string }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`flex flex-col sm:flex-row items-center justify-center sm:justify-start w-full sm:w-auto text-sm font-medium py-2 px-3 rounded-lg transition-colors duration-200 ${
        activeTab === tab 
          ? 'bg-emerald-500 text-white shadow-md' 
          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
      }`}
    >
      {icon}
      <span className="mt-1 sm:mt-0 sm:ml-2">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
      <div className="container mx-auto p-2 sm:p-4 max-w-4xl">
        <header className="flex flex-col sm:flex-row items-center justify-between mb-4 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
          <div className="flex items-center">
            <LogoIcon />
            <h1 className="text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400 ml-3">FinCoach AI</h1>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 sm:mt-0">Your AI Money Mentor</p>
        </header>

        <main className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-2 sm:p-4">
          <nav className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 mb-4 border-b border-gray-200 dark:border-gray-700 pb-4">
            <NavButton tab="chat" icon={<ChatIcon />} label="Chat Coach" />
            <NavButton tab="live" icon={<MicIcon />} label="Live Talk" />
            <NavButton tab="search" icon={<SearchIcon />} label="Research" />
            <NavButton tab="analyzer" icon={<CalculatorIcon />} label="Budget Analyzer" />
            <NavButton tab="transcriber" icon={<NoteIcon />} label="Transcribe" />
          </nav>
          
          <div className="min-h-[65vh] sm:min-h-[70vh]">
            {renderContent()}
          </div>
        </main>

        <footer className="text-center text-xs text-gray-400 dark:text-gray-500 mt-4 py-2">
            Built with Gemini API. For informational purposes only.
        </footer>
      </div>
    </div>
  );
};

export default App;
