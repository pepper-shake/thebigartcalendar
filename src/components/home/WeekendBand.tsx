import CardType from '@/components/events/CardType';
import { eventSlug } from '@/lib/slug';
import type { WeekendSummary } from '@/lib/weekendSummary';
import WeekendTabs from './WeekendTabs';
import s from './Home.module.css';

/** "Art events this weekend" (Figma "Home page" 523:9895, 2026-12-11): the
 *  homepage band under the hero. The weekend's dates, the title and "See
 *  what's on this weekend" (→ the selected city's weekend page), a tab per
 *  city with something on, then four Card type small cards for that city.
 *  Every city's cards are rendered here (crawlable); WeekendTabs only shows
 *  one at a time. The page shows Editor's choice instead on a quiet weekend. */
export default function WeekendBand({ weekend }: { weekend: WeekendSummary }) {
  if (!weekend.top) return null;
  const cities = weekend.cities.filter((c) => weekend.cards[c.slug]?.length);

  return (
    <WeekendTabs label={weekend.label} cities={cities}>
      {cities.map((c) => (
        <div key={c.slug} className={`${s.wrap} ${s.grid}`}>
          {weekend.cards[c.slug].map((e, i) => (
            <CardType
              key={e.id}
              event={e}
              className={s.item}
              track={{ event: 'weekend_card_click', params: { item: eventSlug(e), position: i + 1, city: c.slug } }}
            />
          ))}
        </div>
      ))}
    </WeekendTabs>
  );
}
