import { useState, useEffect, useCallback, useMemo } from 'react';
import './index.css';
import { useSpeechRecognition } from './lib/speechRecognition';
import { parseWithRules } from './lib/intentParser';
import { tryLLMParse, tryLLMSuggest } from './lib/llmClient';
import { categorizeItem } from './lib/categorizer';
import { getStaticSuggestions } from './lib/suggestions';

const CAT_EMOJI = {
  'Produce': '🥬', 'Dairy': '🥛', 'Bakery': '🍞',
  'Meat': '🥩', 'Pantry': '🫙', 'Snacks': '🍿', 'Other': '📦'
};

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('shopping-list');
    return saved ? JSON.parse(saved) : [];
  });
  const [checked, setChecked] = useState(() => {
    const saved = localStorage.getItem('shopping-checked');
    return saved ? JSON.parse(saved) : [];
  });
  const [toast, setToast] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [isLLMAvailable, setIsLLMAvailable] = useState(false);
  const [manualInput, setManualInput] = useState('');
  
  // Animation states
  const [enteringItems, setEnteringItems] = useState([]);
  const [removingItems, setRemovingItems] = useState([]);

  const {
    isListening, transcript, error: speechError,
    startListening, stopListening, hasSupport
  } = useSpeechRecognition();

  useEffect(() => { localStorage.setItem('shopping-list', JSON.stringify(items)); }, [items]);
  useEffect(() => { localStorage.setItem('shopping-checked', JSON.stringify(checked)); }, [checked]);
  useEffect(() => { localStorage.setItem('theme', theme); }, [theme]);

  useEffect(() => {
    const url = import.meta.env.VITE_BACKEND_URL;
    if (!url) return;
    fetch(`${url}/health`, { signal: AbortSignal.timeout(2000) })
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d?.status === 'ok') setIsLLMAvailable(true); })
      .catch(() => {});
  }, []);

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const fetchSuggestions = useCallback(async (itemName) => {
    if (isLLMAvailable) {
      const r = await tryLLMSuggest(items.map(i => i.name), itemName);
      if (r?.suggestions?.length) { setSuggestions(r.suggestions); return; }
    }
    const s = getStaticSuggestions(itemName);
    setSuggestions(s.length ? s : []);
  }, [isLLMAvailable, items]);

  const handleCommand = useCallback(async (text) => {
    if (!text) return;
    let parsed = parseWithRules(text);
    if (parsed.intent === 'unknown' && isLLMAvailable) {
      const r = await tryLLMParse(text);
      if (r && r.intent !== 'unknown') parsed = r;
    }
    executeIntent(parsed, text);
  }, [isLLMAvailable, items]); // Include items in dependencies to avoid stale closures

  const executeIntent = (parsed, rawText) => {
    switch (parsed.intent) {
      case 'add': {
        const category = categorizeItem(parsed.item);
        const newItem = { id: Date.now().toString(), name: parsed.item, quantity: parsed.quantity || 1, category, addedAt: Date.now() };
        
        setEnteringItems(prev => [...prev, newItem.id]);
        setItems(prev => {
          const existing = prev.find(i => i.name.toLowerCase() === newItem.name.toLowerCase());
          if (existing) return prev.map(i => i.id === existing.id ? { ...i, quantity: i.quantity + newItem.quantity } : i);
          return [...prev, newItem];
        });
        
        setTimeout(() => setEnteringItems(prev => prev.filter(id => id !== newItem.id)), 300);
        showToast(`✓ Added ${newItem.quantity}× ${newItem.name}`);
        fetchSuggestions(newItem.name);
        break;
      }
      case 'remove': {
        const found = items.find(i => i.name.toLowerCase().includes(parsed.item.toLowerCase()));
        if (found) {
          handleRemoveItem(found.id);
          showToast(`✓ Removed ${found.name}`);
        } else {
          showToast(`Not found: "${parsed.item}"`, 'error');
        }
        setSuggestions([]);
        break;
      }
      case 'search': {
        const found = items.filter(i => i.name.toLowerCase().includes(parsed.item.toLowerCase()));
        showToast(found.length ? `Found ${found.length} match${found.length > 1 ? 'es' : ''}` : `No matches`, found.length ? 'success' : 'error');
        break;
      }
      default: showToast(`Didn't understand: "${rawText}"`, 'error');
    }
  };

  useEffect(() => { if (!isListening && transcript) handleCommand(transcript); }, [isListening, transcript]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    handleCommand(manualInput);
    setManualInput('');
  };

  const toggleCheck = (id) => setChecked(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  
  const handleRemoveItem = (id) => {
    setRemovingItems(prev => [...prev, id]);
    setTimeout(() => {
      setItems(prev => prev.filter(i => i.id !== id));
      setChecked(prev => prev.filter(i => i !== id));
      setRemovingItems(prev => prev.filter(rid => rid !== id));
    }, 220); // wait for animation
  };

  const handleClearAll = () => { setItems([]); setSuggestions([]); setChecked([]); showToast('Cart cleared'); };
  const handleAddSuggestion = (name) => {
    const category = categorizeItem(name);
    const newItem = { id: Date.now().toString(), name, quantity: 1, category, addedAt: Date.now() };
    setEnteringItems(prev => [...prev, newItem.id]);
    setItems(prev => [...prev, newItem]);
    setTimeout(() => setEnteringItems(prev => prev.filter(id => id !== newItem.id)), 300);
    setSuggestions(prev => prev.filter(s => s !== name));
    showToast(`✓ Added ${name}`);
  };

  const grouped = useMemo(() => {
    const g = {};
    items.forEach(i => { const c = i.category || 'Other'; if (!g[c]) g[c] = []; g[c].push(i); });
    return Object.entries(g).sort(([a], [b]) => a === 'Other' ? 1 : b === 'Other' ? -1 : a.localeCompare(b));
  }, [items]);

  const totalUnits = items.reduce((s, i) => s + i.quantity, 0);
  const checkedCount = checked.filter(id => items.find(i => i.id === id)).length;
  const progressPercent = items.length ? (checkedCount / items.length) * 100 : 0;

  if (!hasSupport) {
    return (
      <div className="va-app" data-theme={theme} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div style={{ maxWidth: 400, textAlign: 'center', background: 'var(--surface)', padding: '40px 32px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🌐</div>
          <h1 style={{ fontFamily: 'var(--font-display)', margin: '0 0 12px', fontSize: 24, color: 'var(--ink)' }}>Browser Not Supported</h1>
          <p style={{ color: 'var(--muted)', fontSize: 15, lineHeight: 1.5, margin: 0 }}>
            Voice Cart relies on the native Web Speech API, which is currently disabled or unsupported in your browser. 
            <br/><br/>
            For the best experience, please open this app in <strong>Google Chrome</strong> or <strong>Safari</strong>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="va-app" data-theme={theme}>
      {/* Header */}
      <header className="va-header">
        <div className="va-header-top">
          <div className="va-brand">
            <h1 className="va-logo">Voice Cart</h1>
            <div className="va-progress-track">
              <div className="va-progress-fill" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>
          <div className="va-header-actions">
            <span className="va-count">{items.length} item{items.length !== 1 ? 's' : ''}</span>
            <button 
              className="va-theme-toggle" 
              onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')}
              aria-label="Toggle theme"
            >
              {theme === 'light' ? '☾' : '☼'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <div className="va-body">
        
        {/* Left Stage / Top on Mobile */}
        <div className="va-stage">
          <button className={`va-mic ${isListening ? 'is-listening' : ''}`}
            onClick={isListening ? stopListening : startListening}>
            <span className="va-ring va-ring-1"></span>
            <span className="va-ring va-ring-2"></span>
            <svg className="va-mic-icon" width="28" height="28" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>
            </svg>
          </button>

          <p className="va-hint">
            {isListening ? (
              <span className="va-dots">Listening <span></span><span></span><span></span></span>
            ) : speechError ? `⚠ ${speechError}` : 'Tap the mic to add items'}
          </p>

          {!isListening && transcript && (
            <div className="va-receipt">"{transcript}"</div>
          )}

          <form className="va-manual" onSubmit={handleManualSubmit}>
            <input 
              type="text" 
              placeholder="Or type command..." 
              value={manualInput} 
              onChange={e => setManualInput(e.target.value)} 
            />
            <button type="submit">→</button>
          </form>

          {/* Quick Commands & Suggestions in Sidebar on Desktop */}
          <div className="va-section">
            <div className="va-section-title">Quick Commands</div>
            <div className="va-chips">
              {['"Add milk"', '"Buy 3 eggs"', '"Remove bread"'].map(cmd => (
                <span key={cmd} className="va-chip" onClick={() => handleCommand(cmd.replace(/"/g, ''))}>{cmd}</span>
              ))}
            </div>
          </div>

          {suggestions.length > 0 && (
            <div className="va-section">
              <div className="va-section-title">
                {isLLMAvailable ? '✨ AI Suggestions' : '💡 Suggestions'}
              </div>
              <div className="va-chips">
                {suggestions.map(s => (
                  <button key={s} className="va-chip" style={{color: 'var(--citrus-ink)', borderColor: 'var(--citrus)', background: 'var(--citrus-soft)'}} onClick={() => handleAddSuggestion(s)}>+ {s}</button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right List / Bottom on Mobile */}
        <div className="va-list">
          <div className="va-list-header">
            <h2 className="va-list-title">Shopping List</h2>
            {items.length > 0 && (
              <button className="va-clear" onClick={handleClearAll}>Clear all</button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="va-empty">
              <div className="va-empty-icon">🛒</div>
              <p>Your list is empty</p>
              <span>Use the voice assistant to add items.</span>
            </div>
          ) : (
            <>
              {grouped.map(([category, catItems]) => (
                <div key={category} className="va-category">
                  <div className="va-category-title">
                    <span>{CAT_EMOJI[category] || '📦'}</span> {category}
                  </div>
                  <ul>
                    {catItems.map(item => {
                      const isDone = checked.includes(item.id);
                      const isEntering = enteringItems.includes(item.id);
                      const isRemoving = removingItems.includes(item.id);
                      
                      return (
                        <li key={item.id} className={`va-item ${isDone ? 'is-done' : ''} ${isEntering ? 'is-entering' : ''} ${isRemoving ? 'is-removing' : ''}`}>
                          <button className="va-checkbox" onClick={() => toggleCheck(item.id)}>
                            {isDone && (
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12"/>
                              </svg>
                            )}
                          </button>
                          <span className="va-item-name">{item.name}</span>
                          <span className="va-item-qty">×{item.quantity}</span>
                          <button className="va-item-remove" onClick={() => handleRemoveItem(item.id)}>×</button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}

              {/* Preserved Cart Summary Section */}
              <div className="va-summary">
                <div className="va-summary-row">
                  <span>Items</span>
                  <strong>{items.length}</strong>
                </div>
                <div className="va-summary-row">
                  <span>Total units</span>
                  <strong>{totalUnits}</strong>
                </div>
                <div className="va-summary-row va-summary-total">
                  <span>Remaining</span>
                  <strong>{items.length - checkedCount} items</strong>
                </div>
                <button className="va-checkout-btn">
                  🛍️ Done Shopping
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`va-toast ${toast.type === 'error' ? 'va-toast-error' : 'va-toast-success'}`}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}

export default App;
