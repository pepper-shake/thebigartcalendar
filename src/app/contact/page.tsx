import type { Metadata } from 'next';
import ContactForm from './ContactForm';
import { absoluteUrl } from '@/lib/site';
import SiteFooter from '@/components/layout/SiteFooter';
import s from './Contact.module.css';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with The Big Art Calendar team — suggest an event source, report an issue, or just say hello.',
  alternates: { canonical: absoluteUrl('/contact') },
};

const EMAIL = 'joyoflittlething@gmail.com';

// Figma "Contact" 448:3139.
export default function ContactPage() {
  return (
    <div className="min-h-full flex flex-col" style={{ backgroundColor: 'var(--page)' }}>
      <main className={`flex-1 ${s.section}`}>
        <div className={s.intro}>
          <h1 className={s.title}>Contact</h1>
          <div className={s.lead}>
            <p>
              The Big Art Calendar is a little project made with a lot of love for art, curiosity, and the joy of
              discovering something beautiful every day.
            </p>
            <p>
              If you have a question, an idea, a suggestion, or simply want to share what you think, I&apos;d be very
              happy to hear from you
            </p>
          </div>
          <a href={`mailto:${EMAIL}`} className={s.email}>
            {EMAIL}
          </a>
        </div>
        <ContactForm />
      </main>
      <SiteFooter flush />
    </div>
  );
}
