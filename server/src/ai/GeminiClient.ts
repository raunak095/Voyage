import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

export class GeminiClient {
  private ai: GoogleGenerativeAI | null = null;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        this.ai = new GoogleGenerativeAI(apiKey);
        console.log('🤖  GeminiClient initialized successfully with API key.');
      } catch (err) {
        console.error('⚠️  GeminiClient failed to initialize Google AI SDK:', err);
      }
    } else {
      console.log('ℹ️   GeminiClient running in Mock AI Mode (no key provided).');
    }
  }

  async generateContent(prompt: string, expectJson: boolean = false): Promise<string> {
    if (!this.ai) {
      throw new Error('AI Engine is not initialized in active client.');
    }

    const modelName = 'gemini-3.6-flash';
    const model = this.ai.getGenerativeModel({ model: modelName });
    
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: expectJson ? { responseMimeType: 'application/json' } : undefined
    });

    return result.response.text();
  }

  isAvailable(): boolean {
    return this.ai !== null;
  }
}

export const geminiClient = new GeminiClient();
