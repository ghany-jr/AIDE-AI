import React, { useState } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { CalculatorIcon, SpinnerIcon, ExportIcon } from './Icons';

interface AnalysisResult {
  overview: string;
  categorySpending: {
    category: string;
    amount: number;
    percentage: number;
    notes: string;
  }[];
  recommendations: string[];
  smartTip: string;
}

const BudgetAnalyzer: React.FC = () => {
    const [budgetInput, setBudgetInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<AnalysisResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleAnalyze = async () => {
        if (!budgetInput.trim()) return;
        setIsLoading(true);
        setResult(null);
        setError(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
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
                                        notes: { type: Type.STRING }
                                    },
                                    required: ['category', 'amount', 'percentage', 'notes']
                                }
                            },
                            recommendations: {
                                type: Type.ARRAY,
                                items: { type: Type.STRING }
                            },
                            smartTip: { type: Type.STRING }
                        },
                        required: ['overview', 'categorySpending', 'recommendations', 'smartTip']
                    }
                }
            });

            const jsonString = response.text.trim();
            const parsedResult = JSON.parse(jsonString);
            setResult(parsedResult);
        } catch (err) {
            console.error("Analysis error:", err);
            setError("Failed to analyze budget. Please check the format or try again.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleExport = (format: 'txt' | 'csv') => {
        if (!result) return;

        let content = '';
        let filename = '';
        let mimeType = '';

        if (format === 'txt') {
            filename = 'budget-analysis.txt';
            mimeType = 'text/plain;charset=utf-8';
            content = `
Budget Analysis Overview
========================
${result.overview}
\n
Spending Breakdown
==================
${result.categorySpending.map(item => 
    `- ${item.category}: ₦${item.amount.toLocaleString()} (${item.percentage}%) - ${item.notes}`
).join('\n')}
\n
Recommendations
===============
${result.recommendations.map(rec => `- ${rec}`).join('\n')}
\n
Smart Tip
=========
💡 ${result.smartTip}
            `.trim();
        } else if (format === 'csv') {
            filename = 'budget-analysis.csv';
            mimeType = 'text/csv;charset=utf-8';
            const header = 'Category,Amount,Percentage,Notes\n';
            const rows = result.categorySpending.map(item => 
                `"${item.category}","${item.amount}","${item.percentage}","${item.notes.replace(/"/g, '""')}"`
            ).join('\n');
            content = header + rows;
        }

        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="p-4 flex flex-col items-center">
            <h2 className="text-xl font-semibold mb-2 text-center">Advanced Budget Analyzer</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm text-center max-w-md">
                Paste your monthly income and list of expenses. Our AI will break it down and give you powerful insights.
            </p>
            <div className="w-full max-w-2xl">
                <textarea
                    value={budgetInput}
                    onChange={(e) => setBudgetInput(e.target.value)}
                    placeholder="e.g.,&#10;Monthly Income: ₦80,000&#10;Rent: ₦20,000&#10;Food: ₦25,000&#10;Data/Airtime: ₦10,000&#10;Transport: ₦12,000&#10;Entertainment: ₦8,000"
                    className="w-full h-40 p-3 text-sm bg-gray-100 dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    disabled={isLoading}
                />
                <button
                    onClick={handleAnalyze}
                    disabled={isLoading || !budgetInput.trim()}
                    className="mt-4 w-full flex items-center justify-center py-3 px-4 bg-emerald-500 text-white font-semibold rounded-lg hover:bg-emerald-600 disabled:bg-gray-400 transition-colors"
                >
                    {isLoading ? <SpinnerIcon /> : <CalculatorIcon />}
                    <span className="ml-2">{isLoading ? 'Analyzing...' : 'Analyze My Budget'}</span>
                </button>
            </div>

            <div className="w-full max-w-2xl mt-6">
                {error && <p className="text-red-500 text-center">{error}</p>}
                {result && (
                    <div className="space-y-4">
                        <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                            <h3 className="font-bold text-lg mb-2">Overview</h3>
                            <p className="text-sm">{result.overview}</p>
                        </div>
                        <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                            <h3 className="font-bold text-lg mb-2">Spending Breakdown</h3>
                            <div className="space-y-2">
                                {result.categorySpending.map((item, index) => (
                                    <div key={index} className="p-2 border-b border-gray-200 dark:border-gray-600">
                                        <div className="flex justify-between items-center font-semibold">
                                            <span>{item.category}</span>
                                            <span>₦{item.amount.toLocaleString()} ({item.percentage}%)</span>
                                        </div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{item.notes}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                            <h3 className="font-bold text-lg mb-2">Recommendations</h3>
                            <ul className="list-disc list-inside space-y-1 text-sm">
                                {result.recommendations.map((rec, index) => <li key={index}>{rec}</li>)}
                            </ul>
                        </div>
                        <div className="p-4 bg-emerald-100 dark:bg-emerald-900 border-l-4 border-emerald-500 rounded-lg">
                             <p className="font-semibold text-emerald-800 dark:text-emerald-200">💡 Smart Tip: <span className="font-normal">{result.smartTip}</span></p>
                        </div>
                        <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                            <h3 className="font-bold text-lg mb-3 text-center">Export Your Analysis</h3>
                            <div className="flex justify-center gap-4">
                                <button
                                    onClick={() => handleExport('txt')}
                                    className="flex items-center justify-center py-2 px-4 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors"
                                    aria-label="Export analysis as text file"
                                >
                                    <ExportIcon />
                                    <span className="ml-2">Export as TXT</span>
                                </button>
                                <button
                                    onClick={() => handleExport('csv')}
                                    className="flex items-center justify-center py-2 px-4 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 transition-colors"
                                    aria-label="Export analysis as CSV file"
                                >
                                    <ExportIcon />
                                    <span className="ml-2">Export as CSV</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BudgetAnalyzer;