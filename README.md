# 🛒 VoiceCart - AI Shopping Assistant

[![React](https://img.shields.io/badge/React-19-blue.svg?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF.svg?logo=vite)](https://vitejs.dev/)
[![Express](https://img.shields.io/badge/Express.js-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Ollama](https://img.shields.io/badge/Ollama-Llama_3.2-white.svg?logo=ollama&logoColor=black)](https://ollama.com/)
[![Web Speech API](https://img.shields.io/badge/API-Web_Speech-yellow.svg)]()

<p align="center">
  <img src="./docs/dashboard-preview.png" alt="VoiceCart Dashboard UI" width="800"/>
</p>

VoiceCart is an industry-grade, voice-activated smart shopping list manager. It features a premium 2-panel dashboard UI that allows you to seamlessly add, remove, and manage items using natural language voice commands.

## ✨ Features

- **🎙️ Voice Recognition**: Zero-config, real-time transcription using the native Web Speech API.
- **🧠 Dual-Mode NLP Engine**: 
  - **Basic Mode**: Ultra-fast, offline regex-based intent parsing.
  - **AI Mode**: Local LLM-powered parsing via Ollama for complex, ambiguous phrases.
- **✨ Smart Suggestions**: Context-aware item suggestions based on your current cart.
- **🛍️ Complete Cart Management**: Quantity steppers, category grouping (with emojis), item checkboxes, and live search filtering.
- **🎨 Premium Dashboard UI**: Custom design system with CSS animations, responsive layouts, and interactive visual feedback (audio waveforms, pulsing buttons).

---

## 🏗️ Tech Stack

### Frontend
- **Framework**: React 19 (via Vite 5)
- **Styling**: Vanilla CSS with a custom Glassmorphism/Dark-theme design system.
- **State Management**: React Hooks (`useState`, `useCallback`, `useMemo`) + `localStorage` for serverless persistence.
- **Voice**: Native Browser `Web Speech API`.

### Backend (AI Mode)
- **Server**: Node.js + Express.
- **AI Engine**: Ollama running locally.
- **Model**: `llama3.2` (used for intent extraction and smart suggestions).

---

## 📐 Architecture Flow

The application utilizes a graceful degradation architecture. It defaults to an ultra-fast rule-based parser but seamlessly upgrades to a powerful LLM if the backend is reachable.

```mermaid
graph TD
    A[User speaks into Mic] -->|Web Speech API| B(Raw Transcript string)
    B --> C{Is LLM Backend Reachable?}
    
    C -->|No / Production| D[Rule-Based Parser]
    C -->|Yes / Local Dev| E[Ollama LLM Backend]
    
    D -->|Extract Intent| F[Structured JSON Intent]
    E -->|Extract Intent| F
    
    F -->|'add', 'remove', 'search'| G[Update React State]
    G --> H[(localStorage Persistence)]
    G --> I[Update UI Dashboard]
    
    I -.->|If item added| J{Fetch Suggestions}
    J -->|Basic Mode| K[Static Lookup Map]
    J -->|AI Mode| L[Ollama LLM Backend]
    K --> M[Render Suggestion Chips]
    L --> M
```

---

## 🚀 Local Setup (Full AI Mode)

To run the application with the full LLM-powered NLP engine:

### 1. Prerequisites
- **Node.js**: v18+ installed.
- **Ollama**: [Download and install Ollama](https://ollama.com/).
- **Model**: Pull the Llama 3.2 model by running:
  ```bash
  ollama run llama3.2
  ```

### 2. Start the Express Backend
The backend wraps the Ollama API and serves it to the frontend.
```bash
cd backend
npm install
npm start
```
*Server runs on `http://localhost:3001`*

### 3. Start the React Frontend
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`*

> **Note**: For the voice recognition to work, please open the application in **Google Chrome** or **Microsoft Edge**.

---

## 🌐 Production Deployment (Basic Mode)

The application is designed for zero-config deployment to platforms like Vercel or Netlify. 

> **Important Note for Reviewers:**
> When deployed to the cloud, the frontend runs purely in **Basic Mode** (rule-based parsing). This is because the local Ollama instance cannot be reached from the public internet without a dedicated cloud deployment. The rule-based engine flawlessly handles standard commands like *"Add 2 bottles of milk"* or *"Remove apples"*.

---
