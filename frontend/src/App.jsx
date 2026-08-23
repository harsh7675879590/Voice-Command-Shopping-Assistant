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

const ITEM_ICONS = {
  'milk': '🥛', 'cheese': '🧀', 'butter': '🧈', 'yogurt': '🫙', 'egg': '🥚', 'eggs': '🥚',
  'apple': '🍎', 'apples': '🍎', 'banana': '🍌', 'bananas': '🍌', 'carrot': '🥕', 'carrots': '🥕',
  'onion': '🧅', 'onions': '🧅', 'potato': '🥔', 'potatoes': '🥔', 'tomato': '🍅', 'tomatoes': '🍅',
  'lettuce': '🥬', 'bread': '🍞', 'cake': '🎂', 'chicken': '🍗', 'beef': '🥩', 'fish': '🐟',
  'rice': '🍚', 'pasta': '🍝', 'flour': '🌾', 'sugar': '🍬', 'oil': '🫒',
  'chips': '🍟', 'cookie': '🍪', 'cookies': '🍪', 'chocolate': '🍫',
  'coffee': '☕', 'tea': '🍵', 'water': '💧', 'juice': '🧃',
};

function getItemIcon(name) {
  const n = name.toLowerCase().trim();
  if (ITEM_ICONS[n]) return ITEM_ICONS[n];
  for (const [key, emoji] of Object.entries(ITEM_ICONS)) {
    if (n.includes(key)) return emoji;
  }
  return '🛒';
}

const WAVE_COUNT = 15;

