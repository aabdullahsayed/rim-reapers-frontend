import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import VehicleDetailPage from '@/features/engineering/pages/VehicleDetailPage.jsx';

/* ---------- Edit these to match the team ---------- */
const LOOP = [
  ['Design', 'CAD models and packaging around the rules.'],
  ['Simulate', 'Stress, airflow and lap time, before cutting metal.'],
  ['Build', 'Cutting, welding, machining, wiring.'],
  ['Test', 'Track days, data logging, things breaking.'],
  ['Race', 'Judges, scrutineering and the stopwatch.'],
];

const CREW = [
  { id: 'chassis', name: 'Chassis & suspension', mission: 'Make it stiff, light and safe.', learn: ['CAD', 'FEA', 'Welding', 'Vehicle dynamics'] },
  { id: 'power', name: 'Powertrain', mission: 'Turn battery energy into launch.', learn: ['Motors', 'Battery packs', 'Cooling', 'High-voltage safety'] },
  { id: 'electronics', name: 'Electronics & software', mission: 'Give the car a nervous system.', learn: ['PCB design', 'Embedded C', 'CAN bus', 'Telemetry'] },
  { id: 'aero', name: 'Aerodynamics', mission: 'Find grip in thin air.', learn: ['CFD', 'Surfacing', 'Composites', 'Track testing'] },
  { id: 'business', name: 'Business & media', mission: 'Fund it and tell the story.', learn: ['Cost report', 'Business plan', 'Sponsorship', 'Content'] },
];

const SUPPORT = [
  ['Materials', 'Steel tube, composites, fasteners.', 'Chassis and bodywork'],
  ['Components', 'Motor, cells, dampers, tyres, sensors.', 'Powertrain and handling'],
  ['Manufacturing', 'CNC, laser cutting, workshop time.', 'Precision parts'],
  ['Software and expertise', 'Licences, mentoring, design reviews.', 'Simulation and design'],
  ['Funding', 'Registration, travel, testing.', 'Getting to the start line'],
];

/* ---------- Simple acceleration model (not real team data) ---------- */
const DISTANCE = 75; // metres, the Formula Student acceleration event
const CONTROLS = [
  { key: 'mass', label: 'Car + driver', unit: 'kg', min: 220, max: 400, step: 5 },
  { key: 'power', label: 'Peak power', unit: 'kW', min: 20, max: 80, step: 1 }, // 80 kW is the FS electric limit
  { key: 'grip', label: 'Tyre grip', unit: '', min: 0.9, max: 1.8, step: 0.05 },
];

function simulate({ mass, power, grip }) {
  const dt = 0.005;
  let t = 0, v = 0, x = 0, gripDistance = 0;
  const path = [0];
  while (x < DISTANCE && t < 15) {
    const traction = grip * mass * 9.81 * 0.7;             // about 70% of load on the driven rear wheels
    const motor = (power * 1000 * 0.85) / Math.max(v, 0.1); // 85% drivetrain efficiency
    const drag = 0.66 * v * v + 0.015 * mass * 9.81;        // air drag + rolling resistance
    v += ((Math.min(traction, motor) - drag) / mass) * dt;
    x += v * dt;
    t += dt;
    if (traction < motor) gripDistance = x;
    path.push(x);
  }
  return { time: t, speed: v * 3.6, gripDistance, path, dt };
}

