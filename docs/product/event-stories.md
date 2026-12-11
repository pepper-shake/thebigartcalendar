# Event stories

A short editorial paragraph on an event page, written for creative people. It sits in its own full-width band, "Why it's worth going", between the event panel and "More like this". Idea taken from Object & Archive's print pages (2026-12-10): one story per piece, specific rather than promotional.

## Where it lives
- **Data:** [src/data/event-stories.ts](../../src/data/event-stories.ts): `EVENT_STORIES`, one entry per story. No DB column yet.
- **Matching:** by the event's `sourceUrl`, so every session of a recurring workshop (each Artlier date, each OPAR day) gets the same story. When one source URL lists different events (Absent's Luma link), `title` narrows the match, case-insensitive because the site re-cases titles for display.
- **Render:** [events/[slug]/page.tsx](../../src/app/events/[slug]/page.tsx), Figma "Point of view" `551:3990`. A cream `#F2EFE4` band, 42px under the panel, built with `Band` ([Band.tsx](../../src/components/layout/Band.tsx)) using its `split` layout. From 1024px the heading "Why it's worth going" (Newsreader 300 42/48, −0.84px) is on the left, and the story (Geist 300 24/32, −0.24px, oxblood) is in a 568px column on the right, 66px from the edge so it lines up with the event image above. Padding is 50px top and bottom. Below 1024px the band stacks (heading 28/32, story 20/28). The story ends with "*For you if* …" as its own paragraph. That line isn't in the Figma frame, which shows only one placeholder paragraph. Events without a story get no band. Server-rendered, so it's indexable.
- **Meta description:** when an event has a story, the page's meta description is the story (cut at a word boundary near 155 characters), not the organiser's text ([events/[slug]/page.tsx](../../src/app/events/[slug]/page.tsx)).

## Writing rules
- **Facts only from the event's own source text** (scraped description and fields). Nothing invented, in line with the manual-events rule in [event-curation.md](event-curation.md). Interpretation goes only in the "For you if" line.
- **One angle** per story: the craft, the idea, the place, the person, the object, or what you leave with.
- **60–110 words**, in three steps: a sharp concrete detail, then context, then what you'll leave with. Practical facts (what to bring, who it's not for) count as content.
- **Banned:** *immerse yourself, vibrant, don't miss, unique opportunity, journey, nestled, a must-see, explore the world of*.
- When the source contradicts itself (OPAR says both "hour-long" and "90 min"), leave that fact out.
- Skip events with too little source text. No story is better than filler.

## Review
`reviewed: false` marks a story Claude wrote that is live but not yet checked. The first 10 (2026-12-11) all went live unreviewed at the owner's request. To review: edit `body` / `forYouIf` and set `reviewed: true`. Delete an entry to remove its story. Reviewed stories become the few-shot examples when generation is automated.

## Next
LLM generation (Haiku, from the source text plus this file's rules and the reviewed examples), stored in the DB with an override column and a review queue in Retool, like the other [curation](event-curation.md) columns. Not built yet.
