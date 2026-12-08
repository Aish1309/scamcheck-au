'use client';

import { useState } from 'react';
import ImageUpload from '../ImageUpload/ImageUpload';
import styles from './MessageInput.module.css';
import { SENDER_OPTIONS, LIMITS } from '../../lib/config';

export default function MessageInput({ onAnalyse, onExtracted, onClaimedSenderChange, loading, error, onError }) {
  const [text, setText] = useState('');
  const [claimedSender, setClaimedSender] = useState('unknown');

  function handleSubmit(event) {
    event.preventDefault();
    onAnalyse({ text, claimedSender });
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.visuallyHidden} htmlFor="messageText">Paste the message here</label>
      <textarea id="messageText" className={styles.textarea} placeholder="Paste the message here..." value={text} onChange={(event) => setText(event.target.value)} maxLength={LIMITS.messageCharacters + 1} aria-describedby="messageHelp messageCount" disabled={loading} />
      <div className={styles.formFooter}>
      <div className={styles.controlsLeft}>
        <ImageUpload
          onExtracted={onExtracted}
          onError={onError}
          loading={loading}
        />

        <div className={styles.senderGroup}>
          <label className={styles.senderLabel} htmlFor="claimedSender">
            Says it's from
          </label>

          <select
            id="claimedSender"
            className={styles.senderSelect}
            value={claimedSender}
            onChange={(event) => {
              setClaimedSender(event.target.value);
              onClaimedSenderChange?.(event.target.value);
            }}
            disabled={loading}
          >
            {SENDER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
        <button className={styles.submitButton} type="submit" disabled={loading || !text.trim()}>{loading ? 'Checking...' : 'Check message'}{!loading && <span aria-hidden="true">→</span>}</button>
      </div>
      <div className={styles.metaRow}><p id="messageHelp" className={styles.helper}>Your text stays in this form until you choose to check it.</p><p id="messageCount" className={styles.counter}>{text.length}/{LIMITS.messageCharacters}</p></div>
      {error && <p className={styles.error} role="alert">{error}</p>}
    </form>
  );
}
