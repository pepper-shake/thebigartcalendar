import Link from 'next/link';
import Article, { Figure, InfoRow, KeyInfo, Note } from '@/components/blog/article/Article';
import type { BlogPost } from '@/lib/blogPosts';

export const GUGGENHEIM_AD_URL = 'https://guggenheimabudhabi.ae';
const A = '/blog/guggenheim-abu-dhabi-opens-frank-gehry';
// The Louvre Abu Dhabi photo is from this Instagram post (credited in its caption).
const LOUVRE_PHOTO_URL = 'https://www.instagram.com/p/CUiO9dih3D3/';
// The cone-interior photo is from ARTnews's review (its own credit line couldn't be read).
const CONE_PHOTO_URL = 'https://www.artnews.com/art-news/reviews/guggenheim-abu-dhabi-review-frank-gehry-1234810348/';

// The reports this post is based on (opening-day coverage, plus The National on the collection).
const SOURCES = [
  {
    name: 'CNN',
    url: 'https://kesq.com/entertainment/cnn-style/2026/12/11/20-years-in-the-making-frank-gehrys-final-masterpiece-opens/',
  },
  { name: 'Wallpaper*', url: 'https://www.wallpaper.com/architecture/guggenheim-abu-dhabi-opens-uae' },
  { name: 'AFAR', url: 'https://www.afar.com/magazine/visiting-the-guggenheim-abu-dhabi-tickets-hours-tips' },
  {
    name: 'Gulf News',
    url: 'https://gulfnews.com/uae/abu-dhabi/guggenheim-abu-dhabi-opens-on-friday-dec-11-2026-practical-things-you-need-to-know-before-you-go-1.500775136',
  },
  {
    name: 'The National',
    url: 'https://www.thenationalnews.com/arts-culture/art-design/2025/11/21/pollock-rothko-warhol-and-basquiat-first-details-of-guggenheim-abu-dhabi-collection',
  },
];

