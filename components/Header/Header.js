'use client';

import Link from 'next/link';
import { useState } from 'react';
import styles from './Header.module.css';

export default function Header() {
  // Your existing header and hamburger menu logic
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  return (
    <header className={`${styles.header} ${mobileMenuOpen ? styles.headerMenuOpen : ''}`}>
        <a className={styles.brand} href="/" aria-label="ScamCheck AU home" onClick={() => setMobileMenuOpen(false)}><span className={styles.brandDot} />ScamCheck AU</a>
        <button
          className={styles.menuToggle}
          type="button"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="primaryNavigation"
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span className={styles.visuallyHidden}>{mobileMenuOpen ? 'Close menu' : 'Open menu'}</span>
        </button>
        <nav id="primaryNavigation" className={`${styles.navigation} ${mobileMenuOpen ? styles.navigationOpen : ''}`} aria-label="Main navigation">
          <a href="/how-it-works" onClick={() => setMobileMenuOpen(false)}>How it works</a>
          <a href="/scam-types" onClick={() => setMobileMenuOpen(false)}>Scam types</a>
          <a href="/privacy" onClick={() => setMobileMenuOpen(false)}>Privacy</a>
        </nav>
    </header>
  );
}