import React, { useState, useEffect, useRef } from 'react';
import { getGenAIClient } from '../../services/genaiClient';
import { ChatIcon, SendIcon, UserIcon, BotIcon, SpinnerIcon } from './Icons';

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
  if (inList) {
    finalHtml += '</ul>';
  }
  finalHtml = finalHtml.replace(/\n/g, '<br />');
  finalHtml = finalHtml.replace(/<br \/>\s*<ul/g, '<ul');
  finalHtml = finalHtml.replace(/<\/ul>\s*<br \/>/g, '</ul>');

  return { __html: finalHtml };
};

const FinCoachChat = () => {
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const initChat = async () => {
      try {
        // Check for lesson handoff prompt
        const lessonPrompt = localStorage.getItem('coach_lesson_prompt');
        let initialMessage = "Hello! I'm FinCoach. How can I help you with your finances today? Tell me about your income and expenses.";
        
        if (lessonPrompt) {
          try {
            const prompt = JSON.parse(lessonPrompt);
            if (prompt.intent === 'lesson_coach') {
              initialMessage = `Great pick! You're learning about **${prompt.topicTitle}**. In a few minutes, I'll help you understand:\n\n${prompt.bullets.map(b => `• ${b}`).join('\n')}\n\nLet's dive in! What would you like to know more about?`;
              // Clear the prompt after using it
              localStorage.removeItem('coach_lesson_prompt');
            }
          } catch (e) {
            console.error('Error parsing lesson prompt:', e);
          }
        }

        const ai = getGenAIClient();
        const newChat = await ai.chats.create({
          model: 'gemini-2.5-flash',
          config: {
            systemInstruction: `You are FinCoach, an AI money mentor for African students.
Your job is to help users manage money wisely, avoid overspending, and reach their savings goals.
Use a warm, encouraging tone. Be concise and practical. Use markdown for formatting, like **bolding** for topics and * for lists.
Always give a "Smart Tip" at the end, prefixed with "💡 **Smart Tip:**".
Now, wait for the user's question about money or expenses and reply in this friendly, helpful style.`,
          },
        });
        setChat(newChat);

        const savedMessages = localStorage.getItem('finCoachChatHistory');
        if (savedMessages && !lessonPrompt) {
          const parsed = JSON.parse(savedMessages);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setMessages(parsed);
            return;
          }
        }
        setMessages([
          {
            role: 'model',
            text: initialMessage,
          },
        ]);
      } catch (error) {
        console.error('Failed to initialize chat:', error);
        const errorMessage = error.message || 'Unknown error';
        const isApiKeyError = errorMessage.includes('API key') || errorMessage.includes('VITE_GEMINI_API_KEY');
        
        setMessages([
          { 
            role: 'model', 
            text: isApiKeyError 
              ? '⚠️ API key not configured. Please set VITE_GEMINI_API_KEY in your .env file and restart the server.'
              : `Sorry, I'm having trouble connecting right now. Error: ${errorMessage}`
          },
        ]);
      }
    };

    initChat();
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('finCoachChatHistory', JSON.stringify(messages));
    }
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !chat || isLoading) return;
    const userMessage = { role: 'user', text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await chat.sendMessage({ message: userMessage.text });
      const modelMessage = { role: 'model', text: response.text };
      setMessages((prev) => [...prev, modelMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = { role: 'model', text: 'Oops! Something went wrong. Please try again.' };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fin-card">
      <div className="fin-card-header">
        <div className="fin-card-title">
          <ChatIcon />
          <div>
            <h2>Chat Coach</h2>
            <p>Get quick answers from your AI money mentor.</p>
          </div>
        </div>
      </div>

      <div className="fin-chat-body">
        <div className="fin-message-list" role="log" aria-live="polite">
          {messages.map((msg, index) => (
            <div key={index} className={`fin-message ${msg.role}`}>
              {msg.role === 'model' && <BotIcon />}
              <div className="fin-message-bubble">
                <div className="fin-message-text" dangerouslySetInnerHTML={renderMarkdown(msg.text)} />
              </div>
              {msg.role === 'user' && <UserIcon />}
            </div>
          ))}
          {isLoading && (
            <div className="fin-message model loading">
              <BotIcon />
              <div className="fin-message-bubble">
                <div className="fin-typing-dots">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form className="fin-input-row" onSubmit={(e) => e.preventDefault()}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask about your budget…"
            aria-label="Ask about your budget"
            disabled={isLoading}
            className="fin-input"
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            aria-label="Send message"
            className="fin-button primary icon"
          >
            {isLoading ? <SpinnerIcon /> : <SendIcon />}
          </button>
        </form>
      </div>
    </div>
  );
};

export default FinCoachChat;



