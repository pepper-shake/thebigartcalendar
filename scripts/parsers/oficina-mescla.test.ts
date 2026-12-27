import { test } from 'node:test';
import assert from 'node:assert/strict';
import { details, posters } from './oficina-mescla';

// Run: npx tsx --test scripts/parsers/oficina-mescla.test.ts

const HEAD = '<title>Agenda Workshops – Oficina Mescla</title>';
const NOW = new Date('2026-12-27T12:00:00Z');
const page = (title: string, body: string) => details(`<title>${title} &#8211; Oficina Mescla</title><p>${body}</p>`, NOW);

test('reads linked posters from the month sections only', () => {
  const html = `${HEAD}<figure><img src="https://x/logo.png"></figure><h2 class="a">2027</h2><h2>JANEIRO</h2>
    <figure><a href="https://oficinamescla.com/en/linogravura-jan-2027/"><img width="1" src="https://i0.wp.com/oficinamescla.com/wp-content/uploads/2026/12/Lino.png?resize=1"></a></figure>
    <footer><figure><img src="https://x/foot.png"></figure></footer>`;
  assert.deepEqual(posters(html), [
    { image: 'https://oficinamescla.com/wp-content/uploads/2026/12/Lino.png', link: 'https://oficinamescla.com/en/linogravura-jan-2027/' },
  ]);
});

test('an empty calendar is fine; a changed layout is an error', () => {
  assert.deepEqual(posters(`${HEAD}<h2>WORKSHOP CALENDAR</h2>`), []);
  assert.throws(() => posters(`${HEAD}<h2>JANEIRO</h2><div></div>`), /no posters/);
  assert.throws(() => posters('<title>Site em manutenção</title>'), /not recognised/);
});

test('one-off workshop: date, times, price, and not the sign-up deadline', () => {
  assert.deepEqual(page('Encadernação Japonesa, JAN 2027', '16 JANEIRO SATURDAY 9:30am – 1:30pm 60€* Registration – mail Inscrições até 12 Janeiro'), {
    title: 'Encadernação Japonesa', dates: ['2027-01-16'], startTime: '09:30', endTime: '13:30', price: '€60',
  });
  const junior = page('Oficina Júnior, JAN 2027', 'dos 8 aos 13 anos 23 JANEIRO SATURDAY 10H00 – 12H30 40€*');
  assert.deepEqual([junior?.startTime, junior?.endTime], ['10:00', '12:30']);
});

test('course: every session, across the new year', () => {
  const c = page('Seriterças I, DEZ 2026', '4 SESSIONS TUESDAYS 6pm – 9pm 120€* Session #1 — 29 DEZEMBRO Session #2 — 05 JANEIRO');
  assert.deepEqual(c?.dates, ['2026-12-29', '2027-01-05']);
  assert.equal(c?.startTime, '18:00');
});

test('no year on the page: the next occurrence', () => {
  assert.deepEqual(page('Linogravura', '30 JANEIRO 10am – 1pm')?.dates, ['2027-01-30']);
  assert.equal(page('Linogravura', 'coming soon'), null);
});
