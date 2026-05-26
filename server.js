import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import chatRoutes from './routes/chatRoutes.js';

// 1. Initialize environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// 2. Register Middleware
app.use(cors()); // Allow requests from all origins (frontend apps)
app.use(express.json()); // Automatically parse JSON bodies

// 3. Mount Routes
// Chat routes are mounted at root so that POST /chat works as requested.
app.use('/', chatRoutes);

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// Optional health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    message: 'Welcome to the Mental Health Awareness Chatbot API!',
    status: 'Running',
  });
});

// 4. Centralized Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err);

  // Send structured, beginner-friendly JSON error to client
  res.status(err.status || 500).json({
    error: err.name || 'InternalServerError',
    message: err.message || 'An unexpected error occurred on the server.',
  });
});

// 5. Start Server
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`  Mental Health Chatbot Backend is now active!     `);
  console.log(`  Server URL: http://localhost:${PORT}             `);
  console.log(`  Mode: Development                                `);
  console.log(`==================================================`);
});
