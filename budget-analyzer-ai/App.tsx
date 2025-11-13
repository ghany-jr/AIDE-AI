import React, { useState, useCallback, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Expense, ResearchResult } from './types';
import { analyzeBudget, researchSavingsTips, textToSpeech, playAudio } from './services/geminiService';
import Spinner from './components/Spinner';
import { PlusIcon, TrashIcon, SpeakerWaveIcon, SparklesIcon, LightBulbIcon } from './components/Icons';

// Helper components defined outside the main component to prevent re-creation on re-renders.

interface ChartData {
  name: string;
  percentage: number;
}

interface BudgetChartProps {
  data: ChartData[];
}

const COLORS = ['#38bdf8', '#34d399', '#facc15', '#fb923c', '#f87171', '#c084fc', '#818cf8'];

const BudgetChart: React.FC<BudgetChartProps> = ({ data }) => {
  const radius = 80;
  const strokeWidth = 25;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  let accumulatedPercentage = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 my-6 animate-fade-in">
      <div className="relative w-48 h-48 flex-shrink-0">
        <svg
          height="100%"
          width="100%"
          viewBox="0 0 200 200"
          className="transform -rotate-90"
        >
          {data.map((item, index) => {
              const arcLength = (item.percentage / 100) * circumference;
              const rotation = accumulatedPercentage * 3.6;
              accumulatedPercentage += item.percentage;
              return (
                <circle
                  key={item.name}
                  stroke={COLORS[index % COLORS.length]}
                  fill="transparent"
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${arcLength} ${circumference}`}
                  style={{ transform: `rotate(${rotation}deg)`, transformOrigin: '100px 100px' }}
                  r={normalizedRadius}
                  cx="100"
                  cy="100"
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-xl font-bold text-slate-100">Summary</span>
        </div>
      </div>
      <ul className="w-full sm:w-auto flex-grow space-y-2">
        {data.map((item, index) => (
          <li key={item.name} className="flex items-center gap-3 text-sm">
            <span
              className="w-3 h-3 rounded"
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            ></span>
            <span className="text-slate-300 flex-grow">{item.name}</span>
            <span className="ml-auto font-semibold text-slate-100">{item.percentage}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
};


interface ExpenseRowProps {
  expense: Expense;
  currency: string;
  onUpdate: (id: string, field: 'name' | 'amount', value: string) => void;
  onRemove: (id: string) => void;
}

const ExpenseRow: React.FC<ExpenseRowProps> = ({ expense, currency, onUpdate, onRemove }) => (
  <div className="flex items-center gap-2 animate-fade-in">
    <input
      type="text"
      placeholder="Expense Name (e.g., Food)"
      value={expense.name}
      onChange={(e) => onUpdate(expense.id, 'name', e.target.value)}
      className="flex-grow bg-slate-700 border border-slate-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
    />
    <div className="relative">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
        {currency}
      </div>
      <input
        type="number"
        placeholder="Amount"
        value={expense.amount}
        onChange={(e) => onUpdate(expense.id, 'amount', e.target.value)}
        className="w-36 bg-slate-700 border border-slate-600 rounded-md pl-8 pr-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
      />
    </div>
    <button onClick={() => onRemove(expense.id)} className="p-2 text-slate-400 hover:text-red-500 transition">
      <TrashIcon className="w-5 h-5" />
    </button>
  </div>
);

interface AnalysisDisplayProps {
  analysis: string;
  onReadAloud: () => void;
  isReading: boolean;
  chartData: ChartData[] | null;
}

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ analysis, onReadAloud, isReading, chartData }) => {
    const isChartAvailable = chartData && chartData.length > 0;

    const lines = analysis.split('\n');
    
    // If a chart is available, filter out the text-based percentage lines
    const filteredLines = isChartAvailable
        ? lines.filter(line => !line.match(/^\s*-\s*.*:\s*\d+%/))
        : lines;
        
    const formattedContent = filteredLines.map((line, index) => {
        if (line.startsWith('📊')) {
            const header = <h3 key={`header-${index}`} className="text-xl font-bold text-cyan-400 mt-4 mb-2">{line}</h3>;
            if (isChartAvailable) {
                return (
                    <React.Fragment key={`fragment-${index}`}>
                        {header}
                        <BudgetChart data={chartData} />
                    </React.Fragment>
                );
            }
            return header;
        }
        if (line.startsWith('⚠️')) return <h3 key={index} className="text-xl font-bold text-amber-400 mt-4 mb-2">{line}</h3>;
        if (line.startsWith('💡')) return <h3 key={index} className="text-xl font-bold text-lime-400 mt-4 mb-2">{line}</h3>;
        if (line.startsWith('-')) return <li key={index} className="ml-6 list-disc">{line.substring(1).trim()}</li>;
        if (line.startsWith('1.') || line.startsWith('2.')) return <li key={index} className="ml-6 list-decimal">{line.substring(2).trim()}</li>;
        return line ? <p key={index} className="my-1">{line}</p> : null;
    });

    return (
        <div className="mt-6 bg-slate-800/50 p-6 rounded-lg border border-slate-700 animate-fade-in-up">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-semibold text-white">Your Budget Analysis</h2>
                <button onClick={onReadAloud} disabled={isReading} className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 disabled:cursor-not-allowed text-white font-semibold py-2 px-4 rounded-lg transition">
                    {isReading ? <Spinner/> : <SpeakerWaveIcon className="w-5 h-5"/>}
                    {isReading ? 'Reading...' : 'Read Aloud'}
                </button>
            </div>
            <div className="mt-4 text-slate-300 space-y-2">{formattedContent}</div>
        </div>
    );
};


const App: React.FC = () => {
  const [income, setIncome] = useState<string>('');
  const [currency, setCurrency] = useState<string>('₦');
  const [expenses, setExpenses] = useState<Expense[]>([
    { id: uuidv4(), name: 'Food', amount: '' },
    { id: uuidv4(), name: 'Transport', amount: '' },
  ]);
  const [analysis, setAnalysis] = useState<string>('');
  const [researchResult, setResearchResult] = useState<ResearchResult | null>(null);
  const [chartData, setChartData] = useState<ChartData[] | null>(null);
  
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isReading, setIsReading] = useState<boolean>(false);
  const [isResearching, setIsResearching] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);

  const handleAddExpense = () => {
    setExpenses([...expenses, { id: uuidv4(), name: '', amount: '' }]);
  };

  const handleUpdateExpense = (id: string, field: 'name' | 'amount', value: string) => {
    setExpenses(expenses.map(exp => exp.id === id ? { ...exp, [field]: value } : exp));
  };

  const handleRemoveExpense = (id: string) => {
    setExpenses(expenses.filter(exp => exp.id !== id));
  };

  const handleAnalyze = useCallback(async () => {
    setError(null);
    setAnalysis('');
    setResearchResult(null);
    setChartData(null);

    const numericIncome = parseFloat(income);
    if (isNaN(numericIncome) || numericIncome <= 0) {
      setError("Please enter a valid income.");
      return;
    }
    const validExpenses = expenses.filter(e => e.name.trim() && parseFloat(e.amount) > 0);
    if (validExpenses.length === 0) {
      setError("Please enter at least one valid expense.");
      return;
    }
    
    setIsAnalyzing(true);
    try {
      const result = await analyzeBudget(numericIncome, validExpenses, currency);
      setAnalysis(result);

      // Parse chart data from result
      const expenseRegex = /-\s*(.*?):\s*(\d+)%/g;
      let match;
      const data: ChartData[] = [];
      while((match = expenseRegex.exec(result)) !== null) {
          data.push({ name: match[1].trim(), percentage: parseInt(match[2], 10) });
      }
      if (data.length > 0) {
          setChartData(data);
      }

    } catch (e) {
      setError("Failed to analyze budget. Please check your API key and try again.");
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  }, [income, expenses, currency]);

  const handleReadAloud = useCallback(async () => {
    if (!analysis || isReading) return;
    setError(null);
    setIsReading(true);

    try {
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        if (audioContextRef.current.state === 'suspended') {
            await audioContextRef.current.resume();
        }
        const audioData = await textToSpeech(analysis);
        await playAudio(audioData, audioContextRef.current);
    } catch (e) {
        setError("Failed to generate speech. Please try again.");
        console.error(e);
    } finally {
        setIsReading(false);
    }
  }, [analysis, isReading]);

  const handleResearch = useCallback(async () => {
    if (!analysis) {
        setError("Please analyze your budget first to get personalized tips.");
        return;
    }
    setError(null);
    setIsResearching(true);
    try {
        const problemAreaMatch = analysis.match(/⚠️ Problem Areas\n(.*)/);
        const query = problemAreaMatch ? `savings tips for someone who is ${problemAreaMatch[1]}` : "general personal finance savings tips";
        const result = await researchSavingsTips(query);
        setResearchResult(result);
    } catch (e) {
        setError("Failed to research savings tips. Please try again.");
        console.error(e);
    } finally {
        setIsResearching(false);
    }
}, [analysis]);


  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans flex flex-col items-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-3xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
            Budget Analyzer AI
          </h1>
          <p className="mt-2 text-slate-400">Your personal financial assistant powered by Gemini</p>
        </header>

        <main className="bg-slate-800 p-6 sm:p-8 rounded-xl shadow-2xl border border-slate-700">
          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="income" className="block text-lg font-medium text-slate-300">
                  Monthly Income
                </label>
                <div className="flex items-center gap-2">
                    <label htmlFor="currency" className="text-sm text-slate-400">Currency</label>
                    <input
                        id="currency"
                        type="text"
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="w-12 bg-slate-700 border border-slate-600 rounded-md px-2 py-1 text-center focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                        placeholder="e.g., $"
                    />
                </div>
              </div>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400 text-lg">
                    {currency}
                </div>
                <input
                    id="income"
                    type="number"
                    value={income}
                    onChange={(e) => setIncome(e.target.value)}
                    placeholder="e.g., 60000"
                    className="w-full bg-slate-700 border border-slate-600 rounded-md pl-10 pr-4 py-3 text-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                />
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-slate-300 mb-2">Monthly Expenses</h3>
              <div className="space-y-3">
                {expenses.map((expense) => (
                  <ExpenseRow
                    key={expense.id}
                    expense={expense}
                    currency={currency}
                    onUpdate={handleUpdateExpense}
                    onRemove={handleRemoveExpense}
                  />
                ))}
              </div>
              <button
                onClick={handleAddExpense}
                className="mt-4 flex items-center gap-2 text-indigo-400 hover:text-indigo-300 font-semibold transition"
              >
                <PlusIcon className="w-5 h-5" />
                Add Expense
              </button>
            </div>
          </div>
          
          {error && <div className="mt-6 p-4 bg-red-900/50 border border-red-700 text-red-300 rounded-md">{error}</div>}

          <div className="mt-8 border-t border-slate-700 pt-6">
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="w-full flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg text-lg transition-all shadow-lg hover:shadow-indigo-500/50"
            >
              {isAnalyzing ? <Spinner /> : <SparklesIcon />}
              {isAnalyzing ? 'Analyzing...' : 'Analyze My Budget'}
            </button>
          </div>
        </main>
        
        {analysis && (
            <>
              <AnalysisDisplay analysis={analysis} onReadAloud={handleReadAloud} isReading={isReading} chartData={chartData} />
              <div className="mt-6 flex justify-center">
                <button
                  onClick={handleResearch}
                  disabled={isResearching}
                  className="flex items-center justify-center gap-2 bg-lime-600/20 border border-lime-500 text-lime-300 hover:bg-lime-600/30 disabled:opacity-50 disabled:cursor-not-allowed font-semibold py-2 px-5 rounded-lg transition"
                >
                    {isResearching ? <Spinner className="w-5 h-5"/> : <LightBulbIcon className="w-5 h-5"/>}
                    {isResearching ? 'Researching...' : 'Find More Savings Tips'}
                </button>
              </div>
            </>
        )}

        {isResearching && (
            <div className="mt-6 text-center text-slate-400">
                <Spinner className="w-8 h-8 mx-auto"/>
                <p className="mt-2">Searching the web for the latest savings strategies...</p>
            </div>
        )}

        {researchResult && (
            <div className="mt-6 bg-slate-800/50 p-6 rounded-lg border border-slate-700 animate-fade-in-up">
                <h2 className="text-2xl font-semibold text-white mb-4">Web-Powered Savings Tips</h2>
                <p className="text-slate-300 whitespace-pre-wrap">{researchResult.text}</p>
                {researchResult.sources.length > 0 && (
                    <div className="mt-4">
                        <h4 className="font-semibold text-slate-400">Sources:</h4>
                        <ul className="list-disc list-inside mt-2 space-y-1">
                            {researchResult.sources.map((source, index) => source.web && (
                                <li key={index}>
                                    <a href={source.web.uri} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">
                                        {source.web.title || 'Source link'}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        )}

      </div>
    </div>
  );
};

export default App;