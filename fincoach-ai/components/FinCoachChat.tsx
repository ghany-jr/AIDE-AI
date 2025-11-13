import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { SendIcon, UserIcon, BotIcon, SpinnerIcon } from './Icons';

interface Message {
  role: 'user' | 'model';
  text: string;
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


const FinCoachChat: React.FC = () => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initChat = () => {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        const newChat = ai.chats.create({
          model: 'gemini-2.5-flash',
          config: {
            systemInstruction: `You are FinCoach, an AI money mentor for African students.
Your job is to help users manage money wisely, avoid overspending, and reach their savings goals.
Use a warm, encouraging tone. Be concise and practical. Use markdown for formatting, like **bolding** for topics and * for lists.
Context:
- The user’s monthly income and expenses will be provided.
- Respond with clear advice in plain language.
- Always give a "Smart Tip" at the end, prefixed with "💡 **Smart Tip:**".
Example interactions:
User: I earn ₦50,000 a month and spent ₦35,000 already.
AI: You’ve used about **70%** of your income. Try to keep the rest for essentials only.
💡 **Smart Tip:** Next month, set a weekly limit of ₦12,500 — it’ll help you stay on track.
User: Can I afford to buy a ₦10,000 shoe this week?
AI: If you’ve already spent ₦35,000 out of ₦50,000, buying the shoe leaves you with just ₦5,000. That’s risky.
💡 **Smart Tip:** Wait until next month — your future self will thank you.
Now, wait for the user’s question about money or expenses and reply in this friendly, helpful style.`,
          },
        });
        setChat(newChat);
        const savedMessages = localStorage.getItem('finCoachChatHistory');
        if (savedMessages && JSON.parse(savedMessages).length > 0) {
            setMessages(JSON.parse(savedMessages));
        } else {
            setMessages([{
                role: 'model',
                text: "Hello! I'm FinCoach. How can I help you with your finances today? Tell me about your income and expenses."
            }]);
        }
      } catch (error) {
        console.error("Failed to initialize chat:", error);
        setMessages([{ role: 'model', text: 'Sorry, I am unable to connect right now. Please check your API key.' }]);
      }
    };
    initChat();
  }, []);

  // Save messages to local storage whenever they change
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('finCoachChatHistory', JSON.stringify(messages));
    }
  }, [messages]);


  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !chat || isLoading) return;
    const userMessage: Message = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await chat.sendMessage({ message: input });
      const modelMessage: Message = { role: 'model', text: response.text };
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage: Message = { role: 'model', text: 'Oops! Something went wrong. Please try again.' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full max-h-[70vh]">
      <div
        className="flex-grow overflow-y-auto p-4 space-y-4"
        role="log"
        aria-live="polite"
      >
        {messages.map((msg, index) => (
          <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end animate-slide-in-right' : 'animate-slide-in-left'}`}>
            {msg.role === 'model' && <BotIcon />}
            <div className={`max-w-md p-3 rounded-2xl ${
                msg.role === 'user' 
                  ? 'bg-emerald-500 text-white rounded-br-none' 
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-none'
              }`}>
               <div className="text-sm" dangerouslySetInnerHTML={renderMarkdown(msg.text)} />
            </div>
            {msg.role === 'user' && <UserIcon />}
          </div>
        ))}
        {isLoading && (
          <div className="flex items-start gap-3 animate-slide-in-left">
            <BotIcon />
            <div className="max-w-md p-3 rounded-2xl bg-gray-200 dark:bg-gray-700 flex items-center space-x-1.5">
              <div className="w-2 h-2 bg-gray-400 rounded-full dot-1"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full dot-2"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full dot-3"></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask about your budget..."
            aria-label="Ask about your budget"
            className="w-full py-3 pl-4 pr-12 text-sm bg-gray-100 dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            aria-label="Send message"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-emerald-500 text-white hover:bg-emerald-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            <SendIcon />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FinCoachChat;