function AccelLab() {
  const [setup, setSetup] = useState({ mass: 300, power: 60, grip: 1.4 });
  const [run, setRun] = useState(null); // { x, t } while the car is moving or after it stops
  const frame = useRef(0);
  const result = useMemo(() => simulate(setup), [setup]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const change = (key, value) => {
    cancelAnimationFrame(frame.current);
    setRun(null);
    setSetup((s) => ({ ...s, [key]: value }));
  };

  const launch = () => {
    cancelAnimationFrame(frame.current);
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(Math.max(now - start, 0) / 1000, result.time);
      const i = Math.min(Math.floor(t / result.dt), result.path.length - 1);
      setRun({ t, x: Math.min(result.path[i], DISTANCE) });
      if (t < result.time) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const progress = (run?.x ?? 0) / DISTANCE;

  return (
    <div className="eng-lab">
      <div className="eng-controls">
        {CONTROLS.map((c) => (
          <label key={c.key}>
            <span>{c.label}<b>{setup[c.key]} {c.unit}</b></span>
            <input type="range" min={c.min} max={c.max} step={c.step} value={setup[c.key]}
              onChange={(e) => change(c.key, Number(e.target.value))} />
          </label>
        ))}
      </div>

      <div className="eng-strip" aria-hidden="true">
        <div className="eng-car" style={{ '--p': progress }}>
          <svg viewBox="0 0 120 40">
            <path d="M4 8h16v5h-6l4 9 18-2 12-8h14l6 9 32 4 14 6v3H12l-4-9z" fill="#da1f2e" />
            <path d="M104 33h15v3h-15z" fill="#fff" />
            <path d="M52 12a6 6 0 1 1 10 4H50z" fill="#fff" />
            {[30, 92].map((cx) => (
              <g key={cx}><circle cx={cx} cy="29" r="10" fill="#0c0c0c" stroke="#777" strokeWidth="2" /><circle cx={cx} cy="29" r="3" fill="#bbb" /></g>
            ))}
          </svg>
        </div>
        <span>0 m</span><span>{DISTANCE} m</span>
      </div>

      <dl className="eng-readout">
        <div><dt>0–75 m</dt><dd>{(run ? run.t : result.time).toFixed(2)}<small> s</small></dd></div>
        <div><dt>Speed at the line</dt><dd>{result.speed.toFixed(0)}<small> km/h</small></dd></div>
        <div><dt>Grip-limited for</dt><dd>{result.gripDistance.toFixed(0)}<small> m</small></dd></div>
        <button type="button" onClick={launch}>Launch</button>
      </dl>
      <p>A simplified model for exploring trade-offs. These are not our car&apos;s figures.</p>
    </div>
  );
}

function CrewPicker() {
  const [id, setId] = useState(CREW[0].id);
  const role = CREW.find((c) => c.id === id);
  return (
    <div className="eng-crew">
      <div role="group" aria-label="Departments">
        {CREW.map((c) => (
          <button key={c.id} type="button" aria-pressed={c.id === id} onClick={() => setId(c.id)}>{c.name}</button>
        ))}
      </div>
      <article aria-live="polite">
        <h3>{role.mission}</h3>
        <p>What you will work with:</p>
        <ul>{role.learn.map((s) => <li key={s}>{s}</li>)}</ul>
        <Link to="/recruitment" className="eng-btn">Join this crew</Link>
      </article>
    </div>
  );
}

function Heading({ title, text }) {
  return (
    <header className="eng-heading">
      <h2>{title}</h2>
      <p>{text}</p>
    </header>
  );
}

export default function EngineeringPage() {
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="eng">
      <style>{css}</style>

      <header className="eng-hero">
        <h1>Engineered <em>to race</em></h1>
        <p>Explore the car, test a setup, and find where you fit.</p>
        <div>
          <button type="button" className="eng-btn" onClick={() => jump('crew')}>Join the crew</button>
          <button type="button" className="eng-btn is-ghost" onClick={() => jump('back')}>Back the car</button>
        </div>
      </header>

      <VehicleDetailPage />

      <section>
        <Heading title="Launch lab" text="You are the race engineer. Change the setup and chase a faster 75 m." />
        <AccelLab />
      </section>

      <section>
        <Heading title="From sketch to start line" text="Every season runs the same loop." />
        <ol className="eng-loop">
          {LOOP.map(([name, text]) => <li key={name}><h3>{name}</h3><p>{text}</p></li>)}
        </ol>
      </section>

      <section id="crew">
        <Heading title="Pick your pit crew" text="Choose a department to see what you would be doing." />
        <CrewPicker />
      </section>

      <section id="back">
        <Heading title="Power the build" text="Support can be more than money. Each kind goes straight into the car." />
        <ul className="eng-support">
          {SUPPORT.map(([type, what, where]) => (
            <li key={type}><strong>{type}</strong><span>{what}</span><em>{where}</em></li>
          ))}
        </ul>
        <Link to="/sponsors" className="eng-btn">Become a sponsor</Link>
      </section>
    </div>
  );
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;1,800;1,900&display=swap');

.eng { --eng-red: var(--red, #da1f2e); --eng-ink: var(--ink, #2b2b2b); --eng-display: 'Barlow Condensed', 'Arial Narrow', sans-serif; }
.eng section[id] { scroll-margin-top: 5rem; }

.eng-hero { padding: 1rem 0 2rem; margin-bottom: 2rem; border-bottom: 4px solid var(--eng-red); }
.eng .eng-hero h1 { margin: 0; font: italic 900 clamp(3rem, 10vw, 6rem)/.95 var(--eng-display); text-transform: uppercase; }
.eng-hero h1 em { color: var(--eng-red); }
.eng-hero p { margin: .75rem 0 1.25rem; font-size: 1.05rem; }
.eng-hero div { display: flex; flex-wrap: wrap; gap: .75rem; }

.eng .eng-btn { display: inline-block; padding: .7rem 1.4rem; border: 2px solid var(--eng-red); background: var(--eng-red); color: #fff; font: italic 800 1.05rem var(--eng-display); letter-spacing: .06em; text-transform: uppercase; cursor: pointer; }
.eng .eng-btn:hover { background: var(--eng-ink); border-color: var(--eng-ink); color: #fff; }
.eng .eng-btn.is-ghost { background: transparent; border-color: var(--eng-ink); color: var(--eng-ink); }
.eng .eng-btn.is-ghost:hover { background: var(--eng-ink); color: #fff; }

/* the embedded vehicle page reads as one section of this page */
.eng .vd .page-header h1 { font: italic 900 2.2rem var(--eng-display); }
.eng .vd .vd-status a { display: none; }

.eng > section { margin-top: 4.5rem; }
.eng-heading { margin-bottom: 1.5rem; }
.eng .eng-heading h2 { margin: 0 0 .25rem; font: italic 900 clamp(2rem, 6vw, 3rem)/1 var(--eng-display); text-transform: uppercase; }
.eng-heading p { margin: 0; color: #666; }

.eng-lab { padding: 1.5rem; background: #1c1c1c; color: #fff; border-top: 6px solid var(--eng-red); }
.eng-controls { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
.eng-controls span { display: flex; justify-content: space-between; font-size: .75rem; letter-spacing: .08em; text-transform: uppercase; color: #aaa; }
.eng-controls b { color: #fff; }
.eng-controls input { width: 100%; height: 2rem; accent-color: var(--eng-red); }
.eng-strip { position: relative; height: 84px; margin: 1.25rem 0; border-block: 2px solid #555; background: repeating-linear-gradient(90deg, #777 0 24px, transparent 0 48px) 0 100% / 100% 2px no-repeat; }
.eng-strip::after { content: ''; position: absolute; top: 0; bottom: 0; right: 0; width: 16px; background: conic-gradient(#111 25%, #fff 0 50%, #111 0 75%, #fff 0) 0 0 / 16px 16px; opacity: .8; }
.eng-car { position: absolute; z-index: 1; bottom: 2px; width: 100px; left: calc((100% - 100px) * var(--p)); }
.eng-car svg { display: block; width: 100%; }
.eng-strip span { position: absolute; top: 6px; left: 0; font-size: .7rem; color: #999; }
.eng-strip span + span { left: auto; right: 24px; }
.eng-readout { display: grid; grid-template-columns: repeat(3, 1fr) auto; gap: 1rem; align-items: center; margin: 0; }
.eng-readout dt { color: #aaa; font-size: .7rem; letter-spacing: .08em; text-transform: uppercase; }
.eng-readout dd { margin: 0; font: italic 900 2.5rem var(--eng-display); font-variant-numeric: tabular-nums; }
.eng-readout small { font-size: 1rem; color: #aaa; }
.eng-readout button { padding: 1rem 2rem; border: 0; background: var(--eng-red); color: #fff; font: italic 900 1.4rem var(--eng-display); text-transform: uppercase; cursor: pointer; }
.eng-readout button:hover { background: #fff; color: #1c1c1c; }
.eng-lab p { margin: 1rem 0 0; color: #888; font-size: .75rem; }

.eng-loop { display: grid; grid-template-columns: repeat(5, 1fr); margin: 0; padding: 0; list-style: none; counter-reset: lap; }
.eng-loop li { counter-increment: lap; padding: 1.25rem 1rem 0 0; border-top: 6px solid var(--eng-ink); }
.eng-loop li:nth-child(even) { border-top-color: var(--eng-red); }
.eng-loop li::before { content: 'T' counter(lap); color: var(--eng-red); font: italic 900 1rem var(--eng-display); }
.eng .eng-loop h3 { margin: .25rem 0; font: italic 800 1.5rem var(--eng-display); text-transform: uppercase; }
.eng-loop p { margin: 0; color: #666; font-size: .9rem; }

.eng-crew { display: grid; grid-template-columns: minmax(220px, 1fr) 2fr; border: 1px solid #ddd; }
.eng-crew > div { display: flex; flex-direction: column; border-right: 1px solid #ddd; }
.eng-crew > div button { flex: 1; padding: 1rem 1.25rem; border: 0; border-bottom: 1px solid #ddd; background: #fff; color: var(--eng-ink); text-align: left; font: italic 800 1.2rem var(--eng-display); text-transform: uppercase; cursor: pointer; }
.eng-crew > div button[aria-pressed='true'] { background: var(--eng-ink); color: #fff; box-shadow: inset 6px 0 var(--eng-red); }
.eng .eng-crew article { margin: 0; padding: 2rem; }
.eng .eng-crew h3 { margin: 0 0 1rem; font: italic 900 2rem var(--eng-display); text-transform: uppercase; }
.eng-crew ul { display: flex; flex-wrap: wrap; gap: .5rem; margin: 0 0 1.75rem; padding: 0; list-style: none; }
.eng-crew li { padding: .4rem .8rem; border: 1px solid var(--eng-ink); font-size: .85rem; }

.eng-support { margin: 0 0 1.5rem; padding: 0; list-style: none; border-top: 3px solid var(--eng-ink); }
.eng-support li { display: grid; grid-template-columns: 1fr 1.6fr 1fr; gap: 1rem; align-items: center; padding: 1rem .5rem; border-bottom: 1px solid #ddd; }
.eng-support li:hover { background: #f6f6f6; box-shadow: inset 4px 0 var(--eng-red); }
.eng-support strong { font: italic 800 1.35rem var(--eng-display); text-transform: uppercase; }
.eng-support em { color: var(--eng-red); font-size: .85rem; font-style: normal; text-align: right; }

@media (max-width: 800px) {
  .eng-lab { padding: 1.25rem 1rem; }
  .eng-controls { grid-template-columns: 1fr; gap: .75rem; }
  .eng-readout { grid-template-columns: repeat(3, 1fr); }
  .eng-readout dd { font-size: 1.9rem; }
  .eng-readout button { grid-column: 1 / -1; }
  .eng-loop { grid-template-columns: 1fr; gap: 1.25rem; }
  .eng-crew { grid-template-columns: 1fr; }
  .eng-crew > div { border-right: 0; }
  .eng .eng-crew article { padding: 1.25rem; }
  .eng-support li { grid-template-columns: 1fr; gap: .25rem; }
  .eng-support em { text-align: left; }
}
`;

