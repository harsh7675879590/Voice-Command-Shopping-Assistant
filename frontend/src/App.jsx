import { useState, useEffect } from 'react';
import './App.css';
import VoiceButton from './components/VoiceButton';
import ShoppingList from './components/ShoppingList';
import { useSpeechRecognition } from './lib/speechRecognition';
import { parseWithRules } from './lib/intentParser';
import { tryLLMParse } from './lib/llmClient';
import { categorizeItem } from './lib/categorizer';

function App() {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('shopping-list');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [toastMessage, setToastMessage] = useState('');
  
  const { 
    isListening, 
    transcript, 
    error: speechError, 
    startListening, 
    stopListening,
    hasSupport
  } = useSpeechRecognition();

  // Persist to local storage
  useEffect(() => {
    localStorage.setItem('shopping-list', JSON.stringify(items));
  }, [items]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleCommand = async (text) => {
    if (!text) return;

    // 1. Fast-path rule based parsing
    let parsed = parseWithRules(text);
    
    // 2. Smart-path LLM parsing fallback (if rule parser fails)
    if (parsed.intent === 'unknown') {
      const llmResult = await tryLLMParse(text);
      if (llmResult) {
        parsed = llmResult;
      }
    }

    executeIntent(parsed, text);
  };

  const executeIntent = (parsed, rawText) => {
    switch (parsed.intent) {
      case 'add': {
        const category = categorizeItem(parsed.item);
        const newItem = {
          id: Date.now().toString(),
          name: parsed.item,
          quantity: parsed.quantity || 1,
          category: category,
          addedAt: Date.now()
        };
        
        setItems(prev => {
          // Check if item already exists
          const existing = prev.find(i => i.name.toLowerCase() === newItem.name.toLowerCase());
          if (existing) {
            return prev.map(i => i.id === existing.id 
              ? { ...i, quantity: i.quantity + newItem.quantity }
              : i
            );
          }
          return [...prev, newItem];
        });
        showToast(`Added ${newItem.quantity}x ${newItem.name}`);
        break;
      }
      
      case 'remove': {
        setItems(prev => {
          const itemToRemove = prev.find(i => i.name.toLowerCase().includes(parsed.item.toLowerCase()));
          if (itemToRemove) {
            showToast(`Removed ${itemToRemove.name}`);
            return prev.filter(i => i.id !== itemToRemove.id);
          }
          showToast(`Couldn't find ${parsed.item} to remove`);
          return prev;
        });
        break;
      }

      case 'search': {
        // Just show a toast for search in this basic version
        showToast(`Searching for: ${parsed.item}`);
        break;
      }
      
      default:
        showToast(`Didn't understand: "${rawText}"`);
    }
  };

  // Process transcript when listening stops
  useEffect(() => {
    if (!isListening && transcript) {
      handleCommand(transcript);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isListening, transcript]);

  const handleRemoveItem = (id) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  if (!hasSupport) {
    return (
      <div className="app">
        <div className="header">
          <h1>Shopping Assistant</h1>
          <p>Your browser doesn't support the Web Speech API.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="header">
        <h1>Shopping Assistant</h1>
        <p>Tap the mic and speak your command</p>
      </div>

      <div className="status">
        {speechError && <div className="listeningText">Microphone error: {speechError}</div>}
        {isListening ? (
          <div className="listeningText">Listening...</div>
        ) : transcript ? (
          <div className="transcript">"{transcript}"</div>
        ) : null}
      </div>

      <ShoppingList items={items} onRemoveItem={handleRemoveItem} />

      <VoiceButton 
        isListening={isListening} 
        onStart={startListening} 
        onStop={stopListening} 
      />

      {toastMessage && (
        <div className="toast">
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default App;
