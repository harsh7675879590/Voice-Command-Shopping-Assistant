const ADD_VERBS = /\b(add|need|want|buy|get|put)\b/i;
const REMOVE_VERBS = /\b(remove|delete|take off|drop|cancel|clear|discard)\b/i;
const FIND_VERBS = /\b(find|search|looking for|where is|locate)\b/i;
const QTY_REGEX = /\b(\d+)\b/;

function extractItem(text) {
  // Strip out common verbs and quantities to isolate the item
  let item = text.replace(ADD_VERBS, '').replace(REMOVE_VERBS, '').replace(FIND_VERBS, '').replace(QTY_REGEX, '').trim();
  // Remove common filler words
  item = item.replace(/\b(to my list|from my list|some|a|an|the|my)\b/gi, '').trim();
  // Remove leading/trailing punctuation
  item = item.replace(/^[.,;:!?]+|[.,;:!?]+$/g, '').trim();
  return item || 'unknown item';
}

export function parseWithRules(text) {
  const qtyMatch = text.match(QTY_REGEX);
  const quantity = qtyMatch ? parseInt(qtyMatch[1], 10) : 1;

  if (REMOVE_VERBS.test(text)) {
    return { intent: 'remove', item: extractItem(text), quantity };
  }
  
  if (FIND_VERBS.test(text)) {
    return { intent: 'search', item: extractItem(text) };
  }
  
  if (ADD_VERBS.test(text)) {
    return { intent: 'add', item: extractItem(text), quantity };
  }
  
  return { intent: 'unknown', raw: text };
}
