// Short editorial "story" blocks for event pages — see docs/product/event-stories.md.
//
// Keyed by the event's `sourceUrl`, so every session of a recurring workshop
// (each Artlier date, each OPAR day) shows the same story. When one source page
// lists different events (Absent's Luma link), `title` narrows the match.
//
// Rules: every fact comes from the event's own source text — nothing invented.
// `reviewed: false` = written by Claude, live but not yet checked by the editor.

export type EventStory = {
  sourceUrl: string;
  /** Only when the source URL is shared by several events: the exact title. */
  title?: string;
  /** The angle the story takes (craft, idea, place, object…) — for review only. */
  angle: string;
  body: string;
  /** Finishes "For you if …". */
  forYouIf: string;
  reviewed: boolean;
};

export const EVENT_STORIES: EventStory[] = [
  {
    sourceUrl: 'https://luma.com/fj8cp4ri',
    title: 'Who Uses Typewriters Anyway? - a holiday letter writing workshop',
    angle: 'the machines',
    body: 'A Swiss Hermes, a German Olympia, an Italian Olivetti: the typewriters rotate every 15 minutes, so you can compare keys and typefaces until one feels like yours. They come from Jessie of CasaTempo, a PhD biomedical engineer who caught the typewriter bug and has hand-restored over half of the hundreds of machines filling her flat. Write holiday letters or notes to your new-year self, then finish them with dried flowers, ribbon and a wax seal. It’s at Absent, the phone-free café in Príncipe Real, so your phone stays in a pouch for two hours.',
    forYouIf: 'a text message won’t do this December.',
    reviewed: false,
  },
  {
    sourceUrl: 'https://artlier.pt/workshops/p/kintsugi-moderno',
    angle: 'the idea',
    body: 'Kintsugi mends broken ceramics by tracing the cracks in gold, so the break becomes the most visible part of the piece instead of something to hide. Behind it sits wabi-sabi thinking: impermanence, asymmetry, accepting change. In two hours at Artlier you’ll learn the basics through a mix of traditional and modern steps, and take a repaired piece home. Taught in English.',
    forYouIf: 'you’ve ever kept something broken because throwing it away felt wrong.',
    reviewed: false,
  },
  {
    sourceUrl: 'https://artlier.pt/workshops/p/herbario-criativo-cianotipia',
    angle: 'the craft',
    body: 'Here the photographic emulsion comes out of the vegetable patch. Alongside cyanotype, you’ll make anthotypes: prints coloured with emulsions made from plants, (micro)algae and vegetables, gathered in the garden on the day. Starting from a herbarium collection, the three hours move from a short history of these photographic and scientific processes, to mixing solutions and pigments, to laying out specimens, exposing them to the sun and developing the prints. In Portuguese and English.',
    forYouIf: 'you like your photography slow and your darkroom outdoors.',
    reviewed: false,
  },
  {
    sourceUrl: 'https://artlier.pt/workshops/p/nerikomi',
    angle: 'the craft + the idea',
    body: 'In nerikomi the pattern isn’t painted on, it runs right through the clay. You tint white clay with ceramic pigments, then stack, combine and cut it until the design appears inside the material. This session is built around Ma (間), the Japanese idea of the space between things: the plain white clay you leave matters as much as the pattern. You’ll shape small pieces in plaster moulds. Three hours, beginners welcome, taught in English.',
    forYouIf: 'you love pattern but are tired of surfaces.',
    reviewed: false,
  },
  {
    sourceUrl: 'https://artlier.pt/workshops/p/pintura-sabor-mercearia',
    angle: 'the place',
    body: 'The still life is whatever’s in season: fruit, everyday groceries, things from nature. For the first À Volta do Bairro, Artlier’s series bringing together spaces and people in Campo de Ourique, the painting class leaves its studio and sets up at Merceria Sabor. The evening runs from looking and composing, through trying out materials and techniques, to one finished painting in your own interpretation. Portuguese and English.',
    forYouIf: 'you’d rather paint a pear than a photo of one.',
    reviewed: false,
  },
  {
    sourceUrl: 'https://retrosaria.rosapomar.com/products/leather-notebook-cover-with-rui-daniel',
    angle: 'the object',
    body: 'A bullet-journal cover that holds three notebooks, with elastic closures and pockets for pens and cards, designed, cut, punched and hand-sewn by you in three hours. Rui Daniel of Normal Bags takes you through the whole sequence: choosing the leather, marking, cutting, punching, stitching, fitting the elastics, finishing. You choose the colours of the leather, thread and elastic. No experience needed, ages 14+, taught in Portuguese with help in English, all materials included.',
    forYouIf: 'you have more notebooks than places to keep them.',
    reviewed: false,
  },
  {
    sourceUrl: 'https://retrosaria.rosapomar.com/products/masterclass-camisola-sem-costuras',
    angle: 'the challenge',
    body: 'A sweater knitted to your own measurements, from the top down, with no seams to sew. Rosa Pomar teaches this project course herself over two full Wednesdays, and each student designs and knits their own. It’s not a first class: you need to be comfortable with knit, purl and rib, read yarn labels, and do the homework emailed beforehand. Without it, you can’t attend. Bring natural-fibre yarn for 4 mm needles or thicker, plus markers, a tape measure, scissors and a notebook.',
    forYouIf: 'you can knit but have never made something that actually fits.',
    reviewed: false,
  },
  {
    sourceUrl: 'https://gulbenkian.pt/en/agenda/drawing-places-with-the-cam-collection/',
    angle: 'the idea',
    body: 'More than fifty artists from the CAM Collection, from the 1950s to today, all working around one idea: place, and how we mark it out, build it, live in it and map it. This 90-minute guided tour moves through painting, sculpture, installation, drawing, photography and video in the Nave and Mezzanine. Worth knowing: it’s booked for groups of 10–25 (schools, universities, senior academies), ages 15+, in Portuguese or English.',
    forYouIf: 'you teach and want a way into contemporary art through something everyone has: a place.',
    reviewed: false,
  },
  {
    sourceUrl: 'https://oparperfumes.com/pages/book-perfume-session',
    angle: 'what you leave with',
    body: 'You leave with 100 ml of Eau de Parfum that no one else has, and your formula stays on file so you can order it again. At OPAR’s perfume lab a “nose guide” works with you, using ingredients sourced from Grasse, to build a scent around you. The price is the bottle itself. Sessions are for one to three people; for larger groups, email OPAR.',
    forYouIf: 'smell is the one sense you’ve never designed for.',
    reviewed: false,
  },
  {
    sourceUrl: 'https://retrosaria.rosapomar.com/products/punch-needle-with-rita-kroh',
    angle: 'the craft',
    body: 'Three or four colours of wool, one finished piece, and the basic stitches to carry on at home. Rita Kroh also covers how different needles, yarns and fabrics combine, how to finish a piece properly, and other things the technique can be used for. Yarn and fabric are included. Bring a 15 cm frame and a fine 3 mm needle, or buy both at the Retrosaria on the day. No experience needed, ages 14+, taught in Portuguese with help in English.',
    forYouIf: 'you want to try textile art without learning to knit first.',
    reviewed: false,
  },
];

/** The story for an event, if one has been written. */
export function storyFor(event: { sourceUrl?: string; title: string }): EventStory | undefined {
  if (!event.sourceUrl) return undefined;
  // Case-insensitive: the site re-cases titles for display ("Who uses typewriters…").
  const title = event.title.toLowerCase();
  return EVENT_STORIES.find((s) => s.sourceUrl === event.sourceUrl && (!s.title || s.title.toLowerCase() === title));
}
