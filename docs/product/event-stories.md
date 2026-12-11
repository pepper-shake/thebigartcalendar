# Event stories

A short editorial paragraph on an event page, written for creative people. It sits above the organiser's own description, which then gets a small "From the organiser" label. Idea taken from Object & Archive's print pages (2026-12-10): one story per piece, specific rather than promotional.

## Where it lives
- **Data:** [src/data/event-stories.ts](../../src/data/event-stories.ts): `EVENT_STORIES`, one entry per story. No DB column yet.
- **Matching:** by the event's `sourceUrl`, so every session of a recurring workshop (each Artlier date, each OPAR day) gets the same story. When one source URL lists different events (Absent's Luma link), `title` narrows the match, case-insensitive because the site re-cases titles for display.
- **Render:** [EventDetail.tsx](../../src/components/seo/EventDetail.tsx), between the date/address lines and the description. Newsreader 400 20/30. The closing line is "*For you if* …" in muted oxblood. Server-rendered, so it's indexable.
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
