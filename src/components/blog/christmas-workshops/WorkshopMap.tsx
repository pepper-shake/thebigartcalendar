import { WORKSHOPS, workshopAnchor, workshopNumber, type Venue } from './workshops';
import s from './ChristmasWorkshops.module.css';

// "All ten on one map": a static, server-rendered slippy map. OpenStreetMap
// tiles at one zoom level are laid out under numbered pins (one pin per venue,
// listing its workshops), each a link to its story. No map library or API
// key; the tiles are plain <img>s, so the map costs ~12 small requests.
// The frame is 1200×520 Figma px; tiles are scaled to fit every venue in it.

const W = 1200;
const H = 520;
const Z = 14;
const TILE = 256;
const PAD_X = 110;
const PAD_Y = 70;

/** Web Mercator, in pixels at zoom Z. */
function project(lat: number, lng: number) {
  const n = TILE * 2 ** Z;
  const r = (lat * Math.PI) / 180;
  return { x: ((lng + 180) / 360) * n, y: ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n };
}

type Pin = { venue: Venue; items: number[] };

function layout() {
  const pins: Pin[] = [];
  WORKSHOPS.forEach((w, i) => {
    const pin = pins.find((p) => p.venue.name === w.venue.name || p.venue.address === w.venue.address);
    if (pin) pin.items.push(i);
    else pins.push({ venue: w.venue, items: [i] });
  });
  const pts = pins.map((p) => project(p.venue.lat, p.venue.lng));
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));
  const scale = Math.min(1, (W - 2 * PAD_X) / (maxX - minX), (H - 2 * PAD_Y) / (maxY - minY));
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  // Map px → frame px.
  const fx = (x: number) => W / 2 + (x - cx) * scale;
  const fy = (y: number) => H / 2 + (y - cy) * scale;

  const tiles: { x: number; y: number; left: number; top: number }[] = [];
  const x0 = Math.floor((cx - W / 2 / scale) / TILE);
  const x1 = Math.floor((cx + W / 2 / scale) / TILE);
  const y0 = Math.floor((cy - H / 2 / scale) / TILE);
  const y1 = Math.floor((cy + H / 2 / scale) / TILE);
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) tiles.push({ x: tx, y: ty, left: fx(tx * TILE), top: fy(ty * TILE) });
  }
  const placed = pins.map((p, i) => ({ ...p, left: fx(pts[i].x), top: fy(pts[i].y), below: false }));
  // A pin just south of another (Artlier under Plural Studio) hangs below its
  // point instead, so the two labels don't overlap.
  for (const p of placed) {
    p.below = placed.some((q) => q !== p && Math.abs(q.left - p.left) < 110 && p.top > q.top && p.top - q.top < 70);
  }
  return { tileSize: TILE * scale, tiles, pins: placed };
}

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

export default function WorkshopMap() {
  const { tiles, tileSize, pins } = layout();
  return (
    <div className={s.mapScroll}>
      <div className={s.map} role="group" aria-label="Map of Lisbon with the workshop venues">
        {tiles.map((t) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={`${t.x}-${t.y}`}
            src={`https://tile.openstreetmap.org/${Z}/${t.x}/${t.y}.png`}
            alt=""
            loading="lazy"
            className={s.mapTile}
            style={{ left: pct(t.left, W), top: pct(t.top, H), width: pct(tileSize, W), height: pct(tileSize, H) }}
          />
        ))}
        {pins.map((p) => (
          <a
            key={p.venue.name}
            href={`#${workshopAnchor(p.items[0])}`}
            className={`${s.pin} ${p.below ? s.pinBelow : ''}`}
            style={{ left: pct(p.left, W), top: pct(p.top, H) }}
            aria-label={`${p.venue.name}: workshop ${p.items.map((i) => i + 1).join(', ')}`}
          >
            <span className={s.pinNumbers}>{p.items.map(workshopNumber).join(' · ')}</span>
            <span className={s.pinVenue}>{p.venue.name}</span>
          </a>
        ))}
        <p className={s.mapCredit}>
          ©{' '}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">
            OpenStreetMap
          </a>{' '}
          contributors
        </p>
      </div>
    </div>
  );
}
