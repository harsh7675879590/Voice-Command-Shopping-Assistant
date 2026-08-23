const SUBSTITUTE_MAP = {
  'milk': ['almond milk', 'oat milk'],
  'bread': ['whole wheat bread', 'gluten-free bread'],
  'sugar': ['honey', 'stevia', 'maple syrup'],
  'butter': ['margarine', 'olive oil'],
  'chips': ['popcorn', 'pretzels'],
  'coffee': ['tea', 'decaf coffee'],
  'flour': ['almond flour', 'coconut flour'],
  'pasta': ['zucchini noodles', 'rice noodles']
};

export function getStaticSuggestions(item) {
  const normalized = item.toLowerCase().trim();
  
  // Exact match
  if (SUBSTITUTE_MAP[normalized]) {
    return SUBSTITUTE_MAP[normalized];
  }
  
  // Partial match
  for (const [key, subs] of Object.entries(SUBSTITUTE_MAP)) {
    if (normalized.includes(key)) {
      return subs;
    }
  }
  
  return [];
}
