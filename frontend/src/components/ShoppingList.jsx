import React from 'react';
import styles from './ShoppingList.module.css';

export default function ShoppingList({ items, onRemoveItem }) {
  if (!items || items.length === 0) {
    return (
      <div className={styles.emptyState}>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="21" r="1"></circle>
          <circle cx="20" cy="21" r="1"></circle>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
        </svg>
        <p>Your shopping list is empty.</p>
        <p><small>Tap the microphone to add items!</small></p>
      </div>
    );
  }

  // Group items by category
  const groupedItems = items.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    <div className={styles.container}>
      {Object.entries(groupedItems).map(([category, categoryItems]) => (
        <div key={category} className={styles.categoryGroup}>
          <h3 className={styles.categoryTitle}>{category}</h3>
          <ul className={styles.list}>
            {categoryItems.map(item => (
              <li key={item.id} className={styles.listItem}>
                <div className={styles.itemInfo}>
                  <span className={styles.quantity}>{item.quantity}x</span>
                  <span className={styles.itemName}>{item.name}</span>
                </div>
                <button 
                  className={styles.removeBtn} 
                  onClick={() => onRemoveItem(item.id)}
                  aria-label={`Remove ${item.name}`}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
