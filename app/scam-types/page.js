
import Link from 'next/link';
import styles from './page.module.css';

const categories = [
  {
    number: '01',
    title: 'Government impersonation',
    description:
      'Messages pretending to be from myGov, the ATO, Medicare or Centrelink.',
    signs: 'Unexpected refunds, tax debts, account suspensions or requests to verify personal details.',
  },
  {
    number: '02',
    title: 'Parcel delivery scams',
    description:
      'Fake Australia Post or courier messages about missing parcels or delivery problems.',
    signs: 'Small redelivery fees, unexpected tracking links or requests for card details.',
  },
  {
    number: '03',
    title: 'Toll and fine scams',
    description:
      'Fake Linkt, toll road or traffic fine notices demanding immediate payment.',
    signs: 'Urgent deadlines, threats of penalties and unfamiliar payment links.',
  },
  {
    number: '04',
    title: 'Banking and payment scams',
    description:
      'Messages pretending to come from banks or payment services.',
    signs: 'Suspicious transactions, account blocks or requests for passwords and verification codes.',
  },
  {
    number: '05',
    title: 'Hi Mum / Hi Dad scams',
    description:
      'Someone pretends to be a family member using a new phone number.',
    signs: 'An urgent request for money, often with an excuse about a lost or broken phone.',
  },
  {
    number: '06',
    title: 'Job and recruitment scams',
    description:
      'Fake recruiters offering easy money, remote work or unrealistic salaries.',
    signs: 'Upfront fees, requests for identity documents or payment to unlock tasks.',
  },
  {
    number: '07',
    title: 'Marketplace and rental scams',
    description:
      'Fake buyers, sellers, landlords or property listings.',
    signs: 'Deposits before inspections, unusual payment methods or pressure to move off-platform.',
  },
  {
    number: '08',
    title: 'Investment and romance scams',
    description:
      'Fraudsters build trust before asking for money or promoting fake investments.',
    signs: 'Guaranteed returns, cryptocurrency transfers or requests for financial help.',
  },
  {
    number: '09',
    title: 'Tech support scams',
    description:
      'Fake support staff claim your device or account has a serious problem.',
    signs: 'Requests for remote access, payment or passwords to fix an invented issue.',
  },
  {
    number: '10',
    title: 'Fake subscription and account alerts',
    description:
      'Messages claiming a subscription, account or payment is about to expire.',
    signs: 'Unexpected renewal charges, account closure threats or unfamiliar links.',
  },
];

export default function ScamTypes() {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <span className={styles.eyebrow}>KNOW THE SIGNS</span>

        <h1>Not all scams look the same.</h1>

        <p>
          From fake parcel deliveries to convincing job offers,
          learn about common scams targeting Australians.
        </p>
      </section>

      <section className={styles.grid}>
        {categories.map((category) => (
          <article className={styles.card} key={category.number}>
            <span className={styles.number}>{category.number}</span>

            <h2>{category.title}</h2>

            <p>{category.description}</p>

            <div className={styles.signs}>
              <strong>Watch out for</strong>
              <p>{category.signs}</p>
            </div>
          </article>
        ))}
      </section>

      <section className={styles.footer}>
        <h2>Something doesn't feel right?</h2>
        <p>You don't have to figure it out alone.</p>

        <Link href="/">Check a suspicious message →</Link>
      </section>
    </main>
  );
}
