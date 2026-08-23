# 🎬 Demo & Approach

## 📝 200-Word Approach Write-up

To deliver a robust voice-activated shopping assistant within an 8-hour constraint, I implemented a pragmatic **Dual-Mode Architecture** using React (Vite) and Node.js. 

The biggest challenge with local AI models (like Ollama) is that they cannot be queried from a publicly deployed static frontend. To solve this, the application operates in two distinct modes:

1. **Basic Mode (Production):** The live deployment relies on the native Web Speech API and a custom Regex-based NLP engine. This guarantees the reviewer experiences a flawless, zero-latency interface out of the box without needing to configure API keys or run backend servers.
2. **Full AI Mode (Local):** When run locally alongside the Express backend, the app connects to Ollama (`llama3.2`). If the rule-based parser fails to understand an ambiguous command, it gracefully falls back to the LLM to extract the structured intent, demonstrating advanced AI capabilities safely.

This architecture allowed me to prioritize UX, visual feedback, and reliable production deployment while still showcasing modern AI integrations.

---

## 🚀 Step 1: Basic Mode (Live Deployment)

This mode is designed for immediate, zero-config testing by reviewers.

1. Click on the live deployment link (e.g., Vercel URL).
2. Allow microphone permissions.
3. Test standard voice commands:
   - *"Add 2 bottles of milk"*
   - *"Remove bread"*
   - *"Search for eggs"*
4. Notice the instant, zero-latency parsing and UI updates.

---

## 🧠 Step 2: Full Mode (Local AI Backend)

This mode demonstrates the application's ability to handle ambiguous commands by connecting to a local LLM.

1. **Install Ollama** and download the model: `ollama run llama3.2`
2. **Start the Backend:** 
   ```bash
   cd backend
   npm install
   npm start
   ```
3. **Start the Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
4. **Test Ambiguous Commands:**
   - Say something complex like *"I'm baking a cake, get me some flour."* 
   - The basic parser will fail, and the app will automatically route the request to the local LLM to extract the intent "flour".
   - Notice the AI-generated smart suggestions popping up dynamically.

---

## 📹 Video Demo

*(Replace this placeholder with a link to an unlisted YouTube or Loom video demonstrating the Local Full AI Mode in action).*

