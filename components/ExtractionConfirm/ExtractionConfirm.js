'use client';

import styles from './ExtractionConfirm.module.css';

export default function ExtractionConfirm({ extraction, text, onTextChange, onConfirm, onCancel, loading }) {
  return (
    <section className={styles.panel} aria-labelledby="extractionTitle">
      <p className={styles.eyebrow}>SCREENSHOT TEXT EXTRACTED</p>
      <h2 id="extractionTitle">Here is what I read from your image</h2>
      <p className={styles.description}>Please check it carefully. You can correct names, numbers or links before we analyse it.</p>
      {extraction?.sender && <p className={styles.meta}><strong>Visible sender:</strong> {extraction.sender}</p>}
      {extraction?.appType && <p className={styles.meta}><strong>App type:</strong> {extraction.appType}</p>}
      {extraction?.notes?.length > 0 && <ul className={styles.notes}>{extraction.notes.map((note, i) => <li key={i}>{note}</li>)}</ul>}
      <label className={styles.label} htmlFor="confirmedExtractedText">Edit the extracted message</label>
      <textarea id="confirmedExtractedText" className={styles.textarea} value={text} onChange={(e) => onTextChange(e.target.value)} maxLength={4001} />
      <div className={styles.actions}><button type="button" className={styles.primary} onClick={onConfirm} disabled={loading || !text.trim()}>Confirm and check message <span aria-hidden="true">→</span></button><button type="button" className={styles.secondary} onClick={onCancel} disabled={loading}>Cancel</button></div>
    </section>
  );
}
