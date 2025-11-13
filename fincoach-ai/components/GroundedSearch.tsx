import React, { useState } from 'react';
import { GoogleGenAI, GenerateContentResponse } from '@google/genai';
import { SearchIcon, SpinnerIcon, LinkIcon } from './Icons';

interface GroundingChunk {
    web?: {
        uri: string;
        title: string;
    };
}

// Renders markdown content with basic support for bold and unordered lists.
const renderMarkdown = (text: string) => {
    let html = text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    
    // **bold** -> <strong>bold</strong>
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Process lines for lists
    const lines = html.split('\n');
    let inList = false;
    const processedLines = lines.map(line => {
        const trimmedLine = line.trim();
        if (trimmedLine.startsWith('* ') || trimmedLine.startsWith('- ')) {
            const content = trimmedLine.substring(2);
            if (!inList) {
                inList = true;
                return `<ul class="list-disc list-inside my-2 space-y-1">${`<li>${content}</li>`}`;
            }
            return `<li>${content}</li>`;
        } else {
            if (inList) {
                inList = false;
                return `</ul>${line}`;
            }
            return line;
        }
    });
    
    let finalHtml = processedLines.join('\n');
    if (inList) {
        finalHtml += '</ul>';
    }
    
    finalHtml = finalHtml.replace(/\n/g, '<br />');
    finalHtml = finalHtml.replace(/<br \/>\s*<ul/g, '<ul');
    finalHtml = finalHtml.replace(/<\/ul>\s*<br \/>/g, '</ul>');

    return { __html: finalHtml };
};


const GroundedSearch: React.FC = () => {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [response, setResponse] = useState<GenerateContentResponse | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleSearch = async () => {
        if (!query.trim()) return;
        setIsLoading(true);
        setResponse(null);
        setError(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const result = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Please provide a concise and well-formatted answer using markdown for the following query: ${query}`,
                config: {
                    tools: [{ googleSearch: {} }],
                },
            });
            setResponse(result);
        } catch (err) {
            console.error("Grounded search error:", err);
            setError("Sorry, something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    const groundingChunks: GroundingChunk[] = response?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    return (
        <div className="p-4 flex flex-col items-center">
            <h2 className="text-xl font-semibold mb-2 text-center">Financial Research Assistant</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm text-center max-w-md">
                Ask questions about recent financial news, scholarships, or market trends. Powered by Google Search for up-to-date answers.
            </p>
            <div className="w-full max-w-2xl relative mb-6">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="e.g., Latest fintech scholarships for Nigerian students"
                    className="w-full py-3 pl-4 pr-12 text-sm bg-gray-100 dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    disabled={isLoading}
                />
                <button
                    onClick={handleSearch}
                    disabled={isLoading || !query.trim()}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-emerald-500 text-white hover:bg-emerald-600 disabled:bg-gray-400 transition-colors"
                >
                    {isLoading ? <SpinnerIcon /> : <SearchIcon />}
                </button>
            </div>

            <div className="w-full max-w-2xl">
                {error && <p className="text-red-500 text-center">{error}</p>}
                {response && (
                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg shadow">
                        <div className="text-gray-800 dark:text-gray-200" dangerouslySetInnerHTML={renderMarkdown(response.text)} />
                        
                        {groundingChunks.length > 0 && (
                            <div className="mt-4 border-t border-gray-200 dark:border-gray-600 pt-3">
                                <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-2">Sources:</h3>
                                <ul className="space-y-1">
                                    {groundingChunks.map((chunk, index) => chunk.web && (
                                        <li key={index} className="flex items-start">
                                            <LinkIcon className="flex-shrink-0 mt-1 mr-2"/>
                                            <a href={chunk.web.uri} target="_blank" rel="noopener noreferrer" className="text-emerald-600 dark:text-emerald-400 hover:underline text-xs">
                                                {chunk.web.title}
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

export default GroundedSearch;