import TrackedLink from '@/components/analytics/TrackedLink';
import PhotoCollage from '@/components/shared/PhotoCollage';
import { roundedCount } from '@/lib/homeTiles';
import { REGION } from '@/lib/site';
import s from './Home.module.css';

/** Homepage hero (Figma "Home page" 483:5268): "Making art is the new going
 *  out", the headline as the page's h1, an intro, the photo collage, then a
 *  live workshop count and the founding-member call to action (→ the waiting
 *  list). */
export default function HomeHero({ workshops }: { workshops: number }) {
  return (
    <section className={s.hero}>
      <p className={s.heroEyebrow}>Making art is the new going out</p>
      <h1 className={s.heroTitle}>
        <span className="sr-only">Art workshops and events across {REGION}: </span>
        <span className={s.heroLine}>Create connections</span>{' '}
        <em className={`${s.heroLine} ${s.heroAccent}`}>through art</em>
      </h1>
      <p className={s.heroIntro}>
        Discover workshops in your city, meet creative people, and find someone to go with
      </p>

      <PhotoCollage className={s.heroCollage} eager interactive />

      {workshops > 0 && (
        <p className={s.heroCount}>
          {roundedCount(workshops)} workshops in {REGION}
        </p>
      )}
      <TrackedLink href="/waiting-list" event="home_founding_member_click" params={{ from: 'home_hero' }} className={s.heroJoin}>
        Join as a founding member
      </TrackedLink>
    </section>
  );
}
