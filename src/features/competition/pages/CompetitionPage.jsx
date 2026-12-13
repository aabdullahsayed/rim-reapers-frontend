import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '@/hooks/useFetch';
import { useCountdown } from '@/hooks/useCountdown';
import { competitionsApi } from '@/features/competition/competitionsApi';

/* =================================================================
   Calendar data. Dates checked on 13 December 2026.
   Organisers can change them: re-check before registering or publishing.
   "expected: true" = not announced yet, only the usual month is shown.
   ================================================================= */

const EVENTS = [
  {
    id: 'bharat', name: 'Formula Bharat', country: 'India', venue: 'Kari Motor Speedway, Coimbatore',
    start: '2027-01-19', end: '2027-01-24', url: 'https://formulabharat.com/formula-bharat-2027/resources/',
    note: 'Team registration for 2027 has closed.',
  },
  {
    id: 'michigan-ev', name: 'Formula SAE Electric', country: 'USA', venue: 'Michigan International Speedway',
    start: '2027-06-01', end: '2027-06-05', url: 'https://www.fsaeonline.com/cdsweb/reg/UpcomingCompList.aspx',
    note: 'Organiser marks these dates as tentative.',
  },
  {
    id: 'uk', name: 'Formula Student UK', country: 'United Kingdom', venue: 'Silverstone',
    start: '2027-07-14', end: '2027-07-18', url: 'https://imeche-formula-student-2027.eventsairsite.com/key-dates',
    note: 'Registered teams submit their design specification by 11 January 2027.',
  },
  {
    id: 'austria', name: 'Formula Student Austria', country: 'Austria', venue: 'Red Bull Ring',
    start: '2027-08-01', end: '2027-08-05', url: 'https://fs-world.org/competition/10',
    note: 'Exact days are from the FS World listing.',
  },
  {
    id: 'germany', name: 'Formula Student Germany', country: 'Germany', venue: 'Hockenheimring',
    start: '2027-08-10', end: '2027-08-15', url: 'https://www.formulastudent.de/',
    note: 'One of the best known events in Formula Student.',
  },
  {
    id: 'japan', name: 'Formula SAE Japan', country: 'Japan', venue: 'Aichi Sky Expo',
    start: '2027-08-23', end: '2027-08-28', url: 'https://en.jsae.or.jp/formula/fsaej/official_announce/',
    note: 'Organiser lists these dates as planned.',
  },
  // 2027 dates not announced. The 2026 event opened on 18 November in Hefei.
  {
    id: 'china', name: 'Formula Student China', country: 'China', venue: 'Luogang Park, Hefei',
    start: '2027-11-18', url: 'https://fs-world.org/competition', expected: true,
    note: 'Electric and driverless event. The 2026 edition opened on 18 November.',
  },
];

// Add the ids of events the team has decided to enter, e.g. ['japan'].
const TARGETS = [];

const PARTNERS = [
  ['Vehicle makers and assemblers', 'Engineering mentorship, design reviews and test facilities.'],
  ['Auto and motorcycle parts', 'Braking, steering, bearings, wheels and fasteners.'],
  ['Battery, motor and electronics', 'Cells, motor controllers, wiring and sensors.'],
  ['Steel and fabrication', 'Chassis tubing, machining, welding and composites.'],
  ['Tyres, lubricants and materials', 'Consumables for testing and race weeks.'],
  ['Software and logistics', 'CAD and simulation licences, car freight and team travel.'],
];

const RETURNS = [
  ['Talent', 'Meet engineering students who have designed, built and tested a real vehicle.'],
  ['Test bed', 'See your parts and materials used and reported on under racing loads.'],
  ['Visibility', 'Your brand on the car, team kit, website and competition media.'],
];

const day = (iso) => new Date(`${iso}T00:00:00`);
const format = (iso, options) => day(iso).toLocaleDateString('en-GB', options);
const range = (e) => `${day(e.start).getDate()}–${day(e.end).getDate()} ${format(e.start, { month: 'short' })}`;

