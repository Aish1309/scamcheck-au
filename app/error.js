'use client';

import { useEffect } from 'react';
import styles from './error.module.css';

export default function Error({ reset }) {
  useEffect(() => { console.error('[ScamCheck] A page error occurred.'); }, []);
  return <main className={styles.page}><h1>Something went wrong</h1><p>Your message has not been saved. Please try again.</p><button type="button" onClick={reset}>Try again</button><a href="/">Return to the home page</a></main>;
}
