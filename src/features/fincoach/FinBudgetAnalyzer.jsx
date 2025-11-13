import React, { useState } from 'react';
import { Type } from '@google/genai';
import { getGenAIClient } from '../../services/genaiClient';
import { CalculatorIcon, SpinnerIcon, ExportIcon } from './Icons';

const FinBudgetAnalyzer = () => {
  const [budgetInput, setBudgetInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleAnalyze = async () => {
    if (!budgetInput.trim()) return;
    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      const ai = getGenAIClient();
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: `Analyze the following budget for a student. Provide an overview, categorize spending with percentages and notes, give actionable recommendations, and a smart tip.

Budget Details:
${budgetInput}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overview: { type: Type.STRING },
              categorySpending: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: { type: Type.STRING },
                    amount: { type: Type.NUMBER },
                    percentage: { type: Type.NUMBER },
                    notes: { type: Type.STRING },
                  },
                  required: ['category', 'amount', 'percentage', 'notes'],
                },
              },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              smartTip: { type: Type.STRING },
            },
            required: ['overview', 'categorySpending', 'recommendations', 'smartTip'],
          },
        },
      });

      const jsonString = response.text.trim();
      setResult(JSON.parse(jsonString));
    } catch (err) {
      console.error('Analysis error:', err);
      setError('Failed to analyze budget. Please check the format or try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = (format) => {
    if (!result) return;

    let content = '';
    let filename = '';
    let mimeType = '';

    if (format === 'txt') {
      filename = 'budget-analysis.txt';
      mimeType = 'text/plain;charset=utf-8';
      content = `Budget Analysis Overview\n=========================\n${result.overview}\n\nSpending Breakdown\n==================\n${result.categorySpending
        .map((item) => `- ${item.category}: ₦${item.amount.toLocaleString()} (${item.percentage}%) - ${item.notes}`)
        .join('\n')}\n\nRecommendations\n===============\n${result.recommendations
        .map((rec) => `- ${rec}`)
        .join('\n')}\n\nSmart Tip\n=========\n💡 ${result.smartTip}`;
    } else if (format === 'csv') {
      filename = 'budget-analysis.csv';
      mimeType = 'text/csv;charset=utf-8';
      const header = 'Category,Amount,Percentage,Notes\n';
      const rows = result.categorySpending
        .map(
          (item) =>
            `"${item.category}","${item.amount}","${item.percentage}","${item.notes.replace(/"/g, '""')}"`,
        )
        .join('\n');
      content = header + rows;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fin-card">
      <div className="fin-card-header">
        <div className="fin-card-title">
          <CalculatorIcon />
          <div>
            <h2>Advanced Budget Analyzer</h2>
            <p>Paste income and expenses for a structured review.</p>
          </div>
        </div>
      </div>

      <div className="fin-budget">
        <textarea
          value={budgetInput}
          onChange={(e) => setBudgetInput(e.target.value)}
          placeholder={`Monthly Income: ₦80,000\nRent: ₦20,000\nFood: ₦25,000\nData/Airtime: ₦10,000\nTransport: ₦12,000\nEntertainment: ₦8,000`}
          className="fin-textarea"
          disabled={isLoading}
          rows={8}
        />
        <button
          type="button"
          onClick={handleAnalyze}
          disabled={isLoading || !budgetInput.trim()}
          className="fin-button primary"
        >
          {isLoading ? <SpinnerIcon /> : <CalculatorIcon />}
          <span>{isLoading ? 'Analyzing…' : 'Analyze my budget'}</span>
        </button>

        <div className="fin-budget-result">
          {error && <p className="fin-error">{error}</p>}
          {result && (
            <div className="fin-budget-summary">
              <section>
                <h3>Overview</h3>
                <p>{result.overview}</p>
              </section>
              <section>
                <h3>Spending breakdown</h3>
                <ul>
                  {result.categorySpending.map((item) => (
                    <li key={item.category}>
                      <div className="fin-spend-row">
                        <span>{item.category}</span>
                        <span>
                          ₦{item.amount.toLocaleString()} ({item.percentage}%)
                        </span>
                      </div>
                      <p>{item.notes}</p>
                    </li>
                  ))}
                </ul>
              </section>
              <section>
                <h3>Recommendations</h3>
                <ul>
                  {result.recommendations.map((rec, index) => (
                    <li key={`rec-${index}`}>{rec}</li>
                  ))}
                </ul>
              </section>
              <section className="fin-smart-tip">
                <p>
                  <strong>💡 Smart Tip:</strong> {result.smartTip}
                </p>
              </section>
              <section className="fin-export">
                <h3>Export</h3>
                <div className="fin-export-actions">
                  <button type="button" className="fin-button secondary" onClick={() => handleExport('txt')}>
                    <ExportIcon />
                    <span>Export TXT</span>
                  </button>
                  <button type="button" className="fin-button secondary" onClick={() => handleExport('csv')}>
                    <ExportIcon />
                    <span>Export CSV</span>
                  </button>
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FinBudgetAnalyzer;



