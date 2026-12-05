import Link from 'next/link';
import type { ArtEvent } from '@/types';
import CardTypeSmall from '@/components/events/CardTypeSmall';
import { eventSlug } from '@/lib/slug';
import { MONTH_NAMES } from '@/lib/calendarUtils';
import { EVENT_TYPES } from '@/lib/eventTypes';
import s from './Home.module.css';

/** "Editor's choice in November" (Figma "Home page" 523:9895): four equal event
 *  cards on a #F2EFE4 band, with links to the type hubs on the label row. */
export default function EditorChoice({
  events,
  curated,
  month,
  activeTypes,
}: {
  events: ArtEvent[];
  curated: boolean;
  /** 1–12 */
  month: number;
  activeTypes: string[];
}) {
  if (!events.length) return null;
  const hubs = EVENT_TYPES.filter((t) => activeTypes.includes(t.type));

  return (
    <section id="this-month" aria-labelledby="editor-choice" className={s.band}>
      <div className={`${s.wrap} ${s.label}`}>
        <h2 id="editor-choice">
          {curated ? 'Editor’s choice' : 'Coming up'} in <Link href="/calendar">{MONTH_NAMES[month - 1]}</Link>
        </h2>
        {hubs.length > 0 && (
          <nav aria-label="Event types" className={s.tags}>
            {hubs.map((t) => (
              <Link key={t.slug} href={`/${t.slug}`}>
                #{t.slug}
              </Link>
            ))}
          </nav>
        )}
      </div>

      <div className={`${s.wrap} ${s.grid}`}>
        {events.map((e, i) => (
          <CardTypeSmall
            key={e.id}
            event={e}
            className={s.item}
            track={{ event: 'editor_choice_click', params: { item: eventSlug(e), position: i + 1 } }}
          />
        ))}
      </div>
    </section>
  );
}
