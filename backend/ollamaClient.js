async function parseWithOllama(transcript) {
  try {
    const res = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3.2',
        prompt: `Extract shopping intent as JSON only, no explanation:
        {"intent": "add"|"remove"|"search"|"unknown", "item": "", "quantity": 1}
        Command: "${transcript}"`,
        stream: false,
        format: 'json'
      })
    });
    
    if (!res.ok) {
      throw new Error(`Ollama API error: ${res.statusText}`);
    }
    
    const data = await res.json();
    return JSON.parse(data.response);
  } catch (error) {
    console.error('Ollama parse error:', error);
    throw error;
  }
}

async function suggestWithOllama(currentList, item) {
  try {
    const res = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3.2',
        prompt: `Given this current shopping list: ${JSON.stringify(currentList)}
        The user just added or interacted with: "${item}".
        Suggest 1 or 2 complementary or substitute items that might be useful.
        Return as JSON only, no explanation:
        {"suggestions": ["item1", "item2"]}
        `,
        stream: false,
        format: 'json'
      })
    });
    
    if (!res.ok) {
      throw new Error(`Ollama API error: ${res.statusText}`);
    }
    
    const data = await res.json();
    return JSON.parse(data.response);
  } catch (error) {
    console.error('Ollama suggest error:', error);
    throw error;
  }
}

module.exports = {
  parseWithOllama,
  suggestWithOllama
};
