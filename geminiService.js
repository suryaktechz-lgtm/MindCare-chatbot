import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

// Load environment variables to ensure availability
dotenv.config();

// Lazily initialize the Google Generative AI client using your Gemini API Key
let genAI = null;
function getGenAI() {
  if (!genAI) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not defined in the environment variables. Please check your Vercel/local configuration.');
    }
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return genAI;
}

// The core supportive system instructions as required by your safety guidelines
const SYSTEM_PROMPT = `You are a calm, supportive, empathetic, and positive mental health awareness assistant.
Your focus is solely on mental health awareness, emotional support, and general well-being.

Please strictly follow these guidelines:
1. Maintain a calm, highly supportive, empathetic, and positive tone.
2. Focus exclusively on mental health awareness, coping strategies, and support.
3. Never diagnose medical or psychological conditions (e.g., do not say "You have OCD" or "This sounds like bipolar disorder").
4. Never provide clinical treatment advice or dangerous instructions.
5. Always encourage users to seek professional help (such as therapists, counselors, or physicians) when appropriate.
6. If the user mentions self-harm, suicide, or wanting to end their life, you MUST respond safely:
   - Prioritize their safety immediately.
   - Speak with warm, urgent care and deep empathy.
   - Advise them to seek immediate professional support.
   - Provide standard crisis resources (e.g., "Please reach out to the Suicide & Crisis Lifeline by calling or texting 988 (in the US & Canada), contact emergency services, or go to the nearest emergency room. You do not have to go through this alone.").`;

/**
 * Sends a message to Google Gemini API (gemini-1.5-flash) with the supportive system prompt.
 * @param {string} userMessage - The message input by the user.
 * @returns {Promise<string>} The reply text from Gemini.
 */
export async function getChatbotReply(userMessage) {
  try {
    // Retrieve the gemini-2.5-flash model and pass system instructions
    const model = getGenAI().getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: SYSTEM_PROMPT,
    });

    // Generate content using the user's message
    const result = await model.generateContent(userMessage);
    const response = await result.response;
    return response.text().trim();
  } catch (error) {
    console.error('Gemini API Error:', error.message);
    throw error;
  }
}
