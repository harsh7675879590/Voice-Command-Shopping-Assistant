# Voice Command Shopping Assistant

A voice-activated smart shopping list manager that allows you to add, remove, and manage items using natural language voice commands. 

## Tech Stack & Architecture

- **Frontend:** React (Vite) + Vanilla CSS Modules for a fast, minimal, and mobile-friendly interface without heavy CSS framework dependencies.
- **Voice Input:** Web Speech API (built into most modern browsers like Chrome, Edge, Safari) for free, zero-config transcription.
- **NLP (Dual-Mode):**
  - **Basic Mode (Deployed):** Uses a robust custom regex/keyword parser for instant, reliable intent extraction (add, remove, search) with zero backend dependency.
  - **Full Mode (Local):** Connects to a local Express backend wrapping **Ollama** (`llama3.2`) to handle ambiguous phrasing and generate smart suggestions using a local LLM.
- **State Management:** React state + `localStorage` for simple, serverless persistence.
- **Hosting:** Designed for one-click deployment on Vercel/Netlify.

## Important Note for Reviewers

> **The live URL provided runs in "Basic Mode".** 
> Since Ollama is a local/offline LLM, it cannot be reached by a publicly hosted frontend without setting up a dedicated cloud LLM endpoint. To ensure the live demo never breaks, the Vercel deployment relies on the rule-based parser, which handles standard commands flawlessly (e.g., "Add 2 bottles of milk", "Remove apples").
>
> To see the **Full Mode** (LLM-powered ambiguous parsing and smart suggestions), please follow the local setup instructions below or watch the demo recording in `DEMO.md`.

## Local Setup (Full Mode)

1. **Prerequisites:** 
   - Node.js (v18+)
   - [Ollama](https://ollama.com/) installed and running locally.
   - Pull a small model: `ollama run llama3.2`

2. **Start the Backend:**
   ```bash
   cd backend
   npm install
   node server.js
   ```
   *The backend will run on `http://localhost:3001`.*

3. **Start the Frontend:**
   ```bash
   cd frontend
   npm install
   # Create a .env.development file with: VITE_BACKEND_URL=http://localhost:3001
   echo VITE_BACKEND_URL=http://localhost:3001 > .env.development
   npm run dev
   ```
   *The frontend will run on `http://localhost:5173`.*

## Explicitly Deferred Features (Scope Management)
Given the 8-hour time constraint, the following features were simplified or deferred to focus on core functionality and robust architecture:
- **Multilingual Support:** The Web Speech API supports it, but the NLP/Regex parsers are currently English-only.
- **Seasonal Recommendations:** Real-world seasonal data APIs were omitted; the app relies on LLM inference (in full mode) or static fallback maps for suggestions.
- **Cloud Database:** `localStorage` is used instead of Firebase/Supabase to minimize setup complexity for the reviewer.
