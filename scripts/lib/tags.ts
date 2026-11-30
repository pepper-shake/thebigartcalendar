// Topic tags from an event's own title + description, for parsers that have no
// per-event tags of their own. Before this, those parsers stamped one fixed
// list on every event from a source — Fable (a bookshop) tagged its embroidery
// workshop #books, She's Got You tagged its Christmas party #workshop.
//
// Tags describe what the event is about (medium, craft, audience), never the
// city or the event type: those are shown on the page already.

const TOPICS: [string, RegExp][] = [
  ['ceramics', /\b(ceramic|cer[aâ]mica|pottery|olaria|clay|barro|wheel[- ]?throwing|handbuilding)/],
  ['painting', /\b(painting|pintura|paint\b|acrylic|oil paint|gouache)/],
  ['watercolour', /\b(watercolou?r|aguarela)/],
  ['drawing', /\b(drawing|desenho|sketch|life drawing|illustration|ilustra[cç][aã]o)/],
  ['collage', /\b(collage|vision board)/],
  ['printmaking', /\b(printmaking|linocut|linogravura|screen ?print|serigrafia|etching|gravura|risograph|monotype|lithograph)/],
  ['embroidery', /\b(embroider|bordado|punch[- ]needle|arraiolos|cross[- ]stitch)/],
  ['textiles', /\b(textile|weaving|tecelagem|knit|crochet|macram[eé]|felting|feltragem|sewing|costura|tape[cç]aria|tapestry|quilt|patchwork|spinning|fia[cç][aã]o|latch hook|tricot|shibori|eco-print|tingimento|camisola|basket|cestaria|fabric|furoshiki|kinusaiga)/],
  ['jewellery', /\b(jewel|joalharia|lost[- ]wax|ring making|earring)/],
  ['photography', /\b(photograph|fotografia|cyanotype|cianotipia|darkroom|film camera)/],
  ['writing', /\b(writing|escrita|writer|poetry|poem|poesia|fiction|journaling|typewriter)/],
  ['books', /\b(book club|reading|leitura|bookbinding|encaderna[cç][aã]o|zine|storytime|novel)/],
  ['calligraphy', /\b(calligraph|caligrafia|lettering)/],
  ['tiles', /\b(tile|azulejo)/],
  ['candles', /\bcandle|\bvela/],
  ['perfume', /\b(perfume|fragrance|perfumaria)/],
  ['floristry', /\b(wreath|flower|floral|ikebana|kokedama|guirlanda|coroa de natal|coroa de flores)/],
  ['woodwork', /\b(woodwork|wood carving|carpintaria|spoon carving|colher de pau|restauro e reciclagem|restauro de m[óo]veis|furniture restor)/],
  ['mosaic', /\bmosai/],
  ['metalwork', /\b(metal emboss|metalwork|embossing|enamel|soldering)/],
  ['digital', /\b(vibe code|coding|code\b|website|\bai\b|ai-native|lovable|figma|procreate|3d print)/],
  ['performance', /\b(open mic|performance|drag\b|stand[- ]?up|poetry slam)/],
  ['christmas', /\b(christmas|xmas|natal|advent)/],
  ['kids', /\b(kids|children|crian[cç]as|family|fam[ií]lia)\b/],
  ['market', /\b(market|mercado de natal|fair\b|feira)/],
];

/** Lower-case topic tags (at most 4) found in the text; [] when nothing fits. */
export function topicTags(...texts: (string | null | undefined)[]): string[] {
  const text = texts.filter(Boolean).join(' ').toLowerCase();
  return TOPICS.filter(([, re]) => re.test(text)).map(([tag]) => tag).slice(0, 4);
}