// News: the Guggenheim Abu Dhabi opened on 11 December 2026.
export default function GuggenheimAbuDhabi({ post }: { post: BlogPost }) {
  return (
    <Article
      post={post}
      kicker="News · Abu Dhabi"
      variant="wide"
      lead={
        <>
          A museum the art world has waited exactly twenty years for has just opened, and yes, it is one of the
          final projects of the legendary Frank Gehry.
        </>
      }
    >
      <Figure
        src={`${A}/abu-dhabi-aerial.jpg`}
        alt="Aerial view of the Guggenheim Abu Dhabi at sunset: cones and sand-coloured blocks on a square of land in turquoise water, the city behind"
        width={1383}
        height={778}
        caption="Guggenheim Abu Dhabi, Saadiyat Island"
        priority
      />
      <p>
        Remember that famous titanium-clad museum in Bilbao? Well, its younger (and the world&apos;s largest)
        sibling opened its doors on Saadiyat Island in Abu Dhabi on 11 December. It was first announced back in
        2006, and now, twenty years later, construction has finally come to an end. Gehry, who died in December
        2025, didn&apos;t live to see it open.
      </p>
      <Figure
        src={`${A}/bilbao.jpg`}
        alt="The curving titanium walls of the Guggenheim Bilbao, with a tall sculpture of stacked mirrored steel balls in front"
        width={1920}
        height={1278}
        caption={
          <>
            The older sibling: Gehry&apos;s titanium-clad Guggenheim Bilbao (1997), with Anish Kapoor&apos;s{' '}
            Tall Tree &amp; the Eye
          </>
        }
      />

      <h2>An ancient cooling system, tucked inside giant cones</h2>
      <p>
        From the outside, it might look like a chaotic collection of cubes and massive cones. But the cones are
        actually a modern take on the traditional Arab wind tower, the barjeel.
      </p>
      <p>
        Long before air-conditioning, houses around the Gulf were cooled by these towers: tall chimneys that catch
        the breeze high above the street and let the hot air, which rises, escape at the top. No machines, just
        the shape of the building working with the wind and the heat.
      </p>
      <p>
        <strong>Gehry took that idea and scaled it up to a museum:</strong>
      </p>
      <ul>
        <li>
          <strong>Ten cones</strong>, the tallest about 88 metres high. Nine are wrapped in stainless-steel mesh; the one
          on top is clad in onyx and glass and lets light into the central atrium.
        </li>
        <li>
          <strong>Giant exhaust vents</strong>. Hot air rises up through the cones and out, drawing air through the spaces
          below.
        </li>
        <li>
          <strong>Shade for the courtyards</strong>. Below the cones are open courtyards and terraces, shaded from the sun
          and open to the sea breeze. That is why the museum has almost twice as much outdoor exhibition space as
          indoor.
        </li>
      </ul>
      <Figure
        src={`${A}/cone-interior.jpg`}
        alt="Looking straight up inside one of the cones: curved steel mesh panels on a lattice of beams, rising to a round opening of blue sky"
        width={2000}
        height={1125}
        caption={
          <>
            Looking up inside one of the cones: steel mesh over a lattice frame, open to the sky · Photo:{' '}
            <a href={CONE_PHOTO_URL} target="_blank" rel="noopener">
              via ARTnews
            </a>
          </>
        }
      />

      <h2>Why there are no conventional pathways</h2>
      <p>
        Inside there are 28 galleries, but don&apos;t expect any dull, rigid wayfinding: no long corridors, no
        numbered route from the first room to the last.
      </p>
      <p>
        The museum is laid out like an Eastern city, with inner courtyards and footbridges. Narrow passages open
        suddenly into wide, shaded courtyards, just as lanes do in an old town, and glass bridges cross the central
        atrium. You simply wander through, choosing your own path as you go. Even the curators followed the idea:
        the collection is hung by theme rather than by date, so you can dip in and out wherever you like.
      </p>
      <Figure
        src={`${A}/atrium-glass-stairs.jpg`}
        alt="Frosted-glass stairs and bridges crossing the museum's tall atrium, under a warm-lit timber lattice that rises to a skylight"
        width={1333}
        height={2000}
        caption="Inside: glass stairs and bridges cross the atrium, with no set route · Photo: courtesy of Guggenheim Abu Dhabi"
      />

      <h2>What&apos;s there to see</h2>
      <p>
        Beyond the walls and the architecture? The collection has been in the making since 2009, with works by
        artists from Andy Warhol and Mark Rothko to a 7-metre-tall sculpture by Takashi Murakami.
      </p>
      <p>
        There is also a dedicated exhibition, Frank Gehry and Guggenheim Abu Dhabi: To Build a Museum, showing the original models and sketches made by Gehry himself.
      </p>
      <p>
        Now, on a single island in Abu Dhabi, you&apos;ll find both the Louvre, designed by Jean Nouvel, and the
        Guggenheim, designed by Frank Gehry.
      </p>
      <Figure
        src={`${A}/louvre-abu-dhabi.jpg`}
        alt="Under the Louvre Abu Dhabi's lattice dome: white cube buildings and steps around a still pool, dappled with spots of light"
        width={1440}
        height={1440}
        caption={
          <>
            Next door: Jean Nouvel&apos;s Louvre Abu Dhabi and its &ldquo;rain of light&rdquo; dome · Photo:{' '}
            <a href={LOUVRE_PHOTO_URL} target="_blank" rel="noopener">
              @nahid_uae on Instagram
            </a>
          </>
        }
      />

      <KeyInfo title="Plan your visit">
        <InfoRow label="Opened">Friday 11 December 2026</InfoRow>
        <InfoRow label="Where">Saadiyat Cultural District, Saadiyat Island, Abu Dhabi, UAE</InfoRow>
        <InfoRow label="Hours">Mon–Thu 10:00–18:30 · Fri–Sun 10:00–22:00 (last entry an hour before closing)</InfoRow>
        <InfoRow label="Tickets">AED 70 for adults; free for under-18s, with other concessions</InfoRow>
        <InfoRow label="Getting there">Bus 94 from the city centre; a free shuttle links the Saadiyat museums</InfoRow>
        <InfoRow label="Allow">Two to three hours</InfoRow>
        <InfoRow label="More">
          <a href={GUGGENHEIM_AD_URL} target="_blank" rel="noopener">
            Guggenheim Abu Dhabi ↗
          </a>
        </InfoRow>
      </KeyInfo>

      <p>
        Abu Dhabi is a long way from the art events we usually list, but this one is worth knowing about. For
        what&apos;s on closer to home, see <Link href="/calendar">the calendar</Link>.
      </p>

      <Note>
        Please note: early reports differ on some figures (the number of galleries and the floor area), and
        concession rules may change. Check the museum&apos;s website before you go.
      </Note>

      <p className="text-[15px] leading-6 opacity-70" style={{ fontFamily: 'var(--font-meta)' }}>
        Sources:{' '}
        {SOURCES.map((s, i) => (
          <span key={s.url}>
            {i > 0 && ', '}
            <a href={s.url} target="_blank" rel="noopener">
              {s.name}
            </a>
          </span>
        ))}
        .
      </p>
    </Article>
  );
}
