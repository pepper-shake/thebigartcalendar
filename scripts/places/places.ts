import type { NewPlace } from '../../src/db/schema';

// The Places directory, as reviewable data. `npm run places:sync` upserts every
// entry into the `places` table (keyed on `id`). To add a place, append an entry
// here and run the sync — see docs/product/places.md.
//
// `aliases`: every other spelling events use for this place (venue, organiser
// or scraper source name). Events link to a place when one of their names
// matches `name`/`aliases` after slug-normalization, in the same `city`.
//
// Researched 2026-09-27 from each place's own website; coords via OpenStreetMap
// Nominatim. Leave a field null rather than guess.

export const PLACES: NewPlace[] = [
  // --- Backfilled from existing events ---
  {
    id: 'ajuda-lab',
    slug: 'ajuda-lab',
    name: 'Ajuda Lab',
    kind: 'both',
    category: 'workshop-space',
    description:
      'Art and craft workshop atelier inside Mercado da Ajuda — small-group workshops in jewellery wax modelling, painting, macramé, candle-making and design, plus team-building sessions.',
    imageUrl:
      'https://pn4cabqkop1baqwd.public.blob.vercel-storage.com/organisers/ajuda-lab-MfQ7YXe6004iyJTLevo4P13jp2tJsZ.webp',
    address: 'Mercado da Ajuda, Travessa de Dom Vasco, 1300-102 Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7033624,
    lng: -9.1950488,
    websiteUrl: 'https://ajudalab.pt/',
    instagramUrl: 'https://www.instagram.com/ajudalab',
  },
  // Operator, 2026-11-30. Workshops scraped by scripts/parsers/artlier.ts.
  {
    id: 'artlier',
    slug: 'artlier',
    name: 'Artlier',
    aliases: ['artlier.pt', 'Artlier - Cursos Artes'],
    kind: 'both',
    category: 'workshop-space',
    description:
      'School of arts and crafts in Campo de Ourique, Lisbon: one-off workshops, multi-week courses and clubs in ceramics and the pottery wheel, painting, drawing, knitting, crochet, embroidery, furniture restoration, papermaking and more.',
    imageUrl:
      'https://images.squarespace-cdn.com/content/v1/649b082373f2bc1f7b951044/179fa707-ded9-46be-9169-2afa5cf88634/_Z7A0562.jpeg?format=1500w',
    address: 'Rua Gervásio Lobato 47B, 1350-151 Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7161275, // Nominatim: the street (no house number in OSM)
    lng: -9.1702068,
    websiteUrl: 'https://artlier.pt/calendario',
    instagramUrl: 'https://www.instagram.com/artlier/',
    openingHours: {
      mon: '09:30-17:00', tue: '09:30-17:00', wed: '09:30-17:00',
      thu: '09:30-17:00', fri: '09:30-17:00',
      note: 'Office hours; workshops also run evenings and weekends.',
    },
  },
  {
    id: 'amazonas',
    slug: 'amazonas',
    name: 'Amazonas',
    aliases: ['Amazonas Market', 'Amazonas - Events', 'amazonas.events'],
    kind: 'both',
    category: 'other',
    description:
      'Lisbon curators of independent markets and events at 8 Marvila: handpicked artists, designers and makers selling their own work, with workshops, exhibitions and live music.',
    imageUrl: 'https://amazonas-events.com/8-marvila.webp',
    address: '8 Marvila, Praça David Leandro da Silva 8, 1950-064 Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7422845, // Eventbrite's pin for 8 Marvila
    lng: -9.1020918,
    websiteUrl: 'https://amazonas-events.com/',
    instagramUrl: 'https://www.instagram.com/amazonas.events/',
  },
  // Operator, 2026-11-30. Workshops scraped by scripts/parsers/rosa-pomar.ts.
  {
    id: 'retrosaria-rosa-pomar',
    slug: 'retrosaria-rosa-pomar',
    name: 'Retrosaria Rosa Pomar',
    aliases: ['Rosa Pomar', 'retrosariarosapomar'],
    kind: 'both',
    category: 'shop',
    description:
      'Lisbon yarn and haberdashery shop working with Portuguese wool since 2010. Runs hands-on textile workshops with guest teachers: knitting, crochet, embroidery (Arraiolos, Castelo Branco), weaving, tapestry, spinning, basketry and fabric printing.',
    imageUrl: 'https://retrosaria.rosapomar.com/cdn/shop/files/loja_2_1200x.jpg',
    address: 'Rua Maria Andrade 50A, 1170-217 Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7235789,
    lng: -9.1339033,
    websiteUrl: 'https://retrosaria.rosapomar.com/',
    instagramUrl: 'https://www.instagram.com/retrosariarosapomar/',
    openingHours: {
      tue: '10:00-19:00', wed: '10:00-19:00', thu: '10:00-19:00',
      fri: '10:00-19:00', sat: '10:00-19:00',
    },
  },
  {
    id: 'disco-wheel',
    slug: 'disco-wheel',
    name: 'Disco Wheel',
    kind: 'both',
    category: 'studio',
    description:
      'Ceramic studio and shop in central Lisbon: 90-minute drop-in pottery workshops with a teacher, in a space with dimmed lights, music and scents. Also available for private events.',
    imageUrl: '/venues/disco-wheel.jpg',
    address: 'Rua de São Paulo 150, Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7081509,
    lng: -9.1453405,
    websiteUrl: 'https://discowheel.com/',
    instagramUrl: 'https://www.instagram.com/disco.wheel',
  },
  {
    id: 'pink-dolphin',
    slug: 'pink-dolphin',
    name: 'Pink Dolphin',
    aliases: ['Pink Dolphin Lisbon', 'PinkDolphinLisbon'],
    kind: 'both',
    category: 'shop',
    description:
      'A little kitsch, a lot of fun: a shop in central Lisbon for affordable art, artisan work and independent small brands, which also hosts creative workshops.',
    imageUrl: 'https://pinkdolphinlisbon.com/cdn/shop/files/PDLogos-04.jpg?v=1696864293',
    address: 'Rua Poço dos Negros 37, 1200-035 Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7100934, // street-level (Nominatim had no house number)
    lng: -9.1510711,
    websiteUrl: 'https://pinkdolphinlisbon.com/',
    openingHours: {
      mon: '11:00-18:00', tue: '11:00-18:00', wed: '11:00-18:00',
      thu: '11:00-18:00', fri: '11:00-18:00', sat: '11:00-18:00',
    },
  },
  {
    id: 'nacre-creative',
    slug: 'nacre-creative',
    name: 'Nacre Creative',
    aliases: ['Nacre Creative Budapest'],
    kind: 'both',
    category: 'studio',
    description:
      'Creative studio in downtown Budapest running jewellery-making and craft workshops, and selling DIY jewellery kits.',
    address: 'Veres Pálné utca 40, 1053 Budapest',
    city: 'Budapest',
    country: 'Hungary',
    lat: 47.4886419,
    lng: 19.058502,
    websiteUrl: 'https://nacrecreative.com/',
    instagramUrl: 'https://www.instagram.com/nacre.creative',
  },
  {
    id: 'dvi-taures-meno',
    slug: 'dvi-taures-meno',
    name: 'Dvi Taurės meno',
    aliases: ['Dvi Taurės meno tapybos studija', 'Dvi Taurės Meno studija', '2 Taurės'],
    kind: 'both',
    category: 'studio',
    description:
      'Painting studio in Vilnius hosting guided "paint and sip" evenings — no experience needed, you leave with your own painting. Also runs plein-air sessions on the Curonian Spit.',
    address: 'S. Konarskio g. 35A, Vilnius',
    city: 'Vilnius',
    country: 'Lithuania',
    lat: 54.6797468,
    lng: 25.2542391,
    websiteUrl: 'https://www.2tauresmeno.lt/',
    instagramUrl: 'https://www.instagram.com/dvi_taures_meno',
    openingHours: { note: 'Open during events; ask about other times at +370 615 72864.' },
  },
  {
    id: 'la-biennale-di-venezia',
    slug: 'la-biennale-di-venezia',
    name: 'La Biennale di Venezia',
    aliases: ['La Biennale'],
    kind: 'organiser',
    category: 'other',
    description:
      'Venice institution behind the International Art and Architecture Exhibitions and the Biennale festivals of dance, theatre, music and cinema, held across the Giardini, the Arsenale and venues around the city.',
    imageUrl: '/venues/la-biennale.jpg',
    city: 'Venice',
    country: 'Italy',
    websiteUrl: 'https://www.labiennale.org/',
    instagramUrl: 'https://www.instagram.com/labiennale',
  },
  {
    id: 'art-home-lisbon',
    slug: 'art-home-lisbon',
    name: 'Art Home Lisbon',
    kind: 'organiser',
    category: 'other',
    description: 'Lisbon art organiser announcing its events on Instagram.',
    // Logo supplied by the operator 2026-10-22.
    imageUrl: 'https://pn4cabqkop1baqwd.public.blob.vercel-storage.com/places/art-home-lisbon-BtgU1ofSkugHU6poxW0wiEx2q0WgUO.jpg',
    city: 'Lisbon',
    country: 'Portugal',
    instagramUrl: 'https://www.instagram.com/arthome.lisbon',
  },
  {
    id: 'collage-working-club',
    slug: 'collage-working-club',
    name: 'Collage Working Club',
    aliases: ['CWC', 'collageworkingclub'],
    kind: 'both',
    category: 'workshop-space',
    description:
      'Lisbon collage community and open workspace for artists working with paper. Runs drop-in Scissor Sessions and workshops with guest artists at Jardins do Bombarda, plus sessions at partner venues. No experience needed; materials are provided.',
    imageUrl: '/venues/collage-working-club.jpg',
    address: 'Jardins do Bombarda, Rua Gomes Freire 161, Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7251103,
    lng: -9.1410369,
    websiteUrl: 'https://www.eventbrite.pt/o/collage-working-club-55562553233',
    instagramUrl: 'https://www.instagram.com/collageworkingclub/',
  },
  {
    id: 'collage-club-ldn',
    slug: 'collage-club-ldn',
    name: 'Collage Club',
    aliases: ['Collage Club LDN'],
    kind: 'organiser',
    category: 'collective',
    description: 'London collage collective running social collage-making nights at venues around the city.',
    imageUrl:
      'https://static1.squarespace.com/static/59874988b8a79b27664867b3/t/59874d40be6594b05b39e414/1502039369271/Collage+Club+Logo_Coloured.jpg?format=1500w',
    city: 'London',
    country: 'United Kingdom',
    websiteUrl: 'https://collageclubldn.com/',
    instagramUrl: 'https://www.instagram.com/collageclubldn',
  },
  {
    id: 'oslo-hackney',
    slug: 'oslo-hackney',
    name: 'Oslo Hackney',
    aliases: ['Oslo'],
    kind: 'venue',
    category: 'other',
    description: 'Bar, restaurant and events venue next to Hackney Central station.',
    address: '1A Amhurst Road, London E8 1LL',
    city: 'London',
    country: 'United Kingdom',
    lat: 51.5471623,
    lng: -0.0556001,
    websiteUrl: 'https://oslohackney.com/',
  },
  {
    id: 'hostelis-el-nido',
    slug: 'hostelis-el-nido',
    name: 'Hostelis El Nido',
    kind: 'venue',
    category: 'other',
    description: 'Hostel in Nida on the Curonian Spit that hosts occasional plein-air painting sessions.',
    address: 'Naglių g. 20, Nida, Neringa',
    city: 'Neringa',
    country: 'Lithuania',
    lat: 55.3044589,
    lng: 21.0075743,
  },
  {
    id: 'vasaros-namai-kastytis',
    slug: 'vasaros-namai-kastytis',
    name: 'Vasaros namai Kastytis',
    kind: 'venue',
    category: 'other',
    description: 'Summer house in Nida on the Curonian Spit that hosts occasional plein-air painting sessions.',
    address: 'Pamario g. 47, Nida, Neringa',
    city: 'Neringa',
    country: 'Lithuania',
    lat: 55.309941,
    lng: 21.008877,
  },

  {
    id: 'fable-lisbon',
    slug: 'fable-lisbon',
    name: 'Fable',
    aliases: ['Fable Lisbon', 'fablelisbon', 'Fable Bookshop + Cafe', 'Fable - Cafe, Coffee, English Books'],
    kind: 'both',
    category: 'other',
    description:
      'English bookshop with specialty coffee and natural wine in Lisbon, "for the curious and creative". Hosts creative events and workshops: embroidery and storytelling workshops, a weekly writing night (The Writer\'s Hour) and open mic nights with music, poetry, spoken word and comedy.',
    // Photo supplied by the operator 2026-10-22.
    imageUrl: 'https://pn4cabqkop1baqwd.public.blob.vercel-storage.com/places/fable-lisbon-jTuhCTg9Bh1ICGFVME0xiXAfTpWN2M.jpg',
    address: 'Rua dos Prazeres 10A, 1200-820 Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7146874, // Nominatim: no. 10
    lng: -9.1525758,
    instagramUrl: 'https://www.instagram.com/fablelisbon/',
    websiteUrl: 'https://linktr.ee/fablelisbon',
  },

  {
    id: 'monique-clara',
    slug: 'monique-clara',
    name: 'Monique Clara Studio',
    aliases: ['Monique Clara Tufting Studio', 'Monique Clara', 'moniqueclara'],
    kind: 'both',
    category: 'studio',
    description:
      'Tufting studio and shop in Amsterdam West run by artist Monique Clara: hand-tufted rugs, mirrors and prints, plus small-group workshops (max 4) in beginner tufting, tufting for two, tufted mirrors, punch needle and embroidered photos. Also hosts private events.',
    imageUrl: 'https://assets.bigcartel.com/product_images/407292309/IMG_9042.jpeg',
    address: 'Condensatorweg 36, 1014 AX Amsterdam',
    city: 'Amsterdam',
    country: 'Netherlands',
    lat: 52.3897265, // Nominatim: no. 36
    lng: 4.851374,
    websiteUrl: 'https://www.moniqueclara.com/',
    instagramUrl: 'https://www.instagram.com/_monique.clara_/',
    openingHours: { note: 'Workshops only — book a session online or email the studio.' },
  },

  {
    id: 'oficina-mescla',
    slug: 'oficina-mescla',
    name: 'Oficina Mescla',
    aliases: ['Mescla'],
    kind: 'both',
    category: 'studio',
    description:
      'Printmaking studio in central Porto, opened in 2019 by Alexandra Rafael and Tomás Dias. Runs monthly courses in screenprinting, etching and lithography, one-off workshops (linocut, bookbinding, tetrapak printing), artist residencies, equipment rental and limited editions.',
    imageUrl: 'https://oficinamescla.com/wp-content/uploads/2026/07/OUT_seri.png',
    address: 'Pátio do Bolhão 90, 4000-110 Porto',
    city: 'Porto',
    country: 'Portugal',
    lat: 41.1515323, // Nominatim: Pátio do Bolhão (a small courtyard)
    lng: -8.6068191,
    websiteUrl: 'https://oficinamescla.com/en/',
    instagramUrl: 'https://www.instagram.com/oficinamescla/',
    openingHours: {
      mon: '14:00-18:00', tue: '14:00-18:00', wed: '14:00-18:00',
      thu: '14:00-18:00', fri: '14:00-18:00',
      note: 'Email ahead if you would like to visit.',
    },
  },

  {
    id: 'lisbon-drawing-club',
    slug: 'lisbon-drawing-club',
    name: 'Lisbon Drawing Club',
    aliases: ['LDC', 'lisbondrawingclub'],
    kind: 'organiser',
    category: 'collective',
    description:
      'Life-drawing collective: a community of drawing lovers who meet regularly to draw a live model, each session at a different Lisbon venue (cafés, theatres, studios) with a theme, for a suggested €6 donation that pays the model. Also runs masterclasses and private sessions, and is part of a network of drawing clubs in Porto, Barreiro, Cascais, Sintra and Portimão.',
    imageUrl:
      'https://pn4cabqkop1baqwd.public.blob.vercel-storage.com/places/lisbon-drawing-club-Qyv1pSdmp5T6jVtEyBDfNgWEAy671a.jpg',
    address: null, // moves between venues
    city: 'Lisbon',
    country: 'Portugal',
    lat: null,
    lng: null,
    websiteUrl: 'https://linktr.ee/lisbondrawingclub',
    instagramUrl: 'https://www.instagram.com/lisbondrawingclub/',
  },

  {
    id: 'svet-space',
    slug: 'svet-space',
    name: 'Svet Space',
    aliases: ['SVET•LIGHT•LUZ', 'SVET', 'SVET LIGHT LUZ', 'svet__space'],
    kind: 'both',
    category: 'studio',
    description:
      'Art coworking space and ceramic studio in Porto (Carvalhido). Runs ceramic coworking and classes, plus a monthly programme of workshops and social events: collage jams, human figure sketching, Yoga & Clay, Wine & Clay, a book club, a Portuguese speaking club and guest workshops (soap making, mask making). Events are in English, Portuguese or Russian and are announced on Instagram.',
    imageUrl:
      'https://pn4cabqkop1baqwd.public.blob.vercel-storage.com/places/svet-space-UX2oKCIU9mJfRHeATtFaXqSQwRXsVr.jpg',
    address: 'Praça do Exército Libertador 6, 4250-205 Porto',
    city: 'Porto',
    country: 'Portugal',
    lat: 41.1657972, // Nominatim: "SVET space", no. 6
    lng: -8.625141,
    websiteUrl: null,
    instagramUrl: 'https://www.instagram.com/svet__space/',
  },

  {
    id: 'muda-ceramica',
    slug: 'muda-ceramica',
    name: 'Muda Cerâmica',
    aliases: ['Muda Ceramica', 'Muda', 'mudaceramica'],
    kind: 'both',
    category: 'studio',
    description:
      'Ceramics studio and shop in Linda-a-Velha (Oeiras), just west of Lisbon, offering pottery-wheel intensives, single classes, ceramic and tile painting, family and kids’ holiday workshops, team building and private group parties.',
    imageUrl:
      'https://pn4cabqkop1baqwd.public.blob.vercel-storage.com/places/muda-ceramica-El1P8Pnm7uMKg4MLFU9f5gl3G8GeGT.jpg',
    address: 'Av. Dom Pedro V 53B, Linda-a-Velha, Oeiras',
    city: 'Lisbon', // Lisbon metro (Oeiras municipality) — listed under Lisbon for the city filter
    country: 'Portugal',
    lat: 38.7106441, // street-level (Nominatim had no house number)
    lng: -9.2457207,
    websiteUrl: 'https://mudaceramica.com/',
    instagramUrl: 'https://www.instagram.com/mudaceramica',
    openingHours: { note: 'Workshops by booking — reserve online or call +351 933 532 861.' },
  },

  {
    id: 'dobarro',
    slug: 'dobarro',
    name: 'DoBarro',
    aliases: ['Do Barro', 'dobarro.art'],
    kind: 'both',
    category: 'studio',
    description:
      'Ceramics and visual-arts studio and shop in Porto, founded by artists and designers Marisa Grilo, Felipe Rocio and Samuel Sanção. Runs weekly workshops and courses in hand-building, nerikomi and tile painting, plus drawing, painting, printmaking (tetrapak, LEGO, cyanotype) and pinhole photography; also rents studio space and offers kiln firings.',
    imageUrl: '/venues/dobarro.jpg',
    address: 'Rua da Alegria 246, Porto',
    city: 'Porto',
    country: 'Portugal',
    // No lat/lng: Nominatim has no house numbers on this long street; the map
    // link falls back to an address search, which is exact.
    websiteUrl: 'https://dobarro.art/',
    instagramUrl: 'https://www.instagram.com/dobarro.art',
    openingHours: {
      mon: '11:00-18:00', tue: '11:00-18:00', wed: '11:00-18:00',
      thu: '11:00-18:00', fri: '11:00-18:00', sat: '11:00-18:00',
    },
  },

  // --- Scraped sources with no current events ---
  {
    id: 'bryon-studios',
    slug: 'bryon-studios',
    name: 'Bryon Studios',
    kind: 'both',
    category: 'shop',
    description:
      'Stationery and art-supplies shop and studio in Santos, Lisbon, with Japanese stationery, cards and drawing tools, and occasional craft classes such as spoon carving.',
    // Photo supplied by the operator 2026-10-22.
    imageUrl: 'https://pn4cabqkop1baqwd.public.blob.vercel-storage.com/places/bryon-studios-opwANXawjOmTQRqYu7dGpHPdXqbsD4.jpg',
    address: 'Largo Vitorino Damásio 3C, Pavilhão 3, Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7070291,
    lng: -9.1534459,
    websiteUrl: 'https://www.bryonstudios.com/',
    instagramUrl: 'https://www.instagram.com/bryonstudios',
  },
  {
    id: 'macba',
    slug: 'macba',
    name: 'MACBA',
    aliases: ['MACBA Barcelona', "Museu d'Art Contemporani de Barcelona", 'Museum of Contemporary Art of Barcelona'],
    kind: 'both',
    category: 'museum',
    description:
      "Barcelona's Museum of Contemporary Art, in the Raval: exhibitions, a public programme of talks and screenings, publications and a study centre.",
    address: "Plaça dels Àngels 1, 08001 Barcelona",
    city: 'Barcelona',
    country: 'Spain',
    lat: 41.3827589,
    lng: 2.1670692,
    websiteUrl: 'https://www.macba.cat/en/',
    instagramUrl: 'https://www.instagram.com/macba_barcelona',
  },

  // --- Added by hand ---
  {
    id: 'galeria-1758',
    slug: 'galeria-1758',
    name: 'Galeria 1758',
    aliases: ['Galeria 1758 Lisboa', 'Atelier 1758'],
    kind: 'both',
    category: 'gallery',
    description:
      'Contemporary art gallery in Ajuda, Lisbon, born from the atelier of curator Cristina Cabrita, with a focus on accessible, inclusive art. Shows exhibitions by contemporary artists, sells original works and limited editions, and runs traditional azulejo (tile) painting workshops and custom group sessions.',
    imageUrl: 'https://galeria1758.pt/wp-content/uploads/2025/05/IMG_7104-copiar-scaled-e1753722927884.jpg',
    address: 'Travessa da Memória 47A, 1300-402 Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7027294, // street-level (Nominatim had no house number)
    lng: -9.2008251,
    websiteUrl: 'https://galeria1758.pt/',
    instagramUrl: 'https://www.instagram.com/galeria_1758/',
  },
  // Operator, 2026-11-30 (links sent in chat). Each has a parser in
  // scripts/parsers/. Coords: Plural Studio from its Wix event location; Misto Lab
  // and Absent from Nominatim (the building at that number).
  {
    id: 'plural-studio',
    slug: 'plural-studio',
    name: 'Plural Studio',
    aliases: ['PLURAL STUDIO', 'pluralstudio', 'pluralstudio_'],
    kind: 'both',
    category: 'workshop-space',
    description:
      'Leather-craft workshop studio in Lisbon: two-to-three-hour sessions making your own A5 leather journal or bag charms, keychains and leather holders. No experience needed; materials, wine and tea included. Some sessions run at partner venues.',
    imageUrl: 'https://static.wixstatic.com/media/96bca0_e02c7be74f854d7e8d55a2bbab3ffc73~mv2.jpg',
    address: 'Rua Sampaio Bruno 61C, 1350-105 Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7194029,
    lng: -9.1697541,
    websiteUrl: 'https://www.pluralstudio.co/',
    instagramUrl: 'https://www.instagram.com/pluralstudio_/',
  },
  {
    id: 'misto-lab',
    slug: 'misto-lab',
    name: 'Misto Lab',
    aliases: ['misto lab', 'mistolab', 'mistolab_'],
    kind: 'both',
    category: 'studio',
    description:
      'Lisbon design brand that makes bags and objects from discarded materials, and runs craft workshops on reusing them — paper pulp modelling, printmaking on milk cartons and more.',
    imageUrl: 'https://cdn.shopify.com/s/files/1/0763/2017/8525/files/workshopANAsite.png',
    address: 'Rua da Lapa 38, Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7107067,
    lng: -9.1594823,
    websiteUrl: 'https://mistolab.com/',
    instagramUrl: 'https://www.instagram.com/mistolab_/',
  },
  {
    id: 'absent',
    slug: 'absent',
    name: 'Absent',
    aliases: ['Absent Lisbon', 'Absent - Space for Time', 'Absent Space for Time', 'absent_lisbon'],
    kind: 'both',
    category: 'other',
    description:
      'Phone-free café and creative third space in Príncipe Real, Lisbon: walk in for coffee, board games and art & craft, or join its events — introspective art evenings, creative workshops, letter-writing and more. Memberships from €15/month.',
    imageUrl:
      'https://static1.squarespace.com/static/6911ec7e3c112b48a5f14311/t/6a66bde92863cf53bc49ae02/1785118185426/Copy+of+ABSENT-110.jpg',
    address: 'Rua da Glória 78, 1250-217 Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7172726,
    lng: -9.1447215,
    websiteUrl: 'https://www.absent.tech/',
    instagramUrl: 'https://www.instagram.com/absent_lisbon/',
  },
  // Operator, 2026-11-30. Organiser only: runs markets and workshops around
  // Lisbon (Hot Cold Club, COMOBÅ…), announced on Instagram — events are hand-
  // entered in scripts/manual/events.ts. Logo from its paa.ge page, padded to 4:3.
  {
    id: 'chaos-collective',
    slug: 'chaos-collective',
    name: 'Chaos Collective',
    aliases: ['chaos collective', 'chaosthecollective', 'CHAOS COLLECTIVE'],
    kind: 'organiser',
    category: 'collective',
    description:
      'Lisbon collective that organises events for creatives: vintage and independent-brand markets with DJs, craft workshops (crochet, ring charms, matcha) and socials, at partner venues around the city.',
    imageUrl: '/venues/chaos-collective.jpg',
    address: null,
    city: 'Lisbon',
    country: 'Portugal',
    lat: null,
    lng: null,
    websiteUrl: 'https://paa.ge/chaosthecollective/en',
    instagramUrl: 'https://www.instagram.com/chaosthecollective/',
  },
  // Operator, 2026-11-30. Custom-perfume sessions are booked one-to-one on
  // Calendly (169 EUR per fragrance), so there are no dated events to scrape.
  // Address = the studio where sessions happen; the lab (HQ, group workshops)
  // is at Rua Dom João V 16C.
  {
    id: 'opar-perfumes',
    slug: 'opar-perfumes',
    name: 'OPAR Perfumes',
    aliases: ['OPAR', 'oparperfumes', 'OPAR Studio', 'OPAR Lab'],
    kind: 'both',
    category: 'studio',
    description:
      'Artisanal perfume lab in Lisbon: book a session to blend your own fragrance from 350+ raw materials with a perfumer, or a group workshop at the lab. Also makes small-batch scents and candles.',
    imageUrl: 'https://oparperfumes.com/cdn/shop/files/store-2_1200x.jpg',
    address: 'Rua da Alegria 41D, 1250-182 Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7176165, // Nominatim: the street segment at 1250-182 (41E is next door)
    lng: -9.1471789,
    websiteUrl: 'https://oparperfumes.com/pages/book-perfume-session',
    instagramUrl: 'https://www.instagram.com/oparperfumes/',
  },
  {
    id: 'niamh-lisbon',
    slug: 'niamh-lisbon',
    name: 'Niamh Lisbon',
    aliases: ['Niamh', 'niamh_lisbon', 'niamhlisbon'],
    kind: 'both',
    category: 'studio',
    description:
      'Soy candle studio and shop in Graça, Lisbon: hand-poured candles and wax melts, and 90-minute candle making workshops (in English) where you pour, scent and label your own candle.',
    imageUrl: 'https://cdn.shopify.com/s/files/1/0996/6377/4021/files/Shop_Floor.jpg?v=1771248542',
    address: 'Rua da Senhora do Monte 5C, 1170-358 Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7193851, // Nominatim: 5C, Rua da Senhora do Monte
    lng: -9.1304619,
    websiteUrl: 'https://www.niamhlisbon.com/products/soy-candle-making-workshop',
    instagramUrl: 'https://www.instagram.com/niamh_lisbon/',
    openingHours: {
      wed: '12:00-18:00', thu: '12:00-18:00', fri: '12:00-18:00', sat: '11:00-16:00',
    },
  },
  {
    id: 'kitulu',
    slug: 'kitulu',
    name: 'Kitulu',
    aliases: ['kitulu.pt', 'Kitulu Casa & Jardim'],
    kind: 'both',
    category: 'studio',
    description:
      'Contemporary floral art studio in Lisbon: flowers and plants for weddings and events, a weekly flower subscription ("Flor à Porta"), crafts and mini gardens.',
    imageUrl: 'https://pn4cabqkop1baqwd.public.blob.vercel-storage.com/places/kitulu-7Eq3EGIt9zMRIFp47LpVsvzyRZsRA0.jpg',
    address: 'Travessa da Boa Hora à Ajuda 31B, 1300-102 Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7033739, // Nominatim: next door (31A)
    lng: -9.1965145,
    instagramUrl: 'https://www.instagram.com/kitulu.pt/',
    openingHours: {
      mon: '10:00-18:00', tue: '10:00-18:00', wed: '10:00-18:00',
      thu: '10:00-18:00', fri: '10:00-18:00', sat: '10:00-16:00',
      note: 'Orders via WhatsApp or Instagram.',
    },
  },
  {
    id: 'salted-books',
    slug: 'salted-books',
    name: 'Salted Books',
    aliases: ['Salted Books Lisbon'],
    kind: 'both',
    category: 'shop',
    description:
      'English-language independent bookshop in Santos, Lisbon, that runs creative writing courses and workshops (fiction, memoir, essay, poetry), zine and journal-making workshops, book clubs and reading parties.',
    // Photo supplied by the operator 2026-10-22 (credit: Hung Nguyen).
    imageUrl: 'https://pn4cabqkop1baqwd.public.blob.vercel-storage.com/places/salted-books-mf7zgyCJwFxaSsAFEBmqaurqYar0Bm.webp',
    address: 'Calçada do Marquês de Abrantes 96, 1200-720 Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7078466, // Nominatim: Salted Books (shop node)
    lng: -9.1550847,
    websiteUrl: 'https://saltedbookslisbon.com/',
    instagramUrl: 'https://www.instagram.com/saltedbooks.lisbon/',
    openingHours: {
      tue: '10:00-18:30', wed: '10:00-18:30', thu: '10:00-18:30',
      fri: '10:00-18:30', sat: '10:00-18:30', sun: '10:00-17:30',
    },
  },
  {
    id: 'peanut-blu',
    slug: 'peanut-blu',
    name: 'Peanut Blu',
    aliases: ['Peanut Blu Arts & Crafts Studio', 'peanut.blu'],
    kind: 'both',
    category: 'workshop-space',
    description:
      'Arts and crafts studio in Lisbon, made mainly for adults who want to try something without committing to a course. Walk in and pick a materials pack (painting plant pots, watercolours, magnets, keyrings) for a 90-minute session, or book one of the weekly workshops (mosaic, resin, embroidery, beading, "& Sip" evenings). Also hosts private parties and team-building for 8+ people.',
    imageUrl: 'https://peanut-blu.carrd.co/assets/images/card.jpg',
    address: 'Rua Marcos Portugal 18A, 1200-258 Lisboa (enter through Wel Well Cafe)',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.71626, // Nominatim: Wel Well, 18A
    lng: -9.1522307,
    websiteUrl: 'https://peanut-blu.carrd.co/',
    instagramUrl: 'https://www.instagram.com/peanut.blu/',
    openingHours: {
      wed: '14:00-20:30', thu: '14:00-20:30', fri: '14:00-20:30',
      sat: '11:30-16:00', sun: '14:00-20:30',
      note: 'Hours from the October 2026 calendar; workshops and walk-ins inside these hours.',
    },
  },
  {
    id: 'espaco-62',
    slug: 'espaco-62',
    name: 'Espaço 62',
    aliases: ['Espaco 62', 'espaco62'],
    kind: 'both',
    category: 'studio',
    description:
      'Shared artists\' studio with a street-front space near Praça da Alegria in Lisbon. Its resident artists also show together, including a group exhibition with an art and art-book market at the Convento dos Cardaes in 2025. Shows are announced on Instagram.',
    imageUrl: '/venues/espaco-62.jpg',
    address: 'Rua da Conceição da Glória 62, 1250-082 Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7168574, // street-level (Nominatim had no house number)
    lng: -9.1458271,
    instagramUrl: 'https://www.instagram.com/espaco62/',
  },
  {
    id: 'hall-atelier',
    slug: 'hall-atelier',
    name: 'hALL',
    aliases: ['hALL atelier', 'Hall Atelier', 'hallatelier.com'],
    kind: 'both',
    category: 'workshop-space',
    description:
      'Bright ~100 m² creative workspace in central Lisbon with mezzanines and a ceramic kiln. Runs ceramic-painting workshops (mugs, plates, vases and more) and private workshops for birthdays, groups and team-building; the space can also be rented for co-working, shoots, showrooms and events.',
    imageUrl:
      'https://static1.squarespace.com/static/602d342212b33a4973f1f966/t/621ba6b894eb8b659e5ad25d/1613589115086/nomabrand.jpeg?format=1500w',
    address: 'Rua Ferreira Chaves 5A, 1070-177 Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7286388, // street-level (Nominatim had no house number)
    lng: -9.1656587,
    websiteUrl: 'https://hallatelier.com/',
    instagramUrl: 'https://www.instagram.com/hall.atelier/',
    openingHours: { note: 'By appointment only — contact before visiting.' },
  },
  {
    id: 'macs',
    slug: 'macs',
    name: 'MACS',
    aliases: ['MACS Porto', 'MACSPLUS', 'macs_pt'],
    kind: 'both',
    category: 'artist-run',
    description:
      'Artist-run space and cultural association in Porto. Hosts guest-artist workshops (e.g. ceramic hand-building), PechaKucha-style presentation nights for the local art community, and a ceramics coworking studio with Tuesday-evening and Saturday-morning sessions. Events are announced on Instagram and booked via Linktree.',
    imageUrl:
      'https://ugc.production.linktr.ee/190c1bd3-8230-4888-a1a6-126d8b69a473_306797102-5446674295380420-7441361907296559315-n.jpeg',
    address: 'Rua da Boavista 84, 4050-112 Porto',
    city: 'Porto',
    country: 'Portugal',
    lat: 41.1561808, // street-level (Nominatim had no house number)
    lng: -8.6186392,
    websiteUrl: 'https://linktr.ee/macs_pt',
    instagramUrl: 'https://www.instagram.com/macs_pt/',
  },
  {
    id: 'eva-le-ceramics',
    slug: 'eva-le-ceramics',
    name: 'Eva Lé Ceramics',
    aliases: ['eva lé ceramics', 'evaleceramics'],
    kind: 'both',
    category: 'studio',
    description:
      'Ceramic atelier of artist Eva Lé in Moscavide, on the edge of Lisbon. Runs Saturday ceramics-and-tea workshops, Thursday after-work sessions, regular hand-building classes, pottery-wheel classes, private workshops and a ceramics cowork (Club Signature); also offers kiln firings and sells her own collection.',
    imageUrl:
      'https://static1.squarespace.com/static/618324d3161175414b596c45/t/6a764106feeb3b5d27c94521/1786134790517/logo_eva_2026-01.png?format=1500w',
    address: 'Rua Laureano de Oliveira 24A, 1885-051 Moscavide',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7777304,
    lng: -9.1011885,
    websiteUrl: 'https://www.evaleceramics.com/',
    instagramUrl: 'https://www.instagram.com/evaleceramics/',
    openingHours: { note: 'Monday to Friday, by appointment.' },
  },
  // Operator, 2026-11-30. Details from ateliercitrina.pt; it gives only the
  // hamlet (Eugaria, Colares), which Nominatim can't place, so no coords.
  {
    id: 'atelier-citrina',
    slug: 'atelier-citrina',
    name: 'Atelier Citrina',
    aliases: ['atelier_citrina', 'ateliercitrina'],
    kind: 'both',
    category: 'studio',
    description:
      'Artist-run printmaking studio in the Serra de Sintra, working with non-toxic, analogue methods: etching, photopolymer, lino-cut and botanical printmaking workshops, print clubs and summer schools for young people, plus artist residencies, membership and open-access studio days.',
    imageUrl:
      'https://static1.squarespace.com/static/6675703ae6ab383f8479d889/t/66a412368e27281a8187f5f5/1722028598152/Mirry+Studio_112.jpeg',
    address: 'Serra de Sintra, Eugaria, 2705-200 Colares',
    city: 'Sintra',
    country: 'Portugal',
    lat: null,
    lng: null,
    websiteUrl: 'https://ateliercitrina.pt/',
    instagramUrl: 'https://www.instagram.com/atelier_citrina/',
    openingHours: {
      thu: '10:00-21:00', fri: '10:00-17:00',
      note: 'Open-access studio hours; courses and workshops on their own dates.',
    },
  },
  {
    id: 'auake',
    slug: 'auake',
    name: 'AUAKE',
    aliases: ['AUAKE Pottery Studio', 'auake_'],
    kind: 'both',
    category: 'studio',
    description:
      'Pottery studio and ceramics brand in the village of Almoçageme near Adraga Beach, Sintra, run by a Portuguese-French duo making minimalist functional homeware. Runs weekend handbuilding workshops (with coffee or Portuguese natural wines), children\'s classes, six-session intensive courses, private handbuilding and wheel classes, and studio-time subscriptions for resident artists; the studio is also a gift shop.',
    imageUrl:
      'https://www.auake.com/cdn/shop/files/COMPRESSED_NEW_BLACK_TRANSPARENT_LOGO.png?width=1200',
    address: 'Rua da Praia da Adraga 26, Almoçageme, 2705-059 Colares',
    city: 'Sintra',
    country: 'Portugal',
    lat: 38.7969506, // from the studio's own Google Maps link
    lng: -9.4712043,
    websiteUrl: 'https://www.auake.com/',
    instagramUrl: 'https://www.instagram.com/auake_/',
    openingHours: {
      wed: '11:00-19:00', thu: '11:00-19:00', fri: '11:00-19:00',
      sat: '11:00-19:00', sun: '11:00-19:00',
    },
  },
  // Operator, 2026-11-16 (Google Maps link + Instagram bio, sent in chat).
  // Coords from that Google Maps pin (Nominatim only knows the street).
  {
    id: 'meia-lua-mercearia',
    slug: 'meia-lua-mercearia',
    name: 'Meia-Lua Mercearia',
    aliases: ['Méia-Lua Mercearia', 'Meia Lua Mercearia', 'meialuamercearia'],
    kind: 'venue',
    category: 'shop',
    description:
      'Bakery and café with a small grocery (mercearia) in Ajuda, Lisbon: eat in or take away, plus regular workshops and pop-ups.',
    imageUrl:
      'https://pn4cabqkop1baqwd.public.blob.vercel-storage.com/places/meia-lua-mercearia-KijEX2lPzpHDDPE0jFQZXh7DhH5Fg6.jpg',
    address: 'Rua das Mercês 71A, 1300-405 Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7035507,
    lng: -9.1982774,
    websiteUrl: null,
    instagramUrl: 'https://www.instagram.com/meialuamercearia/',
    openingHours: {
      tue: '10:00-18:30', wed: '10:00-18:30', thu: '10:00-18:30', fri: '10:00-18:30',
      sat: '10:00-15:00',
    },
  },
  // Operator, 2026-11-19 (Google Maps link sent in chat). Details from
  // omomento.pt; coords from Nominatim (the building at no. 32). Pinned first in
  // the header's Shops panel (PINNED_SHOPS in src/lib/headerMenu.ts).
  {
    id: 'o-momento',
    slug: 'o-momento',
    name: 'O Momento',
    aliases: ['omomento', 'omomento.pt'],
    kind: 'venue',
    category: 'shop',
    description:
      'Paper shop, print shop and coworking space in the Baixa, Lisbon: special papers, notebooks, envelopes and posters; digital printing and binding; desks and a meeting room, plus workshops.',
    imageUrl:
      'https://pn4cabqkop1baqwd.public.blob.vercel-storage.com/places/o-momento-vqTsJNWFje00CT7P6Y9pnBAZXjwAnn.webp',
    address: 'Rua do Crucifixo 32, 1100-183 Lisboa',
    city: 'Lisbon',
    country: 'Portugal',
    lat: 38.7097607,
    lng: -9.1386216,
    websiteUrl: 'https://omomento.pt/',
    instagramUrl: 'https://www.instagram.com/omomento.pt/',
  },
  // Operator, 2026-12-01. Organiser only: two sisters (Elena and Daria) making
  // mirror-mosaic disco decor; open workshops run "sporadically in different
  // spaces across Lisbon", announced on Instagram, so events are hand-entered
  // in scripts/manual/events.ts. Details + photo from sosisters.studio.
  {
    id: 'so-sisters-studio',
    slug: 'so-sisters-studio',
    name: 'so.sisters.studio',
    aliases: ["So Sisters' Studio", 'so sisters studio'],
    kind: 'organiser',
    category: 'studio',
    description:
      'Two sisters in Lisbon handmaking mirror-mosaic "disco" decor: ornaments, sculptures and wall art, custom commissions for bars, brands and events, and disco-ball mosaic workshops (open sessions, private classes and team building).',
    imageUrl: 'https://sosisters.studio/cdn/shop/files/DSC_1035.jpg?v=1794150800&width=1600',
    address: null,
    city: 'Lisbon',
    country: 'Portugal',
    lat: null,
    lng: null,
    websiteUrl: 'https://sosisters.studio/',
    instagramUrl: 'https://www.instagram.com/so.sisters.studio/',
  },
];
