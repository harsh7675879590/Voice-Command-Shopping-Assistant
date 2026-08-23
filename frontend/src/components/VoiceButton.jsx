import React from 'react';
import styles from './VoiceButton.module.css';

export default function VoiceButton({ isListening, onStart, onStop, disabled }) {
  return (
    <div className={styles.fabContainer}>
      <span className={styles.fabLabel}>
        {isListening ? 'Tap to stop' : 'Tap to speak'}
      </span>
      <button
        className={`${styles.button} ${isListening ? styles.listening : ''} ${disabled ? styles.disabled : ''}`}
        onClick={isListening ? onStop : onStart}
        disabled={disabled}
        aria-label={isListening ? "Stop listening" : "Start listening"}
      >
        {isListening ? (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"></path>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
            <line x1="12" y1="19" x2="12" y2="23"></line>
            <line x1="8" y1="23" x2="16" y2="23"></line>
          </svg>
        )}
      </button>
    </div>
  );
}
