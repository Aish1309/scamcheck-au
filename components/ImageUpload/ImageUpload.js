
'use client';

import { useRef, useState } from 'react';
import styles from './ImageUpload.module.css';
import { LIMITS } from '../../lib/config';

export default function ImageUpload({ onExtracted, onError, loading }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [reading, setReading] = useState(false);

  function chooseFile(event) {
    const selected = event.target.files?.[0];

    if (!selected) return;

    const allowed = ['image/png', 'image/jpeg'];

    if (!allowed.includes(selected.type)) {
      onError('Please upload a PNG or JPEG image.');
      setFile(null);
      event.target.value = '';
      return;
    }

    if (selected.size > LIMITS.imageBytes || !selected.size) {
      onError('That image is too large. Please try a smaller screenshot (up to 5 MB).');
      setFile(null);
      event.target.value = '';
      return;
    }

    setFile(selected);
    onError('');
  }

  async function extract() {
    if (!file || reading || loading) return;

    setReading(true);
    onError('');

    try {
      const form = new FormData();
      form.append('images', file);

      const response = await fetch('/api/extract', {
        method: 'POST',
        body: form
      });

      const body = await response.json();

      if (!response.ok || !body.ok) {
        onError(body?.error?.message || 'We could not read that screenshot. Please paste the message instead.');
        return;
      }

      if (body.data.empty || !body.data.text?.trim()) {
        onError("I couldn't read any text in this image. Try a clearer screenshot or paste the text instead.");
        return;
      }

      onExtracted(body.data);
      setFile(null);

      if (inputRef.current) inputRef.current.value = '';
    } catch {
      onError('Connection problem. Please check your internet and try again.');
    } finally {
      setReading(false);
    }
  }

  function removeFile() {
    setFile(null);
    if (inputRef.current) inputRef.current.value = '';
    onError('');
  }

  return (
    <div className={styles.wrap}>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg"
        className={styles.hiddenInput}
        onChange={chooseFile}
        disabled={loading || reading}
      />

      <button
        type="button"
        className={styles.chooseButton}
        onClick={() => inputRef.current?.click()}
        disabled={loading || reading}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M10 13V3m0 0L6.5 6.5M10 3l3.5 3.5M4 14.5v2h12v-2" />
        </svg>
        Upload screenshot
      </button>

      {file && (
        <div className={styles.fileSummary} aria-live="polite">
          <span>{file.name}</span>
          <button type="button" onClick={removeFile}>Remove</button>
          <button
            type="button"
            className={styles.readButton}
            onClick={extract}
            disabled={reading || loading}
          >
            {reading ? 'Reading…' : 'Read screenshot'}
          </button>
        </div>
      )}

      <p className={styles.hint}>PNG or JPEG · 1 image · Up to 5 MB</p>
    </div>
  );
}
