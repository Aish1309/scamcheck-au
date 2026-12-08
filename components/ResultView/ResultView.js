'use client';

import styles from './ResultView.module.css';

const REPORT_LINKS = [
  { label: 'Scamwatch', href: 'https://www.scamwatch.gov.au/report-a-scam' },
  { label: 'ReportCyber', href: 'https://www.cyber.gov.au/report-and-recover/report' }
];

function getVerdict(label) {
  if (label === 'scam') return 'Likely scam';
  if (label === 'suspicious') return 'Suspicious';
  return 'Probably fine';
}

function getCategoryName(category) {
  if (!category) return 'Message check';
  return category.name || category.id || 'Message check';
}

export default function ResultView({ result, category, onToggleRecovery, showRecovery, recoveryGuide, onReset }) {
  const verdict = getVerdict(result.label);
  const confidence = result.confidence || 'medium';
  const redFlags = Array.isArray(result.redFlags) ? result.redFlags : [];
  const nextSteps = Array.isArray(result.nextSteps) ? result.nextSteps : [];
  const showReports = result.label === 'suspicious' || result.label === 'scam';

  return (
    <section className={styles.result} aria-live="polite" aria-labelledby="resultTitle">
      <div className={styles.meta}>
        <span className={styles.dot} aria-hidden="true" />
        <span>{confidence.charAt(0).toUpperCase() + confidence.slice(1)} confidence · {getCategoryName(category)}</span>
        {result.mode === 'rules-only' && <span className={styles.mode}>Rules-only</span>}
      </div>

      <h2 id="resultTitle" className={styles.verdict}>{verdict}</h2>
      <p className={styles.summary}>{result.summary || 'We have checked the message against common scam warning signs.'}</p>

      <div className={styles.scoreHeader}>
        <span>Risk score</span>
        <strong>{Number(result.score ?? 0)}/100</strong>
      </div>

      <div
        className={styles.score}
        role="img"
        aria-label={`Risk score ${result.score ?? 0} out of 100`}
      >
        <span
          style={{
            width: `${Math.max(0, Math.min(100, Number(result.score) || 0))}%`
          }}
        />
      </div>
      <div className={styles.scoreLabels}><span>Probably fine</span><span>Suspicious</span><span>Likely scam</span></div>

      <section className={styles.section} aria-labelledby="flagsTitle">
        <h3 id="flagsTitle">Why we think so</h3>
        {redFlags.length ? (
          <ol className={styles.flagList}>
            {redFlags.map((flag, index) => (
              <li key={`${flag.id || flag.label || 'flag'}-${index}`}>
                <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
                <div><strong>{flag.label || 'Warning sign'}</strong><p>{flag.explanation || 'This can be a sign of a scam.'}</p></div>
              </li>
            ))}
          </ol>
        ) : <p className={styles.empty}>We did not find a common warning sign in the text provided. This does not prove the message is genuine.</p>}
      </section>

      <section className={styles.section} aria-labelledby="stepsTitle">
        <h3 id="stepsTitle">What to do now</h3>
        {nextSteps.length ? (
          <ol className={styles.stepsList}>{nextSteps.map((step, index) => <li key={`${index}-${step}`}><span>{index + 1}</span><p>{step}</p></li>)}</ol>
        ) : <p className={styles.empty}>Do not use links or phone numbers in an unexpected message. Contact the organisation using details from its official website.</p>}
      </section>

      {result.analysisNote && <p className={styles.notice}>{result.analysisNote}</p>}
      {confidence === 'low' && <p className={styles.notice}>I'm not fully sure about this result. Check independently using the organisation's official app or website, not the details in the message.</p>}

      <div className={styles.actions}>
        <button type="button" className={styles.secondaryButton} onClick={onToggleRecovery} aria-expanded={showRecovery}>I already clicked / entered details / paid</button>
        <button type="button" className={styles.primaryButton} onClick={onReset}>Check another message</button>
      </div>

      {showRecovery && recoveryGuide}

      {showReports && <p className={styles.report}>Report it: {REPORT_LINKS.map((link, index) => <span key={link.label}>{index > 0 && ' · '}<a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a></span>)}</p>}
    </section>
  );
}
