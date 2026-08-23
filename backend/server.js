const express = require('express');
const cors = require('cors');
const { parseWithOllama, suggestWithOllama } = require('./ollamaClient');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    const ollamaRes = await fetch(`${OLLAMA_URL}/api/tags`);
    if (ollamaRes.ok) {
      const data = await ollamaRes.json();
      const models = data.models ? data.models.map(m => m.name) : [];
      res.json({ status: 'ok', ollama: 'connected', models });
    } else {
      res.json({ status: 'degraded', ollama: 'unreachable' });
    }
  } catch (error) {
    res.json({ status: 'degraded', ollama: 'unreachable', error: error.message });
  }
});

// Parse voice transcript into structured intent
app.post('/parse', async (req, res) => {
  const { transcript } = req.body;

  if (!transcript) {
    return res.status(400).json({ error: 'Transcript is required' });
  }

  console.log(`[PARSE] Received: "${transcript}"`);

  try {
    const result = await parseWithOllama(transcript);
    console.log(`[PARSE] Result:`, result);
    res.json(result);
  } catch (error) {
    console.error('[PARSE] Error:', error.message);
    res.status(500).json({ error: 'Failed to parse command via Ollama' });
  }
});

// Generate smart suggestions based on current list
app.post('/suggest', async (req, res) => {
  const { currentList, item } = req.body;

  console.log(`[SUGGEST] Item: "${item}", List size: ${currentList?.length || 0}`);

  try {
    const suggestions = await suggestWithOllama(currentList, item);
    console.log(`[SUGGEST] Result:`, suggestions);
    res.json(suggestions);
  } catch (error) {
    console.error('[SUGGEST] Error:', error.message);
    res.status(500).json({ error: 'Failed to generate suggestions' });
  }
});

app.listen(PORT, () => {
  console.log(`\n🛒 Voice Shopping Assistant Backend`);
  console.log(`   Server:  http://localhost:${PORT}`);
  console.log(`   Ollama:  ${OLLAMA_URL}`);
  console.log(`\n   Endpoints:`);
  console.log(`     GET  /health   - Check Ollama connectivity`);
  console.log(`     POST /parse    - Parse voice transcript`);
  console.log(`     POST /suggest  - Get smart suggestions\n`);
});
