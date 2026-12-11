import Link from 'next/link';
import TrackedLink from '@/components/analytics/TrackedLink';
import WeekendCityChips from '@/components/weekend/WeekendCityChips';
import { eventSlug } from '@/lib/slug';
import { eventKindLine, eventVenueLine } from '@/lib/eventLabels';
import type { WeekendSummary } from '@/lib/weekendSummary';
import s from './Home.module.css';

const DAY_ABBR = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** "Sat 12 · 11:00": the event's day this weekend (a show that opened earlier
 *  reads as the weekend's Saturday) and its start time. */
function when(date: string, sat: string, startTime?: string): string {
  const d = new Date(`${date < sat ? sat : date}T00:00:00Z`);
  return `${DAY_ABBR[d.getUTCDay()]} ${d.getUTCDate()}${startTime ? ` · ${startTime}` : ''}`;
}

/** Homepage "This weekend" band, between the hero and Editor's choice
 *  (docs/product/this-weekend.md; not in Figma): the weekend's dates, the
 *  busiest city's count, chips for every city with something on, three picks
 *  and a button to the weekend page. Hidden on a quiet weekend. */
export default function WeekendBand({ weekend, sat }: { weekend: WeekendSummary; sat: string }) {
  const { top } = weekend;
  if (!top) return null;
  const href = `/cities/${top.slug}/this-weekend`;

  return (
    <section aria-labelledby="this-weekend" className={s.weekend}>
      <div className={s.weekendInner}>
        <div className={s.weekendIntro}>
          <p className={s.weekendEyebrow}>This weekend · {weekend.label}</p>
          <h2 id="this-weekend" className={s.weekendTitle}>
            <Link href={href}>
              {top.count} art event{top.count === 1 ? '' : 's'} in {top.name}
            </Link>
          </h2>
          {weekend.cities.length > 1 && (
            <WeekendCityChips cities={weekend.cities} current={top.slug} label="This weekend by city" />
          )}
        </div>

        <div className={s.weekendList}>
          {weekend.picks.length > 0 && (
            <ul>
              {weekend.picks.map((e) => (
                <li key={e.id}>
                  <Link href={`/events/${eventSlug(e)}`} prefetch={false} className={s.weekendPick}>
                    <span className={s.weekendMeta}>
                      {when(e.date, sat, e.startTime)} · {eventKindLine(e)}
                    </span>
                    <span className={s.weekendPickTitle}>{e.title}</span>
                    <span className={s.weekendMeta}>{eventVenueLine(e)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <TrackedLink href={href} event="weekend_shortcut_click" params={{ from: 'home', city: top.slug }} className={s.heroJoin}>
            See what&apos;s on this weekend →
          </TrackedLink>
        </div>
      </div>
    </section>
  );
}