const SEASONS = [
  { year: 2027, events: EVENTS },
  { year: 2028, events: EVENTS.map((e) => ({ ...e, expected: true, note: 'Based on the usual month.' })) },
];

/* ---------------- Waving chequered flag ---------------- */

function Flag({ className = '' }) {
  return (
    <svg className={`cp-flag ${className}`} viewBox="0 0 132 110" aria-hidden="true">
      <rect x="4" y="4" width="5" height="104" rx="2" className="cp-pole" />
      {Array.from({ length: 10 }, (_, col) => (
        <g key={col} className="cp-wave" style={{ animationDelay: `${col * 0.11 - 1.2}s`, '--lift': `${1 + col * 0.7}px` }}>
          {Array.from({ length: 6 }, (_, row) => (
            <rect
              key={row}
              x={9 + col * 11.6}
              y={12 + row * 11}
              width="12"
              height="11.3"
              fill={(col + row) % 2 ? '#fff' : '#111'}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}

/* ---------------- Hero with countdown ---------------- */

function Hero() {
  const next = EVENTS.find((e) => !e.expected && day(e.start) > new Date());
  const time = useCountdown(next ? `${next.start}T00:00:00` : 0);

  return (
    <header className="cp-hero">
      <Flag />
      <p className="cp-label">Formula Student · 2027 to 2028</p>
      <h1>Race calendar</h1>
      {next && (
        <>
          <p className="cp-next">
            Next up: <strong>{next.name}</strong>, {range(next)} {day(next.start).getFullYear()}, {next.country}
          </p>
          <div className="cp-clock">
            {Object.entries(time).map(([unit, value]) => (
              <div key={unit}>
                <b>{String(value).padStart(2, '0')}</b>
                <span>{unit}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </header>
  );
}

/* ---------------- Top-to-bottom track ---------------- */

function EventItem({ event, year, side }) {
  const today = new Date(new Date().toDateString());
  const days = Math.ceil((day(event.start) - today) / 86400000);
  const status = event.expected ? 'Dates to be announced'
    : day(event.end) < today ? 'Finished'
      : days <= 0 ? 'Running now' : `${days} days to go`;
  const future = year > 2027;

  return (
    <li className={`cp-item cp-${side} ${event.expected ? 'cp-expected' : ''}`}>
      <article>
        <p className="cp-date">
          {event.expected ? `${format(event.start, { month: 'long' })} ${year}` : `${range(event)} ${year}`}
          {event.expected && <em>Expected</em>}
          {TARGETS.includes(event.id) && !future && <em className="cp-target">Our target</em>}
        </p>
        <h3>{event.name}</h3>
        <p className="cp-place">{event.country} · {event.venue}</p>
        <p className="cp-note">{event.note}</p>
        {!future && (
          <p className="cp-foot">
            <span>{status}</span>
            <a href={event.url} target="_blank" rel="noreferrer">Details &rarr;</a>
          </p>
        )}
      </article>
    </li>
  );
}

function Timeline() {
  const ref = useRef(null);

  // The car follows the middle of the screen; events light up as it reaches them.
  useEffect(() => {
    const track = ref.current;
    const update = () => {
      const { top, height } = track.getBoundingClientRect();
      const reached = window.innerHeight * 0.55 - top;
      track.style.setProperty('--p', Math.max(0, Math.min(1, reached / height)));
      track.querySelectorAll('.cp-item').forEach((item) => {
        const y = item.getBoundingClientRect().top;
        item.classList.toggle('is-passed', y + 30 < window.innerHeight * 0.55);
        if (y < window.innerHeight * 0.9) item.classList.add('is-in');
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div className="cp-timeline" ref={ref}>
      <div className="cp-road" aria-hidden="true">
        <i />
        {/* top view of a formula car, driving down */}
        <svg viewBox="0 0 40 72">
          <path className="cp-tyre" d="M2 10h8v15H2zM30 10h8v15h-8zM1 47h9v17H1zM30 47h9v17h-9z" />
          <path className="cp-body" d="M5 4h30v6H23l1 15 6 12v14l-5 8v5h8v6H7v-6h8v-5l-5-8V37l6-12 1-15H5z" />
          <circle cx="20" cy="42" r="5" />
        </svg>
      </div>

      {SEASONS.map((season, s) => (
        <section key={season.year} aria-label={`${season.year} season`}>
          <div className="cp-year">
            <span>{s === 0 ? 'Lights out' : 'Next lap'}</span>
            <strong>{season.year}</strong>
          </div>
          <ol>
            {season.events.map((e, i) => (
              <EventItem key={e.id} event={e} year={season.year} side={i % 2 ? 'right' : 'left'} />
            ))}
          </ol>
        </section>
      ))}

      <div className="cp-finish">
        <Flag />
        <strong>Chequered flag</strong>
      </div>
    </div>
  );
}

/* ---------------- Team progress (only with API data) ---------------- */

function Readiness() {
  const { data } = useFetch(() => competitionsApi.current(), []);
  const rows = [
    ['Registration', data?.registrationStatus],
    ['Technical inspection', data?.technicalInspectionStatus],
    ['Design event', data?.designEventProgress],
    ['Cost event', data?.costEventProgress],
    ['Business event', data?.businessEventProgress],
  ].filter(([, value]) => value !== undefined && value !== null && value !== '');

  if (!rows.length) return null;

  return (
    <div className="cp-block">
      <p className="cp-label">Preparation</p>
      <h2>{data.name ?? 'Season readiness'}</h2>
      <dl className="cp-ready">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{typeof value === 'number' ? `${value}%` : value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ---------------- Page ---------------- */

export default function CompetitionPage() {
  return (
    <div className="cp">
      <style>{css}</style>

      <Hero />
      <Timeline />
      <Readiness />

      <div className="cp-block">
        <p className="cp-label">For automotive partners</p>
        <h2>Build the next engineers with us</h2>
        <p className="cp-lead">
          A Formula Student season puts students through the same work your industry hires for:
          design, manufacturing, testing, costing and pitching.
        </p>
        <div className="cp-returns">
          {RETURNS.map(([title, text]) => (
            <div key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="cp-block">
        <p className="cp-label">Who we are looking for</p>
        <h2>Partners for the grid</h2>
        <ul className="cp-partners">
          {PARTNERS.map(([title, text], i) => (
            <li key={title}>
              <b>P{i + 1}</b>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="cp-cta">
        <Flag />
        <div>
          <h2>Put your name on the grid</h2>
          <p>Tell us how your company would like to take part.</p>
        </div>
        <Link to="/sponsors">Become a sponsor</Link>
      </div>
    </div>
  );
}

/* ---------------- Styles (scoped to .cp) ---------------- */

const css = `
@import url('https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&family=Barlow+Condensed:ital,wght@0,600;0,700;1,700;1,800;1,900&display=swap');

.cp { --cp-ink: var(--ink, #2b2b2b); --cp-red: var(--red, #da1f2e); --cp-display: 'Barlow Condensed', 'Arial Narrow', sans-serif; font-family: 'Barlow', system-ui, sans-serif; }
.cp h1, .cp h2, .cp h3 { margin: 0; font-family: var(--cp-display); font-style: italic; text-transform: uppercase; letter-spacing: .01em; line-height: 1; }
.cp h1 { font-size: clamp(3.2rem, 11vw, 6.5rem); font-weight: 900; }
.cp h2 { font-size: clamp(2rem, 5vw, 3rem); font-weight: 800; }
.cp h3 { font-size: 1.65rem; font-weight: 800; }
.cp p { margin: 0; }
.cp ol, .cp ul { margin: 0; padding: 0; list-style: none; }
.cp .cp-label { margin-bottom: .5rem; color: var(--cp-red); font: 700 .95rem var(--cp-display); letter-spacing: .2em; text-transform: uppercase; }

.cp-hero { position: relative; overflow: hidden; padding: clamp(1.75rem, 5vw, 3.5rem); background: var(--cp-ink); color: #fff; border-bottom: 10px solid transparent;
  border-image: repeating-linear-gradient(90deg, var(--cp-red) 0 28px, #fff 28px 56px) 10; }
.cp-hero > .cp-flag { position: absolute; top: 1.5rem; right: 1.5rem; width: clamp(80px, 18vw, 190px); }
.cp-hero h1 { max-width: 7em; }
.cp .cp-next { margin-top: 1.25rem; color: #ccc; }
.cp-next strong { color: #fff; }
.cp-clock { display: flex; flex-wrap: wrap; gap: .5rem; margin-top: 1rem; }
.cp-clock div { display: grid; justify-items: center; min-width: 72px; padding: .5rem .75rem; background: #161616; border-bottom: 3px solid var(--cp-red); }
.cp-clock b { font: italic 800 2.5rem/1 var(--cp-display); font-variant-numeric: tabular-nums; }
.cp-clock span { color: #999; font: 600 .7rem var(--cp-display); letter-spacing: .18em; text-transform: uppercase; }

.cp-flag { width: 120px; overflow: visible; filter: drop-shadow(0 4px 8px rgb(0 0 0 / .35)); }
.cp-pole { fill: #b8bec6; }
.cp-wave { animation: cp-wave 1.2s ease-in-out infinite; }
@keyframes cp-wave { 0%, 100% { transform: translateY(calc(-1 * var(--lift))); } 50% { transform: translateY(var(--lift)); } }

/* Track down the middle */
.cp-timeline { --p: 0; position: relative; padding-top: 3rem; }
.cp-road { position: absolute; top: 0; bottom: 0; left: 50%; width: 30px; margin-left: -15px; background: var(--cp-ink); border-inline: 4px solid var(--cp-red); }
.cp-road::after { content: ''; position: absolute; top: 0; bottom: 0; left: 50%; width: 2px; margin-left: -1px; background: linear-gradient(#fff 50%, transparent 0) 0 0 / 2px 26px; }
.cp-road i { position: absolute; top: 0; left: 0; right: 0; height: calc(var(--p) * 100%); background: rgb(218 31 46 / .55); }
.cp-road svg { position: absolute; z-index: 2; left: 50%; top: calc(36px + var(--p) * (100% - 72px)); width: 40px; margin: -36px 0 0 -20px; fill: var(--cp-ink); filter: drop-shadow(0 6px 6px rgb(0 0 0 / .35)); }
.cp-tyre { fill: #111; stroke: #fff; stroke-width: 1.5; }
.cp-body { fill: var(--cp-red); stroke: #fff; stroke-width: 1.5; }

.cp-year { position: relative; z-index: 1; width: max-content; margin: 0 auto 2rem; padding: .5rem 2rem .7rem; background: var(--cp-ink); color: #fff; text-align: center; }
.cp-year::before { content: ''; position: absolute; left: 0; right: 0; top: -10px; height: 10px; background: conic-gradient(#111 25%, #fff 0 50%, #111 0 75%, #fff 0) 0 0 / 10px 10px; }
.cp-year span { display: block; color: #bbb; font: 600 .75rem var(--cp-display); letter-spacing: .24em; text-transform: uppercase; }
.cp-year strong { font: italic 900 3.2rem/1 var(--cp-display); }

.cp-item { position: relative; width: calc(50% - 56px); padding-bottom: 2rem; }
.cp-right { margin-left: auto; }
.cp-item::before { content: ''; position: absolute; top: 2rem; width: 41px; height: 2px; background: var(--cp-ink); }
.cp-left::before { right: -41px; }
.cp-right::before { left: -41px; }
.cp-item article { padding: 1.25rem 1.5rem; background: #fff; border: 1px solid #ddd; border-top: 5px solid var(--cp-ink); box-shadow: 0 8px 24px rgb(0 0 0 / .06);
  opacity: 0; transform: translateX(-40px); transition: opacity .5s, transform .5s, border-color .3s; }
.cp-right article { transform: translateX(40px); }
.cp-item.is-in article { opacity: 1; transform: none; }
.cp-item.is-passed article { border-top-color: var(--cp-red); }
.cp-expected article { border-style: dashed; border-top-style: solid; background: #fafafa; }
.cp-date { display: flex; flex-wrap: wrap; align-items: center; gap: .6rem; margin-bottom: .4rem !important; color: var(--cp-red); font: italic 800 1.25rem var(--cp-display); text-transform: uppercase; }
.cp-date em { padding: .05rem .45rem; border: 1px solid #999; color: #666; font: 600 .7rem var(--cp-display); letter-spacing: .14em; }
.cp-date .cp-target { background: var(--cp-red); border-color: var(--cp-red); color: #fff; }
.cp .cp-place { margin-top: .35rem; font-weight: 600; }
.cp .cp-note { margin-top: .35rem; color: #6b6b6b; font-size: .9rem; }
.cp .cp-foot { display: flex; justify-content: space-between; gap: 1rem; margin-top: 1rem; padding-top: .75rem; border-top: 1px solid #eee; font: 700 .95rem var(--cp-display); letter-spacing: .06em; text-transform: uppercase; }
.cp-foot span { color: #777; }

.cp-finish { position: relative; z-index: 1; display: grid; justify-items: center; gap: .5rem; width: max-content; margin: 0 auto; padding: 1.25rem 2rem; background: #fff; border: 2px solid var(--cp-ink); }
.cp-finish strong { font: italic 900 1.5rem var(--cp-display); text-transform: uppercase; }

/* Sponsor sections */
.cp-block { margin-top: 5rem; }
.cp .cp-lead { max-width: 60ch; margin-top: .75rem; color: #555; }
.cp-returns { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.5rem; margin-top: 2rem; }
.cp-returns div { padding-top: 1rem; border-top: 4px solid var(--cp-ink); }
.cp-returns p, .cp .cp-partners p { margin-top: .4rem; color: #555; }
.cp .cp-partners { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: .75rem; margin-top: 2rem; }
.cp-partners li { padding: 1.25rem; border: 1px solid #ddd; border-left: 5px solid var(--cp-ink); transition: border-color .2s, transform .2s; }
.cp-partners li:hover { border-left-color: var(--cp-red); transform: translateX(4px); }
.cp-partners b { display: block; margin-bottom: .25rem; color: var(--cp-red); font: italic 900 1.6rem var(--cp-display); }
.cp-ready { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: .5rem; margin: 1.5rem 0 0; }
.cp-ready div { padding: 1rem; border: 1px solid #ddd; }
.cp-ready dt { color: #888; font-size: .8rem; }
.cp-ready dd { margin: .25rem 0 0; font: 800 1.4rem var(--cp-display); }
.cp-cta { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1.5rem; margin-top: 5rem; padding: 2rem; background: var(--cp-ink); color: #fff; }
.cp-cta > div { flex: 1 1 260px; }
.cp-cta p { color: #bbb; }
.cp-cta a { padding: .8rem 1.6rem; background: var(--cp-red); color: #fff; font: italic 800 1.15rem var(--cp-display); letter-spacing: .06em; text-transform: uppercase; }
.cp-cta a:hover { background: #fff; color: var(--cp-ink); }

/* Phones: track on the left, one column */
@media (max-width: 760px) {
  .cp-road { left: 18px; }
  .cp-item, .cp-right { width: auto; margin-left: 56px; }
  .cp-item::before { left: -23px; right: auto; width: 23px; }
  .cp-item article, .cp-right article { transform: translateX(30px); }
  .cp-year, .cp-finish { margin-left: 56px; margin-right: 0; }
  .cp-hero > .cp-flag { top: 1rem; right: .75rem; }
  .cp-hero { padding: 5.5rem 1.25rem 1.75rem; }
  .cp-clock { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .cp-clock div { min-width: 0; padding-inline: .25rem; }
}
@media (prefers-reduced-motion: reduce) {
  .cp-wave { animation: none; }
  .cp-item article { transition: none; opacity: 1; transform: none; }
}
`;