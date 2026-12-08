
import Link from 'next/link';
import styles from './page.module.css';

const steps = [
  {
    number: '01',
    title: 'Paste or upload',
    description:
      'Paste a suspicious SMS, email or chat message. You can also upload up to five screenshots.',
  },
  {
    number: '02',
    title: 'We read the message',
    description:
      'If you upload screenshots, our AI reads the visible text. You can review and edit the extracted text before continuing.',
  },
  {
    number: '03',
    title: 'We check for warning signs',
    description:
      'The checker looks for suspicious links, unusual payment requests, pressure tactics and known Australian scam patterns.',
  },
  {
    number: '04',
    title: 'Get a clear explanation',
    description:
      'You receive a verdict, confidence level, risk score and an explanation of the warning signs in plain English.',
  },
  {
    number: '05',
    title: 'Know what to do next',
    description:
      'Follow practical steps to protect yourself, report the message or respond if you have already clicked, shared details or paid.',
  },
];

export default function HowItWorks() {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <span className={styles.eyebrow}>THE PROCESS</span>

        <h1>Clarity, before you click.</h1>

        <p>
          A simple way to understand suspicious messages
          and know what to do next.
        </p>
      </section>

      <section className={styles.steps}>
        {steps.map((step) => (
          <article className={styles.step} key={step.number}>
            <span className={styles.number}>{step.number}</span>

            <div>
              <h2>{step.title}</h2>
              <p>{step.description}</p>
            </div>
          </article>
        ))}
      </section>

      <section className={styles.note}>
        <h2>Built to help, not to replace your judgement.</h2>
        <p>
          ScamCheck AU provides guidance, not a guarantee.
          If you are unsure, contact the organisation using
          details from its official website.
        </p>
      </section>

      <div className={styles.cta}>
        <h2>Have a message you are unsure about?</h2>
        <Link href="/">Check a message →</Link>
      </div>
    </main>
  );
}
