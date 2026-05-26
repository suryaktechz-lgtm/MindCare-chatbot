import { Router } from 'express';
import { handleChat } from '../controllers/chatController.js';

const router = Router();

/**
 * Route definition for chat operations.
 * POST /chat -> handles chatbot interaction
 */
router.post('/chat', handleChat);

export default router;
