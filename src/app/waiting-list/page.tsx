import type { Metadata } from 'next';
import { absoluteUrl } from '@/lib/site';
import SiteFooter from '@/components/layout/SiteFooter';
import JsonLd from '@/components/seo/JsonLd';
import WaitlistForm from './WaitlistForm';
import s from './WaitingList.module.css';

export const metadata: Metadata = {
  title: 'Join the waiting list',
  description:
    'Make art with people, not alone. Join the waiting list for The Big Art Calendar community: find workshops and the people going to them in Lisbon and Porto.',
  alternates: { canonical: absoluteUrl('/waiting-list') },
};

const FEATURES = [
  { title: 'See who’s going', text: 'Mark the workshops you’re going to and see who else from the community will be there.' },
  { title: 'Go together', text: 'We suggest small groups of people who like the same things, so you never have to go alone.' },
  { title: 'Monthly challenges', text: 'A theme each month. Make something, share it, meet the others at a sketch walk.' },
  { title: 'Made here walls', text: 'After every workshop, see what people made — and share your own.' },
];

const PERKS = [
  { title: 'A founding member badge', text: 'On your profile, for good.' },
  { title: 'The first sketch walk in Lisbon', text: 'A small, free meetup to start the community — you’ll get the invite first.' },
  { title: 'A say in what we build', text: 'Founding members get a short survey and early previews.' },
];

const FAQ = [
  { q: 'Is it free?', a: 'Yes. Finding events and people will always be free.' },
  { q: 'When does it open?', a: 'We’re starting small in Lisbon. You’ll get an email as soon as your spot is ready.' },
  { q: 'Will you share my email?', a: 'No. We only use it to tell you about The Big Art Calendar.' },
  { q: 'Can I still use the calendar now?', a: 'Of course — everything you can do today stays open to everyone.' },
];

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
};

// Figma "Calendar" → "Waiting list — Desktop" (518:9263). See
// docs/product/waiting-list.md.
export default function WaitingListPage() {
  return (
    <div className={s.page}>
      <main className={s.main}>
        <section className={s.hero} aria-labelledby="waitlist-title">
          <div className={s.intro}>
            <h1 id="waitlist-title" className={s.title}>
              Make art with people, not alone
            </h1>
            <p className={s.lead}>
              We’re turning The Big Art Calendar into a place to find workshops and the people going to them. Join the
              waiting list and be one of the first members in Portugal.
            </p>
          </div>
          <WaitlistForm />
        </section>

        <section className={s.coming} aria-labelledby="coming-title">
          <h2 id="coming-title" className={s.h2}>
            What’s coming
          </h2>
          <ul className={s.features}>
            {FEATURES.map((f) => (
              <li key={f.title} className={s.feature}>
                <h3 className={s.featureTitle}>{f.title}</h3>
                <p className={s.featureText}>{f.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={s.founding} aria-labelledby="founding-title">
          <h2 id="founding-title" className={`${s.h2} ${s.foundingTitle}`}>
            Why join early
          </h2>
          <ol className={s.perks}>
            {PERKS.map((p, i) => (
              <li key={p.title} className={s.perk}>
                <span className={s.perkNumber} aria-hidden>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className={s.perkText}>
                  <h3 className={s.itemTitle}>{p.title}</h3>
                  <p className={s.itemText}>{p.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.faq} aria-labelledby="faq-title">
          <h2 id="faq-title" className={s.h2}>
            Questions
          </h2>
          <dl className={s.questions}>
            {FAQ.map(({ q, a }) => (
              <div key={q} className={s.question}>
                <dt className={s.itemTitle}>{q}</dt>
                <dd className={s.itemText}>{a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
      <JsonLd data={faqJsonLd} />
      <SiteFooter flush />
    </div>
  );
}
