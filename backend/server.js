const express = require('express');
const cors = require('cors');
const { parseWithOllama, suggestWithOllama } = require('./ollamaClient');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

app.post('/parse', async (req, res) => {
  const { transcript } = req.body;
  
  if (!transcript) {
    return res.status(400).json({ error: 'Transcript is required' });
  }

  try {
    const result = await parseWithOllama(transcript);
    res.json(result);
  } catch (error) {
    console.error('Error in /parse:', error);
    res.status(500).json({ error: 'Failed to parse command' });
  }
});

app.post('/suggest', async (req, res) => {
  const { currentList, item } = req.body;
  
  try {
    const suggestions = await suggestWithOllama(currentList, item);
    res.json(suggestions);
  } catch (error) {
    console.error('Error in /suggest:', error);
    res.status(500).json({ error: 'Failed to generate suggestions' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
