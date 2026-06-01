# Aura — Empathetic Mental Well-being Chatbot

Aura is a calm, supportive, and positive mental health awareness assistant designed to help users pause, reflect, and learn wellness and coping strategies. It is powered by Google Gemini AI (using the `gemini-2.5-flash` model) and consists of a Node.js/Express backend that serves a premium, glassmorphism-themed frontend interface.

## Project Structure

```text
chatbot_backend/
├── api/
│   └── index.js          # Vercel serverless function entrypoint
├── controllers/
│   └── chatController.js # Handles input validation and API communication
├── public/
│   ├── index.html        # Main frontend user interface
│   ├── app.js            # Frontend logic (typewriter emulation, dynamic endpoints)
│   └── style.css         # Styling, glassmorphic UI, responsive layouts
├── routes/
│   └── chatRoutes.js     # Router mapping the /chat endpoint
├── services/
│   └── geminiService.js   # Gemini API integration and custom empathetic system prompt
├── package.json          # Project dependencies and script runner
├── vercel.json           # Vercel rewrites and routing config
└── server.js             # Express application & local startup configuration
```

## Features

- **Empathetic AI Responses**: Custom-tailored system prompt instructions focusing on supportive mental health dialogue.
- **Crisis Support Drawer**: Standardized helpline details (988 Lifeline, Crisis Text Line) accessible at any time.
- **Premium Fluid Interface**: Styled with curated dark theme palettes, glassmorphism containers, background gradients, and micro-animations.
- **Empathetic Typewriter Emulator**: Simulates realistic typing speeds to present advice calmly.
- **Unified Service Architecture**: The Node/Express server serves the static frontend directly, avoiding any CORS configurations.

---

## Local Development Setup

To run the application locally on your machine:

1. Navigate to the `chatbot_backend` directory:
   ```bash
   cd Sanjay/chatbot_backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `chatbot_backend` directory and add your Gemini API Key:
   ```env
   PORT=5000
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
4. Start the application:
   ```bash
   npm start
   ```
5. Open your browser and navigate to `http://localhost:5000`.

---

## Deployment to Vercel (No Credit Card Required)

This project is optimized to run on **Vercel's free hobby tier**. 

You can deploy it directly from your computer in seconds using the **Vercel CLI**:

1. Open a terminal in the `chatbot_backend` directory.
2. Run the deployment command:
   ```bash
   npx vercel --prod
   ```
3. Vercel will ask you to log in (via browser) and set up the project. You can press `Enter` to accept all the default prompts.
4. Set up your environment variable in Vercel:
   ```bash
   npx vercel env add GEMINI_API_KEY
   ```
   *Enter your Gemini API key when prompted.*
5. Run `npx vercel --prod` once more to apply the environment variable. It will give you a public, shareable URL!
