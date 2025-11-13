import React, { useState } from 'react';
import { getGenAIClient } from '../../services/genaiClient';
import { SearchIcon, SpinnerIcon, LinkIcon } from './Icons';

const renderMarkdown = (text) => {
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  const lines = html.split('\n');
  let inList = false;
  const processedLines = lines.map((line) => {
    const trimmedLine = line.trim();
    if (trimmedLine.startsWith('* ') || trimmedLine.startsWith('- ')) {
      const content = trimmedLine.substring(2);
      if (!inList) {
        inList = true;
        return `<ul class="fin-list">${`<li>${content}</li>`}`;
      }
      return `<li>${content}</li>`;
    }
    if (inList) {
      inList = false;
      return `</ul>${line}`;
    }
    return line;
  });

  let finalHtml = processedLines.join('\n');
  if (inList) finalHtml += '</ul>';
  finalHtml = finalHtml.replace(/\n/g, '<br />');
  finalHtml = finalHtml.replace(/<br \/>\s*<ul/g, '<ul');
  finalHtml = finalHtml.replace(/<\/ul>\s*<br \/>/g, '</ul>');

  return { __html: finalHtml };
};

const GroundedSearch = () => {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setIsLoading(true);
    setResponse(null);
    setError(null);

    try {
      const ai = getGenAIClient();
      const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Please provide a concise and well-formatted answer using markdown for the following query: ${query}`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });
      setResponse(result);
    } catch (err) {
      console.error('Grounded search error:', err);
      setError('Sorry, something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleSearch();
    }
  };

  const groundingChunks = response?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

  return (
    <div className="fin-card">
      <div className="fin-card-header">
        <div className="fin-card-title">
          <SearchIcon />
          <div>
            <h2>Grounded Research</h2>
            <p>Ask questions about scholarships or financial news.</p>
          </div>
        </div>
      </div>

      <div className="fin-search">
        <div className="fin-search-bar">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="e.g., latest fintech scholarships for Nigerian students"
            className="fin-input"
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={handleSearch}
            disabled={isLoading || !query.trim()}
            className="fin-button primary icon"
          >
            {isLoading ? <SpinnerIcon /> : <SearchIcon />}
          </button>
        </div>

        <div className="fin-search-result">
          {error && <p className="fin-error">{error}</p>}
          {response && (
            <div className="fin-answer">
              <div className="fin-answer-body" dangerouslySetInnerHTML={renderMarkdown(response.text)} />
              {groundingChunks.length > 0 && (
                <div className="fin-sources">
                  <h3>Sources</h3>
                  <ul>
                    {groundingChunks.map((chunk, index) =>
                      chunk.web ? (
                        <li key={`${chunk.web.uri}-${index}`}>
                          <LinkIcon />
                          <a href={chunk.web.uri} target="_blank" rel="noopener noreferrer">
                            {chunk.web.title}
                          </a>
                        </li>
                      ) : null,
                    )}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GroundedSearch;



