const ADD_VERBS = /\b(add|need|want|buy|get)\b/i;
const REMOVE_VERBS = /\b(remove|delete|take off)\b/i;
const QTY_REGEX = /\b(\d+)\b/;

function extractItem(text) {
  // Strip out common verbs and quantities to isolate the item
  let item = text.replace(ADD_VERBS, '').replace(REMOVE_VERBS, '').replace(QTY_REGEX, '').trim();
  // Remove common filler words
  item = item.replace(/\b(to my list|from my list|some|a|an)\b/gi, '').trim();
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
  
  if (ADD_VERBS.test(text)) {
    return { intent: 'add', item: extractItem(text), quantity };
  }
  
  if (/\b(find|search|looking for)\b/i.test(text)) {
    return { intent: 'search', item: extractItem(text) };
  }
  
  return { intent: 'unknown', raw: text };
}