function App() {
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
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const {
    isListening, transcript, error: speechError,
    startListening, stopListening, hasSupport
  } = useSpeechRecognition();

  useEffect(() => { localStorage.setItem('shopping-list', JSON.stringify(items)); }, [items]);
  useEffect(() => { localStorage.setItem('shopping-checked', JSON.stringify(checked)); }, [checked]);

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
  }, [isLLMAvailable]);

  const executeIntent = (parsed, rawText) => {
    switch (parsed.intent) {
      case 'add': {
        const category = categorizeItem(parsed.item);
        const newItem = { id: Date.now().toString(), name: parsed.item, quantity: parsed.quantity || 1, category, addedAt: Date.now() };
        setItems(prev => {
          const existing = prev.find(i => i.name.toLowerCase() === newItem.name.toLowerCase());
          if (existing) return prev.map(i => i.id === existing.id ? { ...i, quantity: i.quantity + newItem.quantity } : i);
          return [...prev, newItem];
        });
        showToast(`✓ Added ${newItem.quantity}× ${newItem.name}`);
        fetchSuggestions(newItem.name);
        break;
      }
      case 'remove': {
        setItems(prev => {
          const found = prev.find(i => i.name.toLowerCase().includes(parsed.item.toLowerCase()));
          if (found) { showToast(`✓ Removed ${found.name}`); return prev.filter(i => i.id !== found.id); }
          showToast(`Not found: "${parsed.item}"`, 'error'); return prev;
        });
        setSuggestions([]);
        break;
      }
      case 'search': {
        setSearchQuery(parsed.item);
        setActiveCategory('All');
        const found = items.filter(i => i.name.toLowerCase().includes(parsed.item.toLowerCase()));
        showToast(found.length ? `Found ${found.length} match${found.length > 1 ? 'es' : ''}` : `No matches`, found.length ? 'success' : 'error');
        break;
      }
      default: showToast(`Didn't understand: "${rawText}"`, 'error');
    }
  };

  useEffect(() => { if (!isListening && transcript) handleCommand(transcript); }, [isListening, transcript]);

  const toggleCheck = (id) => setChecked(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  const handleRemoveItem = (id) => { setItems(prev => prev.filter(i => i.id !== id)); setChecked(prev => prev.filter(i => i !== id)); };
  const handleUpdateQty = (id, delta) => setItems(prev => prev.map(i => { if (i.id === id) { const q = i.quantity + delta; return q <= 0 ? null : { ...i, quantity: q }; } return i; }).filter(Boolean));
  const handleClearAll = () => { setItems([]); setSuggestions([]); setChecked([]); showToast('Cart cleared'); };
  const handleAddSuggestion = (name) => {
    const category = categorizeItem(name);
    setItems(prev => [...prev, { id: Date.now().toString(), name, quantity: 1, category, addedAt: Date.now() }]);
    setSuggestions(prev => prev.filter(s => s !== name));
    showToast(`✓ Added ${name}`);
  };

  const categories = useMemo(() => {
    const c = {};
    items.forEach(i => { const k = i.category || 'Other'; c[k] = (c[k] || 0) + 1; });
    return c;
  }, [items]);

  const filteredItems = useMemo(() => {
    let result = items;
    if (activeCategory !== 'All') result = result.filter(i => i.category === activeCategory);
    if (searchQuery) result = result.filter(i => i.name.toLowerCase().includes(searchQuery.toLowerCase()));
    return result;
  }, [items, activeCategory, searchQuery]);

  const grouped = useMemo(() => {
    const g = {};
    filteredItems.forEach(i => { const c = i.category || 'Other'; if (!g[c]) g[c] = []; g[c].push(i); });
    return Object.entries(g).sort(([a], [b]) => a === 'Other' ? 1 : b === 'Other' ? -1 : a.localeCompare(b));
  }, [filteredItems]);

  const totalUnits = items.reduce((s, i) => s + i.quantity, 0);
  const checkedCount = checked.filter(id => items.find(i => i.id === id)).length;

  if (!hasSupport) {
    return (
      <div className="va-no-support">
        <h1>🛒 Voice Cart</h1>
        <p>Your browser doesn't support the Web Speech API. Please open in <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong>.</p>
      </div>
    );
  }

  return (
    <div className="layout">
      {/* ========== LEFT: Voice Panel ========== */}
      <div className="voice-panel">
        <div className="vp-header">
          <div className="vp-brand">
            <span className="vp-logo-icon">🛒</span>
            <span className="vp-logo">Voice Cart</span>
          </div>
          <span className={`vp-mode ${isLLMAvailable ? 'vp-mode-ai' : 'vp-mode-basic'}`}>
            {isLLMAvailable ? '✦ AI Mode' : 'Basic'}
          </span>
        </div>

        {/* Voice Stage */}
        <div className="vp-stage">
          <button className={`vp-mic ${isListening ? 'is-active' : ''}`}
            onClick={isListening ? stopListening : startListening}>
            <span className="vp-ring vp-ring-1"></span>
            <span className="vp-ring vp-ring-2"></span>
            <svg className="vp-mic-icon" width="30" height="30" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>
            </svg>
          </button>

          <div className={`vp-wave ${isListening ? 'is-active' : ''}`}>
            {[...Array(WAVE_COUNT)].map((_, i) => <div key={i} className="vp-wave-bar" />)}
          </div>

          <p className={`vp-status ${isListening ? 'vp-status-listening' : ''}`}>
            {isListening ? '● Listening — speak now…' : speechError ? `⚠ ${speechError}` : 'Tap the mic to add items'}
          </p>

          {!isListening && transcript && (
            <div className="vp-transcript">"{transcript}"</div>
          )}
        </div>

        {/* Quick Commands */}
        <div className="vp-quick">
          <div className="vp-section-title">Quick Commands</div>
          <div className="vp-quick-chips">
            {['"Add milk"', '"Buy 3 eggs"', '"Remove bread"', '"Find cheese"'].map(cmd => (
              <span key={cmd} className="vp-quick-chip">{cmd}</span>
            ))}
          </div>
        </div>

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <div className="vp-suggestions">
            <div className="vp-section-title">
              {isLLMAvailable ? '✨ AI Suggestions' : '💡 Suggestions'}
            </div>
            <div className="vp-sug-chips">
              {suggestions.map(s => (
                <button key={s} className="vp-sug-chip" onClick={() => handleAddSuggestion(s)}>+ {s}</button>
              ))}
            </div>
          </div>
        )}

        {/* Categories */}
        <div className="vp-categories">
          <div className="vp-section-title">Categories</div>
          <button className={`vp-cat-item ${activeCategory === 'All' ? 'is-active' : ''}`}
            onClick={() => setActiveCategory('All')}>
            <span className="vp-cat-emoji">📋</span> All Items
            <span className="vp-cat-badge">{items.length}</span>
          </button>
          {Object.entries(categories).sort(([a], [b]) => a.localeCompare(b)).map(([cat, count]) => (
            <button key={cat} className={`vp-cat-item ${activeCategory === cat ? 'is-active' : ''}`}
              onClick={() => setActiveCategory(cat)}>
              <span className="vp-cat-emoji">{CAT_EMOJI[cat] || '📦'}</span> {cat}
              <span className="vp-cat-badge">{count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ========== RIGHT: Cart Panel ========== */}
      <div className="cart-panel">
        <div className="cart-header">
          <div className="cart-title">
            🛍️ Shopping Cart
            {items.length > 0 && <span className="cart-badge">{filteredItems.length}</span>}
          </div>
          <div className="cart-actions">
            {items.length > 2 && (
              <div className="cart-search-wrap">
                <svg className="cart-search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input className="cart-search" placeholder="Search items…"
                  value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              </div>
            )}
            {items.length > 0 && (
              <button className="cart-clear" onClick={handleClearAll}>Clear all</button>
            )}
          </div>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <div className="cart-empty-icon">🛒</div>
            <h3>Your cart is empty</h3>
            <p>Use the voice assistant on the left to add items to your shopping cart.</p>
            <div className="cart-empty-hints">
              <span className="cart-empty-hint">"Add 2 bottles of milk"</span>
              <span className="cart-empty-hint">"Buy apples and bread"</span>
              <span className="cart-empty-hint">"I need eggs"</span>
            </div>
          </div>
        ) : (
          <>
            <div className="cart-list">
              {grouped.map(([category, catItems]) => (
                <div key={category} className="cart-category">
                  <div className="cart-cat-title">
                    <span className="cart-cat-emoji">{CAT_EMOJI[category] || '📦'}</span>
                    {category}
                  </div>
                  {catItems.map(item => {
                    const isDone = checked.includes(item.id);
                    return (
                      <div key={item.id} className={`cart-item ${isDone ? 'is-checked' : ''}`}>
                        <button className="cart-check" onClick={() => toggleCheck(item.id)}>
                          {isDone && (
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12"/>
                            </svg>
                          )}
                        </button>
                        <div className="cart-item-icon">{getItemIcon(item.name)}</div>
                        <div className="cart-item-body">
                          <div className="cart-item-name">{item.name}</div>
                          <div className="cart-item-cat">{category}</div>
                        </div>
                        <div className="cart-qty">
                          <button className="cart-qty-btn" onClick={() => handleUpdateQty(item.id, -1)}>−</button>
                          <span className="cart-qty-val">{item.quantity}</span>
                          <button className="cart-qty-btn" onClick={() => handleUpdateQty(item.id, 1)}>+</button>
                        </div>
                        <button className="cart-remove" onClick={() => handleRemoveItem(item.id)}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                          </svg>
                        </button>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Cart Footer */}
            <div className="cart-footer">
              <div className="cart-summary">
                <div className="cart-summary-row">
                  <span>Items</span>
                  <strong>{items.length}</strong>
                </div>
                <div className="cart-summary-row">
                  <span>Total units</span>
                  <strong>{totalUnits}</strong>
                </div>
                <div className="cart-summary-row">
                  <span>Checked off</span>
                  <strong>{checkedCount} / {items.length}</strong>
                </div>
                <div className="cart-summary-row cart-summary-total">
                  <span>Remaining</span>
                  <strong>{items.length - checkedCount} items</strong>
                </div>
              </div>
              <button className="cart-checkout-btn">
                🛍️ Done Shopping
              </button>
            </div>
          </>
        )}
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
