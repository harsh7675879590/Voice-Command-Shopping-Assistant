import React from 'react';
import styles from './ShoppingList.module.css';

const CATEGORY_EMOJI = {
  'Produce': '🥬',
  'Dairy': '🥛',
  'Bakery': '🍞',
  'Meat': '🥩',
  'Pantry': '🫙',
  'Snacks': '🍿',
  'Other': '📦'
};

export default function ShoppingList({ items, onRemoveItem, onUpdateQuantity }) {
  if (!items || items.length === 0) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.emptyIcon}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
        </div>
        <h3>Your list is empty</h3>
        <p>Tap the mic and try saying:</p>
        <div className={styles.emptyHints}>
          <span className={styles.emptyHint}>"Add 2 bottles of milk"</span>
          <span className={styles.emptyHint}>"Buy some apples and bread"</span>
          <span className={styles.emptyHint}>"I need eggs and butter"</span>
        </div>
      </div>
    );
  }

  // Group items by category
  const groupedItems = items.reduce((acc, item) => {
    const cat = item.category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  const sortedCategories = Object.keys(groupedItems).sort((a, b) => {
    if (a === 'Other') return 1;
    if (b === 'Other') return -1;
    return a.localeCompare(b);
  });

  return (
    <div>
      {sortedCategories.map(category => (
        <div key={category} className={styles.categoryGroup}>
          <div className={styles.categoryTitle}>
            <span className={styles.categoryEmoji}>{CATEGORY_EMOJI[category] || '📦'}</span>
            {category}
            <span className={styles.categoryBadge}>{groupedItems[category].length}</span>
          </div>
          <ul className={styles.list}>
            {groupedItems[category].map(item => (
              <li key={item.id} className={styles.listItem}>
                <div className={styles.itemInfo}>
                  <span className={styles.itemName}>{item.name}</span>
                </div>
                <div className={styles.quantityControls}>
                  <button
                    className={styles.qtyBtn}
                    onClick={() => onUpdateQuantity(item.id, -1)}
                    aria-label={`Decrease ${item.name} quantity`}
                  >−</button>
                  <span className={styles.qtyValue}>{item.quantity}</span>
                  <button
                    className={styles.qtyBtn}
                    onClick={() => onUpdateQuantity(item.id, 1)}
                    aria-label={`Increase ${item.name} quantity`}
                  >+</button>
                </div>
                <button
                  className={styles.removeBtn}
                  onClick={() => onRemoveItem(item.id)}
                  aria-label={`Remove ${item.name}`}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
