const CATEGORY_MAP = {
  // Produce
  'apple': 'Produce', 'apples': 'Produce',
  'banana': 'Produce', 'bananas': 'Produce',
  'carrot': 'Produce', 'carrots': 'Produce',
  'onion': 'Produce', 'onions': 'Produce',
  'potato': 'Produce', 'potatoes': 'Produce',
  'tomato': 'Produce', 'tomatoes': 'Produce',
  'lettuce': 'Produce',
  
  // Dairy
  'milk': 'Dairy',
  'cheese': 'Dairy',
  'butter': 'Dairy',
  'yogurt': 'Dairy',
  'egg': 'Dairy', 'eggs': 'Dairy',
  
  // Bakery
  'bread': 'Bakery',
  'bagel': 'Bakery', 'bagels': 'Bakery',
  'cake': 'Bakery',
  
  // Meat
  'chicken': 'Meat',
  'beef': 'Meat',
  'pork': 'Meat',
  'fish': 'Meat',
  
  // Pantry
  'rice': 'Pantry',
  'pasta': 'Pantry',
  'flour': 'Pantry',
  'sugar': 'Pantry',
  'oil': 'Pantry',
  
  // Snacks
  'chips': 'Snacks',
  'cookie': 'Snacks', 'cookies': 'Snacks',
  'chocolate': 'Snacks'
};

export function categorizeItem(itemName) {
  const normalized = itemName.toLowerCase().trim();
  // Simple exact match first
  if (CATEGORY_MAP[normalized]) {
    return CATEGORY_MAP[normalized];
  }
  
  // Try partial match
  for (const [key, category] of Object.entries(CATEGORY_MAP)) {
    if (normalized.includes(key)) {
      return category;
    }
  }
  
  return 'Other';
}
