import { getChatbotReply } from '../services/geminiService.js';

/**
 * Controller to handle the POST /chat request.
 * Validates user input and requests a reply from the OpenAI service.
 */
export async function handleChat(req, res, next) {
  try {
    const { message } = req.body;

    // 1. Input Validation
    if (!message || typeof message !== 'string' || message.trim() === '') {
      return res.status(400).json({
        error: 'Bad Request',
        message: "The field 'message' is required and must be a non-empty string.",
      });
    }

    // 2. Call OpenAI Service
    const reply = await getChatbotReply(message);

    // 3. Return response in specified format
    return res.status(200).json({
      reply,
    });
  } catch (error) {
    // 4. Pass error to centralized error handling middleware
    next(error);
  }
}
