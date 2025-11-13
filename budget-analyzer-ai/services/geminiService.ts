import { GoogleGenAI, GenerateContentResponse, Modality } from "@google/genai";
import { Expense, ResearchResult, GroundingMetadata } from '../types';

let ai: GoogleGenAI | null = null;

const getAI = () => {
  if (!ai) {
    if (!process.env.API_KEY) {
      throw new Error("API_KEY environment variable not set");
    }
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return ai;
};

const PROMPT_TEMPLATE = `
You are a Budget Analyzer AI.
Your job is to review a user’s income and expenses, summarize how their money is used, and give advice to improve savings.

Respond with:
1. Spending summary (percentages)
2. Problem areas
3. 2 actionable tips

Format output neatly with emojis. Do not use markdown formatting such as asterisks.

Example Input:
Income: {currency}60,000
Expenses:
- Food: {currency}20,000
- Transport: {currency}10,000
- Data/Internet: {currency}8,000
- Entertainment: {currency}12,000
- Savings: {currency}10,000

Example Output:
📊 Spending Summary
- Food: 33%
- Transport: 17%
- Data: 13%
- Entertainment: 20%
- Savings: 17%

⚠️ Problem Areas
You’re spending a lot on entertainment compared to savings.

💡 Actionable Tips
1. Try reducing entertainment to {currency}8,000 and move {currency}4,000 into savings.
2. Set an automatic weekly budget alert.

Now, analyze the user’s income and expenses when provided in this format.

---
USER DATA:
Income: {currency}{income}
Expenses:
{expenses}
`;

export const analyzeBudget = async (income: number, expenses: Expense[], currency: string): Promise<string> => {
  const expensesString = expenses
    .map(e => `- ${e.name}: ${currency}${e.amount}`)
    .join('\n');
  
  const prompt = PROMPT_TEMPLATE
    .replace('{income}', String(income))
    .replace('{expenses}', expensesString)
    .replace(/{currency}/g, currency);

  const response: GenerateContentResponse = await getAI().models.generateContent({
    model: 'gemini-2.5-pro',
    contents: prompt,
  });

  return response.text;
};


export const researchSavingsTips = async (query: string): Promise<ResearchResult> => {
  const response: GenerateContentResponse = await getAI().models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Based on a user's budget analysis, find some relevant, up-to-date savings tips. Format the response as a simple list or paragraphs. Do not use markdown formatting such as asterisks. Query: "${query}"`,
    config: {
      tools: [{googleSearch: {}}],
    },
  });

  const groundingMetadata = response.candidates?.[0]?.groundingMetadata as GroundingMetadata | undefined;

  return {
    text: response.text,
    sources: groundingMetadata?.groundingChunks || []
  };
};

export const textToSpeech = async (text: string): Promise<string> => {
    const response = await getAI().models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Read the following budget analysis clearly and in a helpful tone: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
        throw new Error("No audio data received from API.");
    }
    return base64Audio;
}

// Audio decoding utilities
function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function playAudio(base64Audio: string, audioContext: AudioContext): Promise<void> {
    const decodedBytes = decode(base64Audio);
    
    const dataInt16 = new Int16Array(decodedBytes.buffer);
    const frameCount = dataInt16.length / 1; // numChannels = 1
    const buffer = audioContext.createBuffer(1, frameCount, 24000); // sampleRate = 24000
    const channelData = buffer.getChannelData(0);

    for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i] / 32768.0;
    }

    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    source.start();
}