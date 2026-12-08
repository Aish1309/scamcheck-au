'use client';

import { useMemo, useState } from 'react';
import styles from './AlreadyActedGuide.module.css';

const options = [
  { id: 'clicked', label: 'I clicked the link', detail: 'You opened the website, but did not enter details or pay.' },
  { id: 'enteredDetails', label: 'I entered personal, login or card details', detail: 'You typed information into a page or form.' },
  { id: 'paid', label: 'I sent money or paid', detail: 'You made a card payment, bank transfer or other payment.' }
];

const generalGuidance = {
  clicked: [
    'Close the website. Do not download files, install apps or enter any more information.',
    'If you downloaded a file or app, do not open it. Get help from a trusted technical support person.',
    'If you entered nothing and downloaded nothing, the risk may be lower. Stay alert for follow-up messages.'
  ],
  enteredDetails: [
    'Contact the organisation involved using its official app or website, not the message link.',
    'If you entered a password, change it immediately on the real website and anywhere else you reused it.',
    'If you entered card or bank details, call your bank using the number on your card or in its official app.',
    'If you shared identity documents or personal information, contact IDCARE for identity support.'
  ],
  paid: [
    'Call your bank or payment provider immediately. Ask whether the payment can be stopped, recalled or disputed.',
    'Do not send more money, even if someone promises to refund it or release a payment.',
    'Keep screenshots, receipts, account details and messages as evidence.',
    'Report the incident to Scamwatch. If it involved cybercrime, consider reporting it through ReportCyber.'
  ]
};

export default function AlreadyActedGuide({ category, onClose }) {
  const [selected, setSelected] = useState('');
  const [completed, setCompleted] = useState([]);
  const steps = useMemo(() => {
    if (!selected) return [];
    const specific = category?.ifAlreadyActed?.[selected];
    const general = generalGuidance[selected];
    return specific?.length ? [...specific, ...general.filter((item) => !specific.includes(item))] : general;
  }, [category, selected]);

  function choose(id) { setSelected(id); setCompleted([]); }
  function toggleStep(index) {
    setCompleted((current) => current.includes(index) ? current.filter((item) => item !== index) : [...current, index]);
  }

  return (
    <section className={styles.panel} aria-labelledby="actedTitle">
      <div className={styles.heading}>
        <div><p className={styles.eyebrow}>NO JUDGEMENT — LET'S SECURE THINGS</p><h3 id="actedTitle">Have you already done something?</h3></div>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close recovery guidance">×</button>
      </div>
      <p className={styles.intro}>Choose what happened. Tick each step as you complete it.</p>
      <div className={styles.options} role="group" aria-label="What happened?">
        {options.map((option) => <button key={option.id} type="button" className={`${styles.option} ${selected === option.id ? styles.selected : ''}`} onClick={() => choose(option.id)} aria-pressed={selected === option.id}><strong>{option.label}</strong><span>{option.detail}</span></button>)}
      </div>
      {selected && <div className={styles.steps} aria-live="polite">
        <div className={styles.progressHeading}><h4>Your recovery checklist</h4><span>{completed.length}/{steps.length} done</span></div>
        <div className={styles.progressTrack} role="progressbar" aria-label="Recovery checklist progress" aria-valuemin="0" aria-valuemax={steps.length} aria-valuenow={completed.length}><span style={{ width: `${steps.length ? completed.length / steps.length * 100 : 0}%` }} /></div>
        <ul className={styles.checklist}>{steps.map((step, index) => <li key={`${selected}-${index}`}><label className={completed.includes(index) ? styles.done : ''}><input type="checkbox" checked={completed.includes(index)} onChange={() => toggleStep(index)} /><span>{step}</span></label></li>)}</ul>
        {selected !== 'clicked' && <p className={styles.urgent}>Act quickly. Contact your bank or service provider now if financial or account details may be exposed.</p>}
      </div>}
      <p className={styles.emergency}>If you think money is being taken right now, contact your bank immediately using its official app or the number on your card.</p>
      <p className={styles.support}>In Australia, IDCARE offers identity and cyber support: <a href="https://www.idcare.org/" target="_blank" rel="noopener noreferrer">idcare.org</a>.</p>
    </section>
  );
}
