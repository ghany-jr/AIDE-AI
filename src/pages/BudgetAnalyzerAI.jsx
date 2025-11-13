import React, { useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import Spinner from '../features/budgetAnalyzer/Spinner';
import {
  analyzeBudget,
  researchSavingsTips,
  textToSpeech,
  playAudio,
} from '../features/budgetAnalyzer/service';
import {
  PlusIcon,
  TrashIcon,
  SpeakerWaveIcon,
  SparklesIcon,
  LightBulbIcon,
} from '../features/budgetAnalyzer/Icons';

const COLORS = ['#38bdf8', '#34d399', '#facc15', '#fb923c', '#f87171', '#c084fc', '#818cf8'];

const BudgetChart = ({ data }) => {
  const radius = 80;
  const strokeWidth = 25;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  let accumulatedPercentage = 0;

  return (
    <div className="ai-chart">
      <div className="ai-chart-visual">
        <svg
          height="100%"
          width="100%"
          viewBox="0 0 200 200"
          className="ai-chart-svg"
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
        <div className="ai-chart-label">
          <span>Summary</span>
        </div>
      </div>
      <ul className="ai-chart-legend">
        {data.map((item, index) => (
          <li key={item.name}>
            <span
              className="ai-chart-color"
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            />
            <span className="ai-chart-name">{item.name}</span>
            <span className="ai-chart-value">{item.percentage}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const ExpenseRow = ({ expense, currency, onUpdate, onRemove }) => (
  <div className="ai-expense-row">
    <input
      type="text"
      placeholder="Expense name (e.g., Food)"
      value={expense.name}
      onChange={(e) => onUpdate(expense.id, 'name', e.target.value)}
      className="ai-input"
    />
    <div className="ai-input-with-prefix">
      <span className="ai-input-prefix">{currency}</span>
      <input
        type="number"
        placeholder="Amount"
        value={expense.amount}
        onChange={(e) => onUpdate(expense.id, 'amount', e.target.value)}
        className="ai-input ai-input-number"
      />
    </div>
    <button type="button" onClick={() => onRemove(expense.id)} className="ai-icon-button">
      <TrashIcon className="icon-sm" />
    </button>
  </div>
);

const AnalysisDisplay = ({ analysis, onReadAloud, isReading, chartData }) => {
  const isChartAvailable = chartData && chartData.length > 0;
  const lines = analysis.split('\n');
  const filteredLines = isChartAvailable
    ? lines.filter((line) => !line.match(/^\s*-\s*.*:\s*\d+%/))
    : lines;

  const formattedContent = filteredLines.map((line, index) => {
    if (line.startsWith('📊')) {
      const header = (
        <h3 key={`header-${index}`} className="ai-section-title">
          {line}
        </h3>
      );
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
    if (line.startsWith('⚠️')) {
      return (
        <h3 key={index} className="ai-section-title warning">
          {line}
        </h3>
      );
    }
    if (line.startsWith('💡')) {
      return (
        <h3 key={index} className="ai-section-title highlight">
          {line}
        </h3>
      );
    }
    if (line.startsWith('-')) {
      return (
        <li key={index} className="ai-list-item">
          {line.substring(1).trim()}
        </li>
      );
    }
    if (/^\d+\./.test(line)) {
      return (
        <li key={index} className="ai-list-item ordered">
          {line.replace(/^\d+\.\s*/, '')}
        </li>
      );
    }
    return line ? (
      <p key={index} className="ai-paragraph">
        {line}
      </p>
    ) : null;
  });

  return (
    <section className="ai-card">
      <div className="ai-card-header">
        <h2>Your Budget Analysis</h2>
        <button type="button" onClick={onReadAloud} disabled={isReading} className="ai-button secondary">
          {isReading ? <Spinner className="spinner-sm" /> : <SpeakerWaveIcon className="icon-sm" />}
          <span>{isReading ? 'Reading…' : 'Read Aloud'}</span>
        </button>
      </div>
      <div className="ai-card-body">{formattedContent}</div>
    </section>
  );
};

const BudgetAnalyzerAI = ({ user, signOut }) => {
  const [income, setIncome] = useState('');
  const [currency, setCurrency] = useState('₦');
  const [expenses, setExpenses] = useState([
    { id: uuidv4(), name: 'Food', amount: '' },
    { id: uuidv4(), name: 'Transport', amount: '' },
  ]);
  const [analysis, setAnalysis] = useState('');
  const [researchResult, setResearchResult] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [isResearching, setIsResearching] = useState(false);
  const [error, setError] = useState(null);
  const audioContextRef = useRef(null);
  const navigate = useNavigate();

  const handleAddExpense = () => {
    setExpenses((prev) => [...prev, { id: uuidv4(), name: '', amount: '' }]);
  };

  const handleUpdateExpense = (id, field, value) => {
    setExpenses((prev) => prev.map((exp) => (exp.id === id ? { ...exp, [field]: value } : exp)));
  };

  const handleRemoveExpense = (id) => {
    setExpenses((prev) => prev.filter((exp) => exp.id !== id));
  };

  const handleAnalyze = useCallback(async () => {
    setError(null);
    setAnalysis('');
    setResearchResult(null);
    setChartData(null);

    const numericIncome = parseFloat(income);
    if (Number.isNaN(numericIncome) || numericIncome <= 0) {
      setError('Please enter a valid income.');
      return;
    }

    const validExpenses = expenses.filter(
      (expense) => expense.name.trim() && parseFloat(expense.amount) > 0,
    );

    if (validExpenses.length === 0) {
      setError('Please enter at least one valid expense.');
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await analyzeBudget(numericIncome, validExpenses, currency);
      setAnalysis(result);

      const expenseRegex = /-\s*(.*?):\s*(\d+)%/g;
      let match;
      const data = [];
      while ((match = expenseRegex.exec(result)) !== null) {
        data.push({ name: match[1].trim(), percentage: parseInt(match[2], 10) });
      }
      if (data.length > 0) {
        setChartData(data);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to analyze budget. Please check your API key and try again.');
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
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)({
          sampleRate: 24000,
        });
      }
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }
      const audioData = await textToSpeech(analysis);
      await playAudio(audioData, audioContextRef.current);
    } catch (err) {
      console.error(err);
      setError('Failed to generate speech. Please try again.');
    } finally {
      setIsReading(false);
    }
  }, [analysis, isReading]);

  const handleResearch = useCallback(async () => {
    if (!analysis) {
      setError('Please analyze your budget first to get personalized tips.');
      return;
    }
    setError(null);
    setIsResearching(true);
    try {
      const problemAreaMatch = analysis.match(/⚠️ Problem Areas\n(.*)/);
      const query = problemAreaMatch
        ? `savings tips for someone who is ${problemAreaMatch[1]}`
        : 'general personal finance savings tips';
      const result = await researchSavingsTips(query);
      setResearchResult(result);
    } catch (err) {
      console.error(err);
      setError('Failed to research savings tips. Please try again.');
    } finally {
      setIsResearching(false);
    }
  }, [analysis]);

  const handleBack = () => navigate('/app');

  return (
    <div className="ai-page">
      <header className="ai-page-header">
        <div>
          <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:12}}>
            <img src="/logo.png" alt="aide logo" className="logo" />
            <div>
              <div style={{fontSize:20,fontWeight:800}}>aide</div>
            </div>
          </div>
          <button type="button" className="ai-button ghost" onClick={handleBack}>
            ← Back to dashboard
          </button>
          <h1>Budget Analyzer AI</h1>
          <p>Your personal financial assistant powered by Gemini</p>
        </div>
        <div className="ai-header-actions" style={{display:'flex',alignItems:'center',gap:12}}>
          {user && (
            <div style={{display:'flex',alignItems:'center',gap:8}}>
              {user.photoURL ? (
                <img src={user.photoURL} alt="User" style={{width:32,height:32,borderRadius:'50%',border:'2px solid rgba(123,97,255,0.3)'}} />
              ) : (
                <div style={{
                  width:32,
                  height:32,
                  borderRadius:'50%',
                  background:'linear-gradient(135deg,#7b61ff,#00d4ff)',
                  display:'flex',
                  alignItems:'center',
                  justifyContent:'center',
                  color:'#021',
                  fontWeight:700,
                  fontSize:14,
                  border:'2px solid rgba(123,97,255,0.3)'
                }}>
                  {(() => {
                    const displayName = user.displayName || '';
                    const firstName = displayName.split(' ')[0] || displayName || user.email?.split('@')[0] || 'U';
                    return firstName.charAt(0).toUpperCase();
                  })()}
                </div>
              )}
              <span style={{color:'#e6eef8',fontSize:14,fontWeight:500}}>
                {(() => {
                  const displayName = user.displayName || '';
                  const firstName = displayName.split(' ')[0] || displayName || user.email?.split('@')[0] || 'User';
                  return firstName;
                })()}
              </span>
            </div>
          )}
          <button type="button" className="ai-button outline" onClick={signOut}>
            Sign out
          </button>
        </div>
      </header>

      <main className="ai-layout">
        <section className="ai-card">
          <div className="ai-field-group">
            <label htmlFor="income">Monthly Income</label>
            <div className="ai-input-split">
              <input
                id="income"
                type="number"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                placeholder="e.g., 60000"
                className="ai-input"
              />
              <input
                type="text"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="ai-input ai-currency"
                maxLength={3}
                title="Currency symbol"
              />
            </div>
          </div>

          <div className="ai-field-group">
            <div className="ai-field-header">
              <label>Monthly Expenses</label>
              <button type="button" className="ai-button text" onClick={handleAddExpense}>
                <PlusIcon className="icon-sm" />
                Add expense
              </button>
            </div>
            <div className="ai-expenses-list">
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
          </div>

          {error && <div className="ai-error">{error}</div>}

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="ai-button primary ai-analyze-button"
          >
            {isAnalyzing ? <Spinner /> : <SparklesIcon className="icon-md" />}
            <span>{isAnalyzing ? 'Analyzing…' : 'Analyze my budget'}</span>
          </button>
        </section>

        {analysis && (
          <AnalysisDisplay
            analysis={analysis}
            onReadAloud={handleReadAloud}
            isReading={isReading}
            chartData={chartData}
          />
        )}

        {analysis && (
          <section className="ai-card ai-actions">
            <button type="button" onClick={handleResearch} disabled={isResearching} className="ai-button outline">
              {isResearching ? <Spinner className="spinner-sm" /> : <LightBulbIcon className="icon-sm" />}
              <span>{isResearching ? 'Researching…' : 'Find more savings tips'}</span>
            </button>
          </section>
        )}

        {isResearching && !researchResult && (
          <section className="ai-card ai-status">
            <Spinner className="spinner-md" />
            <p>Searching the web for the latest savings strategies…</p>
          </section>
        )}

        {researchResult && (
          <section className="ai-card">
            <h2>Web-powered savings tips</h2>
            <p className="ai-paragraph" style={{ whiteSpace: 'pre-wrap' }}>
              {researchResult.text}
            </p>
            {researchResult.sources.length > 0 && (
              <div className="ai-sources">
                <h3>Sources</h3>
                <ul>
                  {researchResult.sources.map((source, index) =>
                    source.web ? (
                      <li key={`${source.web.uri}-${index}`}>
                        <a href={source.web.uri} target="_blank" rel="noopener noreferrer">
                          {source.web.title || 'Source link'}
                        </a>
                      </li>
                    ) : null,
                  )}
                </ul>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};

export default BudgetAnalyzerAI;



