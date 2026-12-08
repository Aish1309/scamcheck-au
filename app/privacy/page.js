import styles from './privacy.module.css';

export const metadata = { title: 'Privacy — ScamCheck AU' };

export default function PrivacyPage() {
  return <main className={styles.page}><a href="/" className={styles.back}>← Back to ScamCheck AU</a><p className={styles.eyebrow}>YOUR PRIVACY</p><h1>What happens to your message?</h1><p>ScamCheck AU does not ask you to create an account. The site does not save the messages or screenshots you submit.</p><h2>AI processing</h2><p>When you ask us to read a screenshot or analyse a message, the relevant image or text is sent securely to Groq's AI service so it can be processed. Groq processes that information under its own terms and privacy practices. Do not upload information you are not comfortable sending to an AI service.</p><h2>Before you upload</h2><p>Hide names, phone numbers, addresses, account numbers, card details and other personal information wherever possible.</p><h2>Links</h2><p>ScamCheck AU does not open or visit links found in your message. It checks the visible text and domain only.</p><h2>Important</h2><p>This service provides guidance, not a guarantee. If you are unsure, contact the organisation using details from its official website.</p></main>;
}
