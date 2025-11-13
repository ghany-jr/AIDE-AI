
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { MessageInput } from './components/MessageInput';
import { AnalysisResultDisplay } from './components/AnalysisResultDisplay';
import { Loader } from './components/Loader';
import { Footer } from './components/Footer';
import { analyzeMessageWithGemini } from './services/geminiService';
import type { AnalysisResult } from './types';

const App: React.FC = () => {
  const [message, setMessage] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = useCallback(async () => {
    if (!message.trim()) {
      setError('Please enter a message to analyze.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const result = await analyzeMessageWithGemini(message);
      setAnalysisResult(result);
    } catch (err) {
      console.error(err);
      setError('An error occurred during analysis. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [message]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-between p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-primary to-secondary font-sans">
      <div className="w-full max-w-2xl mx-auto flex flex-col items-center flex-grow">
        <Header />
        <main className="w-full mt-8 flex-grow">
          <MessageInput
            message={message}
            setMessage={setMessage}
            onAnalyze={handleAnalyze}
            isLoading={isLoading}
          />

          <div className="mt-8 w-full min-h-[200px]">
            {isLoading && <Loader />}
            {error && <p className="text-center text-red-400 bg-red-900/50 p-3 rounded-lg">{error}</p>}
            {analysisResult && <AnalysisResultDisplay result={analysisResult} />}
            {!isLoading && !error && !analysisResult && (
              <div className="text-center text-gray-400 p-6 bg-secondary/50 rounded-lg border border-slate-700">
                <h3 className="text-lg font-semibold text-gray-300">Welcome to Scam Shield AI</h3>
                <p className="mt-2">Enter a message above and click "Analyze" to check if it's a potential scam.</p>
              </div>
            )}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default App;
