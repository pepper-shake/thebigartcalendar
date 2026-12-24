import Link from 'next/link';
import Article, { Figure } from '@/components/blog/article/Article';
import type { BlogPost } from '@/lib/blogPosts';

const A = '/blog/oldest-art-supply-stores-europe';

/** The shops in the text below, for the route's ItemList JSON-LD. Keep the two in step. */
export const SHOPS = [
  { name: 'La Maison du Pastel', city: 'Paris', country: 'FR', founded: '1720' },
  { name: 'Cartolibreria Lotti', city: 'Fabriano', country: 'IT', founded: '1735' },
  { name: 'Russell & Chapple', city: 'London', country: 'GB', founded: '1770' },
  { name: 'Pineider', city: 'Florence', country: 'IT', founded: '1774' },
  { name: 'Prantl', city: 'Munich', country: 'DE', founded: '1797' },
  { name: 'Poggi', city: 'Rome', country: 'IT', founded: '1825' },
  { name: 'Araújo & Sobrinho', city: 'Porto', country: 'PT', founded: '1829' },
  { name: 'L. Cornelissen & Son', city: 'London', country: 'GB', founded: '1855' },
  { name: 'Papelería Ferrer', city: 'Seville', country: 'ES', founded: '1856' },
  { name: 'Giulio Giannini e Figlio', city: 'Florence', country: 'IT', founded: '1856' },
  { name: 'Sennelier', city: 'Paris', country: 'FR', founded: '1887' },
];

/** Shown in the article and emitted as FAQPage JSON-LD by the route. */
export const FAQ = [
  {
    q: 'What is the oldest art supply store in Europe?',
    a: 'La Maison du Pastel in Paris has the oldest claim we found, dating itself to 1720. The exact year isn’t confirmed, and an older shop could still be out there.',
  },
  {
    q: 'What is the oldest art shop in London?',
    a: 'Russell & Chapple says it was founded in 1770. It began with twine and fabric, then became known for artists’ canvas.',
  },
  {
    q: 'What is the oldest stationery shop in Europe?',
    a: 'Cartolibreria Lotti in Fabriano, Italy, is the oldest we found. Its owner dates it to 1735.',
  },
  {
    q: 'What is Sennelier famous for?',
    a: 'Oil pastels and its own artists’ paints, sold from its shop on the Quai Voltaire in Paris since 1887.',
  },
];

function Out({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener">
      {children}
    </a>
  );
}

// The photos are Creative Commons: the author, source, licence and the crop must stay credited.
function Credit({ author, file, licence, licenceUrl }: { author: string; file: string; licence: string; licenceUrl: string }) {
  return (
    <>
      Photo: {author} / <Out href={file}>Wikimedia Commons</Out>, <Out href={licenceUrl}>{licence}</Out>, cropped
    </>
  );
}

