# Demo & Approach

## 200-Word Approach Write-up

To deliver a robust voice-activated shopping assistant within an 8-hour constraint, I implemented a pragmatic **Dual-Mode Architecture** using React (Vite) and Node.js. 

The biggest challenge with local LLMs (like Ollama) is that they cannot be queried from a publicly deployed static frontend. To solve this, the application operates in two modes:
1. **Basic Mode:** The live Vercel deployment relies on the native Web Speech API for transcription and a custom Regex-based parser for intent extraction (Add/Remove/Search). This guarantees the reviewer experiences a flawless, zero-latency interface out of the box without configuring API keys or backend servers. State is securely managed via `localStorage`.
2. **Full Mode:** When run locally alongside the Express backend, the app seamlessly connects to Ollama (`llama3.2`). If the rule-based parser fails to understand an ambiguous command (e.g., "I'm making a cake, get me some flour"), the app gracefully falls back to the LLM to extract the structured JSON intent, demonstrating advanced AI integration capabilities safely.

This split architecture allowed me to meet all core requirements, prioritize UX and visual feedback, and showcase both traditional engineering and modern AI implementation without compromising deployment reliability.

## Full Mode Demo

*(Include link to a short Loom or YouTube unlisted video here showing the local backend running, Ollama parsing ambiguous commands, and smart suggestions popping up).*
