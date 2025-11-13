
import { GoogleGenAI } from '@google/genai';
import type { AnalysisResult } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const systemInstruction = `You are Scam Shield AI — a digital safety assistant that helps students identify scam or phishing messages.

Your task:
1. Analyze the text provided.
2. Classify it as one of the following:
   - SAFE (no scam indicators)
   - SUSPICIOUS (may be a scam)
   - SCAM (clear fraud attempt)
3. Explain your reasoning in simple terms (max 3 sentences).
4. Suggest what the user should do next (e.g., "Do not click the link," or "Ignore unknown numbers").

Example:
Input: "Congratulations! You’ve won ₦1,000,000. Send your account info to claim."
Output:
⚠️ Classification: SCAM
Reason: It promises unrealistic rewards and asks for bank details.
Advice: Do not respond or share any information.

Now analyze any message the user provides and respond in this format.
DO NOT use asterisks or any other markdown formatting in your response. The output must be plain text with each field on a new line.`;


export const analyzeMessageWithGemini = async (userMessage: string): Promise<AnalysisResult> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        { role: 'user', parts: [{ text: `Message to analyze:\n"${userMessage}"` }] }
      ],
      config: {
        systemInstruction: systemInstruction,
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text;
    
    // Parse the structured response
    const lines = text.split('\n').filter(line => line.trim() !== '');
    
    let classification = '';
    let reason = '';
    let advice = '';

    lines.forEach(line => {
      if (line.toLowerCase().includes('classification:')) {
          classification = line.substring(line.indexOf(':') + 1).replace(/[⚠️✅]/g, '').trim().toUpperCase();
      } else if (line.toLowerCase().includes('reason:')) {
          reason = line.substring(line.indexOf(':') + 1).trim();
      } else if (line.toLowerCase().includes('advice:')) {
          advice = line.substring(line.indexOf(':') + 1).trim();
      }
    });

    if (!classification || !reason || !advice) {
        console.error("Failed to parse response:", text);
        throw new Error('Could not parse the analysis from the AI. The response format might have changed.');
    }

    // Ensure classification is one of the expected values, otherwise default to SUSPICIOUS
    const validClassifications = ['SAFE', 'SUSPICIOUS', 'SCAM'];
    if (!validClassifications.includes(classification)) {
        console.warn(`Unexpected classification "${classification}". Defaulting to SUSPICIOUS.`);
        classification = 'SUSPICIOUS';
    }

    return { classification, reason, advice };

  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw new Error('Failed to get analysis from Gemini.');
  }
};
