'use client';

import { useState } from 'react';
import MessageInput from '../components/MessageInput/MessageInput';
import ExtractionConfirm from '../components/ExtractionConfirm/ExtractionConfirm';
import AlreadyActedGuide from '../components/AlreadyActedGuide/AlreadyActedGuide';
import ResultView from '../components/ResultView/ResultView';
import categories from '../data/categories.json';
import styles from './page.module.css';

export default function HomePage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [extraction, setExtraction] = useState(null);
  const [confirmedText, setConfirmedText] = useState('');
  const [showActedGuide, setShowActedGuide] = useState(false);
  const [claimedSender, setClaimedSender] = useState('unknown');


  function handleExtracted(data) {
    setError(''); setResult(null); setExtraction(data); setConfirmedText(data.text);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function analyseMessage(payload) {
    setError(''); setResult(null); setShowActedGuide(false);
    if (!payload.text.trim()) { setError('Please paste a message or upload a screenshot.'); return; }
    if (payload.text.length > 4000) { setError('That message is quite long. Please paste just the suspicious part (under 4,000 characters).'); return; }
    setLoading(true);
    try {
      const response = await fetch('/api/analyse', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const body = await response.json();
      if (!response.ok || !body.ok) { setError(body?.error?.message || 'Something went wrong while checking that message. Please try again.'); return; }
      setResult(body.data);
      setExtraction(null);
    } catch { setError('Connection problem. Please check your internet and try again.'); }
    finally { setLoading(false); }
  }

  function resetChecker() {
    setResult(null); setError(''); setExtraction(null); setConfirmedText(''); setShowActedGuide(false); setClaimedSender('unknown');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const matchedCategory = categories.find((category) => category.id === result?.category);

  return (
    <main className={styles.page}>

      <section className={styles.hero} aria-labelledby="heroTitle">
        {!result && <>
          <p className={styles.eyebrow}>FREE · NO ACCOUNT · NOTHING SAVED</p>
          <h1 id="heroTitle">Is this message a scam?</h1>
          <p className={styles.intro}>Paste a text, email or screenshot. Get a clear answer in<br className={styles.desktopBreak} /> plain English.</p>
        </>}
        {!result && !extraction && <div className={styles.inputWrap}><MessageInput onAnalyse={analyseMessage} onExtracted={handleExtracted} onClaimedSenderChange={setClaimedSender} loading={loading} error={error} onError={setError} /></div>}
        {extraction && <ExtractionConfirm extraction={extraction} text={confirmedText} onTextChange={setConfirmedText} onCancel={() => { setExtraction(null); setConfirmedText(''); }} onConfirm={() => analyseMessage({ text: confirmedText, claimedSender })} loading={loading} />}
        {!result && <p className={styles.privacyNote}>Screenshots are sent to Groq AI to read the text. This site does not save your images or messages. Hide personal details first.</p>}
        <p className={styles.liveStatus} aria-live="polite">{loading ? 'Checking the message...' : result ? 'Your message has been checked.' : ''}</p>
        {result && (
          <ResultView
            result={result}
            category={matchedCategory}
            showRecovery={showActedGuide}
            onToggleRecovery={() => setShowActedGuide((value) => !value)}
            onReset={resetChecker}
            recoveryGuide={<AlreadyActedGuide category={matchedCategory} onClose={() => setShowActedGuide(false)} />}
          />
        )}
      </section>
      {!result && <section className={styles.features} id="howItWorks" aria-label="About ScamCheck AU"><article><span className={styles.featureLine} /><h2>Plain English</h2><p>No jargon. Every red flag comes with a one-line reason.</p></article><article id="scamTypes"><span className={styles.featureLine} /><h2>Built for Australia</h2><p>Designed around local scams and familiar Australian organisations.</p></article><article id="privacy"><span className={styles.featureLine} /><h2>Private by design</h2><p>Images and messages are processed for the check and not saved by this site.</p></article></section>}
      <footer className={styles.footer}>This is guidance, not a guarantee. If unsure, contact the organisation using details from its official website.</footer>
    </main>
  );
}
