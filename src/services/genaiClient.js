import { GoogleGenAI } from '@google/genai';

let client = null;

export function getGenAIClient() {
  if (client) return client;

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey || apiKey === 'undefined' || apiKey.trim() === '') {
    console.error('API Key check:', {
      hasKey: !!apiKey,
      keyValue: apiKey ? `${apiKey.substring(0, 10)}...` : 'undefined',
      allEnv: Object.keys(import.meta.env).filter(k => k.includes('GEMINI') || k.includes('API'))
    });
    throw new Error('Missing Gemini API key. Set VITE_GEMINI_API_KEY in your .env file and restart the dev server.');
  }

  try {
    client = new GoogleGenAI({ apiKey });
    return client;
  } catch (error) {
    console.error('Failed to create Gemini client:', error);
    throw new Error(`Failed to initialize Gemini client: ${error.message}`);
  }
}

export function resetGenAIClient() {
  client = null;
}


