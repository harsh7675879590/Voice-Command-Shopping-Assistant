export async function tryLLMParse(transcript) {
  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  if (!backendUrl) return null; // deployed/basic mode

  try {
    const res = await fetch(`${backendUrl}/parse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript }),
      signal: AbortSignal.timeout(3000)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    console.warn('LLM Parse failed or timed out. Falling back to rule-based logic.');
    return null; // Ollama not running / network issue -> silent fallback
  }
}

export async function tryLLMSuggest(currentList, item) {
  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  if (!backendUrl) return null; // deployed/basic mode

  try {
    const res = await fetch(`${backendUrl}/suggest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentList, item }),
      signal: AbortSignal.timeout(5000)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    console.warn('LLM Suggest failed or timed out. Falling back to static mapping.');
    return null; 
  }
}