// Anna's ranking of Europe's oldest art supply and stationery shops.
export default function OldestArtSupplyStores({ post }: { post: BlogPost }) {
  return (
    <Article
      post={post}
      kicker="Art supplies · Europe"
      variant="wide"
      lead="Some people travel for beaches. Some of us travel for a wall of pigment jars and a really good notebook."
    >
      <Figure
        src={`${A}/cornelissen.jpg`}
        alt="Green shopfront of L. Cornelissen & Son art shop in London"
        width={1920}
        height={1441}
        position="50% 78%"
        caption="L. Cornelissen & Son, London"
        credit={
          <Credit
            author="Gryffindor"
            file="https://commons.wikimedia.org/wiki/File:L_Cornelissen_Son_1.jpg"
            licence="CC BY-SA 3.0"
            licenceUrl="https://creativecommons.org/licenses/by-sa/3.0"
          />
        }
        priority
      />
      <p>
        If that’s you, welcome. These are the oldest art supply stores and stationery shops in Europe that we could
        find, and they still seem to be open. One has pastel roots going back to the 1700s. One exists because two
        newlyweds missed their boat. All of them are dangerous for your bank account.
      </p>
      <p>
        Quick heads-up: most of these dates come from the shops themselves, and very old paperwork is messy. Where a
        date is shaky, we’ll say so.
      </p>

      <h2>The top 5 oldest shops</h2>

      <h3>1. La Maison du Pastel, Paris (1720)</h3>
      <p>
        The main character of this list.{' '}
        <Out href="https://lamaisondupastel.com/history.php?lang=en">La Maison du Pastel</Out> makes soft pastels by
        hand and now has more than 2,000 shades. Yes, two thousand.{' '}
        <Out href="https://nuvomagazine.com/magazine/winter-2016/la-maison-du-pastel">Degas was a customer</Out>, which
        is a pretty solid review.
      </p>
      <p>
        The Roché family has run it since around 1880. The 1720 start date isn’t fully proven, but the shop’s
        18th-century roots check out.
      </p>
      <ul>
        <li>
          <strong>What to buy:</strong> Roché soft pastels, even if it’s just a few.
        </li>
        <li>
          <strong>Good to know:</strong> opening hours are very limited, so get in touch before you go.
        </li>
      </ul>

      <h3>2. Cartolibreria Lotti, Fabriano (1735)</h3>
      <p>
        Fabriano is the Italian town famous for paper, so of course it has a legendary paper shop. The owner says it
        has been passed down in the family{' '}
        <Out href="https://www.qdmnotizie.it/fabriano-la-storica-cartolibreria-lotti-non-si-arrende-ai-distributori-online-aperta-da-300-anni/">
          since 1735
        </Out>
        , with no breaks. That’s nearly 300 years of zero days off, historically speaking.
      </p>
      <ul>
        <li>
          <strong>What to buy:</strong> handmade Fabriano paper.
        </li>
        <li>
          <strong>Good to know:</strong> it’s a small shop, so call before making the trip.
        </li>
      </ul>

      <h3>3. Russell &amp; Chapple, London (1770)</h3>
      <p>
        This is the oldest one we found in the UK. It didn’t start out arty at all: an early directory lists it for{' '}
        <Out href="https://www.russellandchapple.co.uk/ecatalogue/files/assets/common/downloads/page0003.pdf">
          “Stirrups and Twine”
        </Out>
        . Then came theatre curtains, and now it’s the place for artists’ canvas. Honestly, a great glow-up.
      </p>
      <ul>
        <li>
          <strong>What to buy:</strong> canvas, linen and stretcher bars.
        </li>
        <li>
          <strong>Find it:</strong> 30-31 Store Street, Bloomsbury.
        </li>
      </ul>

      <h3>4. Pineider, Florence (1774)</h3>
      <p>
        The fancy one. <Out href="https://www.pineider.com/us/discover-the-story">Pineider</Out> opened on what is now
        Piazza della Signoria, selling calling cards and engraved stationery. It counts Byron and Dickens among its
        past clients. Very “I only reply by letter” energy.
      </p>
      <ul>
        <li>
          <strong>What to buy:</strong> writing paper or a fountain pen.
        </li>
        <li>
          <strong>Find it:</strong> Lungarno degli Acciaiuoli, right by the river.
        </li>
      </ul>

      <h3>5. Prantl, Munich (1797)</h3>
      <p>
        <Out href="https://www.prantl.com/en/">Prantl</Out> used to supply the Bavarian royal court, and it still does
        beautiful engraved stationery. Writer{' '}
        <Out href="https://www.munich.travel/en/topics/shopping-design/christmas-cribs-chocolates-and-gingerbread-hearts">
          Thomas Mann
        </Out>{' '}
        used its paper. It may even be older than 1797, because that’s just the first time it shows up in the records.
      </p>
      <ul>
        <li>
          <strong>What to buy:</strong> engraved cards or a monogram set, if you’re feeling royal.
        </li>
        <li>
          <strong>Find it:</strong> Brienner Straße 11.
        </li>
      </ul>
      <Figure
        src={`${A}/prantl.jpg`}
        alt="Brass sign of Prantl stationery shop in Munich"
        width={1920}
        height={1080}
        phoneRatio="16 / 9"
        caption="The brass sign at Prantl, Munich"
        credit={
          <Credit
            author="Mattes"
            file="https://commons.wikimedia.org/wiki/File:M%C3%BCnchen_%E2%80%94_Brienner_Strasse_11_(Fr._Ant._Prantl_1797_GmbH).jpg"
            licence="CC BY 2.0 DE"
            licenceUrl="https://creativecommons.org/licenses/by/2.0/de/deed.en"
          />
        }
      />

      <h2>Six more historic shops worth the trip</h2>
      <ul>
        <li>
          <strong>Poggi, Rome (1825):</strong> an art shop near the Pantheon where{' '}
          <Out href="https://wantedinrome.com/yellowpage/poggi-serving-rome-artists-since-1825.html">
            Cy Twombly and Giorgio de Chirico
          </Out>{' '}
          bought supplies. The old shop sign alone deserves a photo.
        </li>
        <li>
          <strong>Araújo &amp; Sobrinho, Porto (1829):</strong> a stationery shop{' '}
          <Out href="https://araujoesobrinho.pt/en/blogs/blog/papelarias-historicas-portugal-araujo-sobrinho">
            still in the same family
          </Out>
          , inside a gorgeous blue-tiled building. Go for pens and notebooks.
        </li>
      </ul>
      <Figure
        src={`${A}/araujo-sobrinho.jpg`}
        alt="Blue-tiled Araújo & Sobrinho building in Porto"
        width={1920}
        height={1440}
        position="50% 100%"
        caption="Araújo & Sobrinho, Porto"
        credit={
          <Credit
            author="Silvia Santos"
            file="https://commons.wikimedia.org/wiki/File:Edif%C3%ADcio_Araujo_%26_Sobrinho_01.jpg"
            licence="CC BY-SA 3.0"
            licenceUrl="https://creativecommons.org/licenses/by-sa/3.0"
          />
        }
      />
      <ul>
        <li>
          <strong>L. Cornelissen &amp; Son, London (1855):</strong> green shopfront, gold letters, shelves of pigment.{' '}
          <Out href="https://10magazine.com/l-cornelissen-son-tm64/">Lucian Freud</Out> had his favourite yellow paint
          set aside here. Go for pigments and gold leaf supplies.
        </li>
        <li>
          <strong>Papelería Ferrer, Seville (1856):</strong> the founders{' '}
          <Out href="https://sevillasecreta.co/en/opens-second-location-papeleria-ferrer-oldest-spain-third-europe-sevilla/">
            missed their ship to America
          </Out>
          , rented a shop to sell ink while they waited, and simply never left. Best plot twist on the list.
        </li>
      </ul>
      <Figure
        src={`${A}/papeleria-ferrer.jpg`}
        alt="Papelería Ferrer stationery shop windows in Seville"
        width={1920}
        height={1440}
        position="50% 18%"
        caption="Papelería Ferrer, Seville"
        credit={
          <Credit
            author="CarlosVdeHabsburgo"
            file="https://commons.wikimedia.org/wiki/File:Papeler%C3%ADa_Ferrer.jpg"
            licence="CC BY-SA 4.0"
            licenceUrl="https://creativecommons.org/licenses/by-sa/4.0"
          />
        }
      />
      <ul>
        <li>
          <strong>Giulio Giannini e Figlio, Florence (1856):</strong> marbled paper and bookbinding by the{' '}
          <Out href="https://italia-sumisura.it/en/?p=3688">sixth generation</Out> of the same family, on Piazza Pitti.
        </li>
        <li>
          <strong>Sennelier, Paris (1887):</strong> the baby of this list. The company says its oil pastels were
          created after a request{' '}
          <Out href="https://www.sennelier-colors.com/en/From-cezanne-picasso-secret-stories-sennelier-colours_fiche_18356.html">
            for Picasso
          </Out>{' '}
          in 1948. Go for the oil pastels, obviously.
        </li>
      </ul>

      <h2>How to plan an art supply trip</h2>
      <p>You can visit several of these in one weekend:</p>
      <ul>
        <li>
          <strong>London:</strong> Russell &amp; Chapple and L. Cornelissen &amp; Son are both in Bloomsbury.
        </li>
        <li>
          <strong>Paris:</strong> La Maison du Pastel is at 20 rue Rambuteau, and Sennelier is on the Quai Voltaire,
          across from the Louvre.
        </li>
        <li>
          <strong>Florence:</strong> Pineider and Giannini are on opposite sides of the Arno.
        </li>
      </ul>
      <p>
        Bring a tote bag. Check opening hours the day before. Set a budget, then make peace with ignoring it.
      </p>
      <p>
        Going to Porto for Araújo &amp; Sobrinho? See the <Link href="/cities/porto">art events in Porto</Link> while
        you’re there. And once the new supplies are home, <Link href="/workshops">find an art workshop</Link> to use
        them in.
      </p>

      <h2>FAQ</h2>
      {FAQ.flatMap((f) => [<h3 key={f.q}>{f.q}</h3>, <p key={`${f.q}-a`}>{f.a}</p>])}

      <h2>The takeaway</h2>
      <p>
        You can order a sketchbook online in ten seconds. But these shops have outlived empires, wars and the invention
        of email, and they’re still here selling good paper. Go say hi, and buy the pastel.
      </p>
      <p>Which one are you visiting first?</p>
    </Article>
  );
}
