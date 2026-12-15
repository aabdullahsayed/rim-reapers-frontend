import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '@/hooks/useFetch';
import { useCountdown } from '@/hooks/useCountdown';
import { newsApi } from '@/features/news/newsApi';
import { competitionsApi } from '@/features/competition/competitionsApi';
import { achievementsApi } from '@/features/achievements/achievementsApi';
import { sponsorsApi } from '@/features/sponsors/sponsorsApi';

// Put the team logo at public/logo.png (a white or transparent background both work).
const LOGO_SRC = `${import.meta.env.BASE_URL}logo.png`;
const INK = '#2b2b2b';
const RED = '#da1f2e';

/* ---------------- Dot matrix logo ---------------- */

// Used only if the logo file is missing.
function drawFallback() {
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 340;
  const g = c.getContext('2d');
  g.textAlign = 'center';
  g.fillStyle = INK;
  g.font = 'italic 900 170px "Arial Black", Arial, sans-serif';
  g.fillText('RIM REAPERS', 600, 200, 1160);
  g.fillStyle = RED;
  g.font = 'italic 700 58px Arial, sans-serif';
  g.fillText('ROLLING BEYOND SPEED', 600, 300, 1100);
  return c;
}

// Trim the white / transparent margin around the artwork.
function cropToInk(source) {
  const c = document.createElement('canvas');
  c.width = source.width;
  c.height = source.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(source, 0, 0);
  const { data } = g.getImageData(0, 0, c.width, c.height);
  let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;

  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      const i = (y * c.width + x) * 4;
      if (data[i + 3] > 40 && (data[i] < 235 || data[i + 1] < 235 || data[i + 2] < 235)) {
        x0 = Math.min(x0, x); y0 = Math.min(y0, y);
        x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
    }
  }
  return { image: source, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

// One grid cell per dot: darkness sets the dot size, hue sets red or charcoal.
function buildDots(art, width) {
  const step = Math.max(2.4, width / 230);
  const cols = Math.floor(width / step);
  const rows = Math.ceil((cols * art.h) / art.w);
  const c = document.createElement('canvas');
  c.width = cols;
  c.height = rows;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff';
  g.fillRect(0, 0, cols, rows);
  g.drawImage(art.image, art.x, art.y, art.w, art.h, 0, 0, cols, (cols * art.h) / art.w);
  const { data } = g.getImageData(0, 0, cols, rows);
  const dots = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const i = (row * cols + col) * 4;
      const [r, gr, b] = [data[i], data[i + 1], data[i + 2]];
      const red = r - gr > 60 && r - b > 60;
      const cover = Math.min(1, (255 - (red ? gr : (r + gr + b) / 3)) / (red ? 224 : 212));
      if (cover < 0.18) continue;
      dots.push({
        x: (col + 0.5) * step,
        y: (row + 0.5) * step,
        r: step * 0.56 * Math.sqrt(cover),
        red,
        delay: (col / cols) * 1300 + Math.random() * 350, // left-to-right sweep
      });
    }
  }
  return { dots, height: rows * step };
}

function DotMatrixLogo() {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let art, frame, start, width = 0, active = true;

    const render = () => {
      if (!active || !art || !wrap.clientWidth || wrap.clientWidth === width) return;
      width = wrap.clientWidth;
      cancelAnimationFrame(frame);

      const { dots, height } = buildDots(art, width);
      const ratio = window.devicePixelRatio || 1;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.height = `${height}px`;
      const g = canvas.getContext('2d');
      g.setTransform(ratio, 0, 0, ratio, 0, 0);

      const tick = (now) => {
        start ??= now;
        const elapsed = still ? Infinity : now - start;
        let pending = false;
        g.clearRect(0, 0, width, height);

        for (const d of dots) {
          const p = Math.max(0, Math.min(1, (elapsed - d.delay) / 450));
          if (p < 1) pending = true;
          if (p === 0) continue;
          g.fillStyle = d.red || p < 0.55 ? RED : INK; // red flash at the leading edge
          g.beginPath();
          g.arc(d.x, d.y, d.r * (p + Math.sin(p * Math.PI) * 0.45), 0, Math.PI * 2);
          g.fill();
        }
        if (pending) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const load = (source) => {
      if (!active) return;
      art = cropToInk(source);
      render();
    };
    const img = new Image();
    img.onload = () => load(img);
    img.onerror = () => load(drawFallback());
    img.src = LOGO_SRC;

    const observer = new ResizeObserver(render);
    observer.observe(wrap);
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={wrapRef} className="home-logo">
      <canvas ref={canvasRef} role="img" aria-label="Rim Reapers - Rolling Beyond Speed" />
    </div>
  );
}

/* ---------------- Scroll reveal and sections ---------------- */

function Reveal({ children, className = '' }) {
  const ref = useRef(null);
  const [state, setState] = useState('hidden');

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setState('revealing');
      observer.disconnect();
    }, { threshold: 0.15 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`dm dm-${state} ${className}`}
      onAnimationEnd={() => setState('done')}
    >
      {children}
    </div>
  );
}

function Section({ title, to, linkText, children }) {
  return (
    <section className="home-section">
      <Reveal>
        <div className="home-head">
          <h2>{title}</h2>
          {to && <Link to={to}>{linkText}</Link>}
        </div>
        {children}
      </Reveal>
    </section>
  );
}

// Loading, error and empty states for API lists.
function ApiList({ request, empty, limit = 3, children }) {
  const { data, loading } = request;
  if (loading) return <p className="home-muted">Loading...</p>;
  const items = Array.isArray(data) ? data.slice(0, limit) : [];
  if (!items.length) return <p className="home-muted">{empty}</p>;
  return <div className="home-grid">{items.map(children)}</div>;
}

function Countdown({ competition }) {
  const time = useCountdown(competition.startDate);
  return (
    <>
      <p>
        <strong>{competition.name}</strong>
        {competition.location && `, ${competition.location}`}
      </p>
      <div className="home-clock">
        {Object.entries(time).map(([unit, value]) => (
          <div key={unit}>
            <b>{String(value).padStart(2, '0')}</b>
            <span>{unit}</span>
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------------- Start lights ---------------- */

const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Five red lights, then lights out: the logo builds when they go dark.
function StartLights({ onGo }) {
  const [lit, setLit] = useState(0);

  useEffect(() => {
    if (prefersStill()) {
      onGo();
      return undefined;
    }
    const timers = [1, 2, 3, 4, 5].map((n) => setTimeout(() => setLit(n), n * 330));
    timers.push(setTimeout(() => { setLit(0); onGo(); }, 2300));
    return () => timers.forEach(clearTimeout);
  }, [onGo]);

  return (
    <div className="lights" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <div key={n} className={lit >= n ? 'on' : ''}><i /><i /></div>
      ))}
    </div>
  );
}

/* ---------------- Racing car ---------------- */

function Wheel({ x, r }) {
  return (
    <g transform={`translate(${x} ${130 - r})`}>
      <circle r={r} fill="#111" />
      <circle r={r - 8} fill="none" stroke="#555" strokeWidth="2" />
      <g className="wheel">
        <circle r={r * 0.52} fill="#d9dde2" />
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d={`M0 0L0 ${-r * 0.5}`} transform={`rotate(${a})`} stroke={INK} strokeWidth="5" />
        ))}
      </g>
      <circle r="5" fill={RED} />
    </g>
  );
}

function FormulaCar() {
  return (
    <svg className="car" viewBox="0 0 420 140" aria-hidden="true">
      <g className="chassis">
        {/* rear wing */}
        <path d="M14 30h62l-4 13H20z" fill={RED} />
        <path d="M10 22h8v42h-8zM74 24h7v30h-7z" fill={INK} />
        <path d="M42 43l20 46h10L54 43z" fill={INK} />
        {/* roll hoop, driver and cockpit */}
        <path d="M150 74l20-48h16l22 48z" fill={INK} />
        <circle cx="213" cy="55" r="17" fill={RED} />
        <path d="M213 49h17v9h-19z" fill="#111" />
        <path d="M194 74c10-12 40-14 58 2z" fill="#111" />
        {/* body and nose */}
        <path d="M66 92l34-24 62-8 26 14h72l70 18 62 16v8l-64 2-16-6H118l-22 8H70z" fill={RED} />
        {/* side pod and floor */}
        <path d="M150 84h112l18 28H138z" fill={INK} />
        <path d="M92 112h240v8H92z" fill="#111" />
        <path d="M102 76l60-8 22 10-86 8z" fill="#fff" opacity=".25" />
        <text x="208" y="106" textAnchor="middle" fill="#fff" fontSize="22" fontStyle="italic" fontWeight="900">
          RIM REAPERS
        </text>
        {/* front wing */}
        <path d="M352 118h58l6 9h-68z" fill={INK} />
        <path d="M402 100h9v24h-9z" fill={RED} />
      </g>
      <Wheel x={88} r={36} />
      <Wheel x={332} r={31} />
    </svg>
  );
}

function RaceStrip({ go }) {
  return (
    <div className={`strip ${go ? 'go' : ''}`} aria-hidden="true">
      <div className="runner">
        <div className="trails"><i /><i /><i /><i /></div>
        <FormulaCar />
        <div className="sparks"><i /><i /><i /><i /><i /></div>
      </div>
      <div className="road-run" />
    </div>
  );
}

/* ---------------- Scroll progress car ---------------- */

function RaceProgress() {
  const ref = useRef(null);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      ref.current.style.setProperty('--p', max > 0 ? window.scrollY / max : 0);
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
    <div ref={ref} className="progress" aria-hidden="true">
      <svg viewBox="0 0 64 24">
        <path d="M2 6h8v4h10l6-5h10l4 5h14l8 5v3H2z" />
        <circle cx="15" cy="18" r="6" />
        <circle cx="49" cy="18" r="6" />
      </svg>
    </div>
  );
}

/* ---------------- Engine sound (Web Audio, no audio files) ---------------- */

const GEARS = 5;

// Gear and revs (0 to 1) for a throttle value: revs climb, then drop on each upshift.
function revsFor(power) {
  const g = Math.min(GEARS - 1, Math.floor(power / (100 / GEARS)));
  const within = (power - g * (100 / GEARS)) / (100 / GEARS);
  return { gear: g + 1, revs: g === 0 ? 0.08 + within * 0.82 : 0.5 + within * 0.5 };
}

function createEngineSound() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  const ctx = new Ctx();

  const master = ctx.createGain();
  const limiter = ctx.createDynamicsCompressor();
  master.gain.value = 0.5;
  master.connect(limiter).connect(ctx.destination);

  const osc = (type, out) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.connect(out);
    o.start();
    return o;
  };
  const gain = (value, out) => {
    const g = ctx.createGain();
    g.gain.value = value;
    g.connect(out);
    return g;
  };

  // Combustion voice: stacked harmonics, distorted, then filtered.
  const engineOut = gain(0, master);
  const tone = ctx.createBiquadFilter();
  tone.type = 'lowpass';
  tone.Q.value = 4;
  tone.connect(engineOut);
  const drive = ctx.createWaveShaper();
  drive.curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh(((i / 511.5) - 1) * 3));
  drive.connect(tone);
  const voices = [['sawtooth', 1, 0.5], ['square', 0.5, 0.35], ['sawtooth', 2.01, 0.25]]
    .map(([type, ratio, level]) => ({ node: osc(type, gain(level, drive)), ratio }));

  // Electric voice: motor and inverter whine.
  const motorOut = gain(0, master);
  const whine = [['triangle', 1, 0.6], ['sine', 2.52, 0.3], ['sine', 5.04, 0.08]]
    .map(([type, ratio, level]) => ({ node: osc(type, gain(level, motorOut)), ratio }));

  // Noise for intake and wind, also used for exhaust pops.
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const noise = (out) => {
    const n = ctx.createBufferSource();
    n.buffer = buffer;
    n.connect(out);
    return n;
  };
  const air = ctx.createBiquadFilter();
  air.type = 'bandpass';
  air.frequency.value = 1800;
  const airOut = gain(0, master);
  air.connect(airOut);
  const wind = noise(air);
  wind.loop = true;
  wind.start();

  const glide = (param, value) => param.setTargetAtTime(value, ctx.currentTime, 0.03);
  let lastGear = 1;

  return {
    resume: () => ctx.resume(),
    suspend: () => ctx.suspend(),
    close: () => ctx.close(),

    update(power, throttle, mode) {
      const { gear, revs } = revsFor(power);
      const electric = mode === 'electric';

      const pitch = 55 + revs * 340;
      voices.forEach((v) => glide(v.node.frequency, pitch * v.ratio));
      glide(tone.frequency, 500 + revs * 4500);
      glide(engineOut.gain, electric ? 0 : 0.12 + (throttle ? 0.22 : 0.08) * revs);

      const spin = 140 + power * 9;
      whine.forEach((v) => glide(v.node.frequency, spin * v.ratio));
      glide(motorOut.gain, electric ? 0.06 + (power / 100) * 0.45 : 0);
      glide(airOut.gain, (power / 100) * (electric ? 0.06 : 0.1));

      // Short crackle when downshifting off throttle.
      if (!electric && !throttle && gear < lastGear) {
        [0, 0.07].forEach((delay) => {
          const env = gain(0, master);
          const at = ctx.currentTime + delay;
          env.gain.setValueAtTime(0.5, at);
          env.gain.exponentialRampToValueAtTime(0.001, at + 0.05);
          const pop = noise(env);
          pop.start(at);
          pop.stop(at + 0.06);
          pop.onended = () => env.disconnect();
        });
      }
      lastGear = gear;
    },
  };
}

/* ---------------- Throttle simulator ---------------- */

function ThrottleSim() {
  const [power, setPower] = useState(0);
  const pressed = useRef(false);
  const frame = useRef(0);
  const value = useRef(0);
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState('engine');
  const sound = useRef(null);
  const modeRef = useRef(mode);
  const boxRef = useRef(null);

  const startEngine = () => {
    sound.current ??= createEngineSound();
    sound.current?.resume();
    sound.current?.update(value.current, pressed.current, modeRef.current);
    setRunning(true);
  };

  const stopEngine = () => {
    sound.current?.suspend();
    setRunning(false);
  };

  const changeMode = (next) => {
    modeRef.current = next;
    setMode(next);
    sound.current?.update(value.current, pressed.current, next);
  };

  // Go quiet when the section is off screen or the tab is hidden.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => !entry.isIntersecting && stopEngine());
    observer.observe(boxRef.current);
    const onHide = () => document.hidden && stopEngine();
    document.addEventListener('visibilitychange', onHide);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onHide);
      sound.current?.close();
      sound.current = null;
    };
  }, []);

  // Runs only while the value is changing.
  const run = () => {
    cancelAnimationFrame(frame.current);
    let last;
    const tick = (now) => {
      const dt = Math.min(0.05, (now - (last ?? now)) / 1000);
      last = now;
      const next = value.current + (pressed.current ? 42 : -60) * dt;
      value.current = Math.max(0, Math.min(100, next));
      setPower(value.current);
      sound.current?.update(value.current, pressed.current, modeRef.current);
      const settled = pressed.current ? value.current === 100 : value.current === 0;
      if (!settled) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const press = (on) => {
    if (pressed.current === on) return;
    pressed.current = on;
    if (on) startEngine(); // pressing the pedal also switches the sound on
    run();
  };

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const isKey = (e) => e.key === ' ' || e.key === 'Enter';

  return (
    <div className="sim" ref={boxRef}>
      <div className="sim-controls">
        <button type="button" aria-pressed={running} onClick={running ? stopEngine : startEngine}>
          {running ? 'Stop engine' : 'Start engine'}
        </button>
        <span role="group" aria-label="Sound type">
          {[['engine', 'Formula engine'], ['electric', 'Electric']].map(([id, label]) => (
            <button key={id} type="button" aria-pressed={mode === id} onClick={() => changeMode(id)}>
              {label}
            </button>
          ))}
        </span>
      </div>
      <div className="leds" aria-hidden="true">
        {Array.from({ length: 15 }, (_, i) => (
          <i key={i} className={power > i * 6.6 + 1 ? (i < 5 ? 'g' : i < 10 ? 'r' : 'b') : ''} />
        ))}
      </div>

      <svg viewBox="0 0 300 180" role="img" aria-label={`Throttle ${Math.round(power)} percent`}>
        <path className="dial" d="M30 160a120 120 0 0 1 240 0" />
        <path className="dial-fill" pathLength="100" strokeDasharray={`${power} 100`} d="M30 160a120 120 0 0 1 240 0" />
        {Array.from({ length: 11 }, (_, i) => (
          <line key={i} x1="44" y1="160" x2="58" y2="160" transform={`rotate(${i * 18} 150 160)`} />
        ))}
        <line className="needle" x1="150" y1="160" x2="62" y2="160" transform={`rotate(${power * 1.8} 150 160)`} />
        <circle cx="150" cy="160" r="12" />
        <text x="150" y="125" textAnchor="middle">{Math.round(power)}%</text>
      </svg>

      <button
        type="button"
        className="pedal"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); press(true); }}
        onPointerUp={() => { if (running) sound.current?.resume(); press(false); }}
        onPointerCancel={() => press(false)}
        onKeyDown={(e) => { if (isKey(e)) { e.preventDefault(); press(true); } }}
        onKeyUp={(e) => isKey(e) && press(false)}
        onBlur={() => press(false)}
        onContextMenu={(e) => e.preventDefault()}
      >
        Hold to accelerate
      </button>
      <p className="note">
        {pressed.current ? 'Motor driving' : power > 0 ? 'Regenerative braking' : 'Ready'}
        {' '}&middot; Gear {revsFor(power).gear} &middot; just for fun, not team telemetry
      </p>
    </div>
  );
}

/* ---------------- One season, one lap ---------------- */

const STAGES = [
  ['Design', 'Concept, rules check and CAD of every assembly.'],
  ['Simulate', 'Stress, airflow and powertrain analysis before cutting metal.'],
  ['Fabricate', 'Cutting, welding, wiring and assembling the car.'],
  ['Test', 'Track runs, data logging and fixing what breaks.'],
  ['Compete', 'Scrutineering, static events and dynamic events.'],
];

const TRACK = 'M60 200C20 180 20 90 70 60S190 20 240 60s40 80 100 60 40-90 120-90 100 70 70 130-90 30-150 50-90 40-170 30S90 215 60 200Z';

function Lap() {
  const [stage, setStage] = useState(0);
  const trackRef = useRef(null);
  const carRef = useRef(null);
  const progress = useRef(0);

  useEffect(() => {
    const path = trackRef.current;
    const length = path.getTotalLength();
    const still = prefersStill();
    let frame, last;

    const tick = (now) => {
      const dt = Math.min(0.05, (now - (last ?? now)) / 1000);
      last = now;
      if (!still) progress.current = (progress.current + dt / 14) % 1;
      const at = progress.current * length;
      const p = path.getPointAtLength(at);
      const q = path.getPointAtLength((at + 2) % length);
      const angle = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
      carRef.current.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${angle})`);
      setStage(Math.floor(progress.current * STAGES.length));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const jump = (i) => {
    progress.current = i / STAGES.length;
    setStage(i);
  };

  return (
    <div className="lap">
      <svg viewBox="0 0 560 280" aria-hidden="true">
        <path className="kerb" d={TRACK} />
        <path ref={trackRef} className="road" d={TRACK} />
        <path className="line" d={TRACK} />
        <g ref={carRef}>
          {/* top view of a formula car, pointing right */}
          <path className="tyres" d="M-15 -11h9v5h-9zM-15 6h9v5h-9zM7 -10h8v4h-8zM7 6h8v4h-8z" />
          <path className="body" d="M-18 -8h4v5h8l5-3h8l2 4h9v-6h3v16h-3v-6H9l-2 4h-8l-5-3h-8v5h-4z" />
        </g>
      </svg>
      <ol>
        {STAGES.map(([name, text], i) => (
          <li key={name}>
            <button type="button" aria-pressed={i === stage} onClick={() => jump(i)}>
              <b>S{i + 1}</b>
              <strong>{name}</strong>
              <span>{text}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------------- Animated subsystem drawings ---------------- */

const coil = 'M60 22' + Array.from({ length: 7 }, (_, i) => `L${i % 2 ? 44 : 76} ${29 + i * 6}`).join('') + 'L60 72';

const SUBSYSTEMS = [
  ['Suspension', 'Wishbones, dampers and geometry', (
    <>
      <g className="spring"><path d={coil} /><circle cx="60" cy="20" r="6" /></g>
      <path d="M20 80h80M60 72v8" />
    </>
  )],
  ['Motor', 'Electric drive and transmission', (
    <>
      <circle cx="60" cy="50" r="36" />
      <g className="rotor">
        {[0, 60, 120].map((a) => <path key={a} d="M34 50h52" transform={`rotate(${a} 60 50)`} />)}
        <circle cx="60" cy="50" r="12" className="hot" />
      </g>
    </>
  )],
  ['Battery', 'Accumulator and BMS', (
    <>
      <path d="M16 28h82v44H16zM98 40h8v20h-8" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} className="cell" x={23 + i * 14} y="35" width="10" height="30" style={{ animationDelay: `${i * 0.25}s` }} />
      ))}
    </>
  )],
  ['Electronics', 'Sensors, control and safety', (
    <>
      <path d="M10 14h100v72H10z" />
      <path className="signal" d="M14 56h18l8-30 12 50 10-38 8 18h36" />
    </>
  )],
  ['Aerodynamics', 'Wings, floor and airflow', (
    <>
      <path d="M34 56c4-16 34-18 62 0-22-2-44 6-62 0z" />
      {[24, 38, 72, 86].map((y) => (
        <path key={y} className="flow" d={`M6 ${y}C40 ${y} 45 ${y < 50 ? y - 12 : y - 4} 70 ${y < 50 ? y - 6 : y - 2}s30 6 44 4`} />
      ))}
    </>
  )],
];

function Subsystems() {
  return (
    <div className="systems">
      {SUBSYSTEMS.map(([name, text, drawing], i) => (
        <Link key={name} to="/engineering" className="system">
          <b>SYS-0{i + 1}</b>
          <svg viewBox="0 0 120 100" aria-hidden="true">{drawing}</svg>
          <h3>{name}</h3>
          <p>{text}</p>
        </Link>
      ))}
    </div>
  );
}

const WORDS = ['Design', 'Simulate', 'Fabricate', 'Test', 'Race', 'Repeat'];

function Ticker() {
  return (
    <div className="ticker" aria-hidden="true">
      <div>
        {[0, 1, 2, 3].flatMap((copy) => WORDS.map((w) => <span key={`${copy}-${w}`}>{w}</span>))}
      </div>
    </div>
  );
}

/* ---------------- Page ---------------- */

export default function HomePage() {
  const competition = useFetch(() => competitionsApi.current(), []);
  const news = useFetch(() => newsApi.list(), []);
  const achievements = useFetch(() => achievementsApi.list(), []);
  const sponsors = useFetch(() => sponsorsApi.list(), []);

  const [go, setGo] = useState(false);
  const lightsOut = useCallback(() => setGo(true), []);

  return (
    <div className="home">
      <style>{css}</style>

      {/* FR-01.1, FR-01.9 */}
      <header className="home-hero">
        <div className="streaks" aria-hidden="true">
          {[12, 24, 38, 61, 74, 88].map((top, i) => (
            <i key={top} style={{ top: `${top}%`, animationDelay: `${i * 0.37}s` }} />
          ))}
        </div>
        <StartLights onGo={lightsOut} />
        <div className="logo-slot">{go && <DotMatrixLogo />}</div>
        <div className="home-actions">
          <Link className="home-btn home-btn-red" to="/recruitment">Join the team</Link>
          <Link className="home-btn" to="/engineering">Explore our car</Link>
          <Link className="home-btn" to="/sponsors">Partner with us</Link>
        </div>
        <RaceStrip go={go} />
      </header>

      <Ticker />

      {/* FR-01.2, FR-01.3 (replace with the official wording) */}
      <Section title="Who we are" to="/about" linkText="About us">
        <p className="home-lead">
          Rim Reapers is a university Formula Student team designing and building electric race cars.
        </p>
        <div className="home-grid">
          <article className="home-card">
            <h3>Mission</h3>
            <p>Add the team mission here.</p>
          </article>
          <article className="home-card">
            <h3>Vision</h3>
            <p>Add the team vision here.</p>
          </article>
        </div>
      </Section>

      <Section title="Inside the machine" to="/engineering" linkText="Explore our car">
        <Subsystems />
      </Section>

      <div className="dark">
        <Section title="Feel the torque">
          <ThrottleSim />
        </Section>
      </div>

      <Section title="One season, one lap">
        <Lap />
      </Section>

      {/* FR-01.5 */}
      <Section title="Next competition" to="/competition" linkText="Competition dashboard">
        {competition.data?.startDate
          ? <Countdown competition={competition.data} />
          : <p className="home-muted">The next competition will be announced soon.</p>}
      </Section>

      {/* FR-01.4 */}
      <Section title="Latest news" to="/news" linkText="All news">
        <ApiList request={news} empty="No news published yet.">
          {(item) => (
            <Link key={item.id} to={`/news/${item.id}`} className="home-card">
              <h3>{item.title}</h3>
              {item.publishedAt && <p>{new Date(item.publishedAt).toLocaleDateString()}</p>}
            </Link>
          )}
        </ApiList>
      </Section>

      {/* FR-01.6 */}
      <Section title="Achievements" to="/achievements" linkText="All achievements">
        <ApiList request={achievements} empty="Achievements will appear here.">
          {(item) => (
            <article key={item.id} className="home-card">
              <h3>{item.title}</h3>
              <p>{item.year}</p>
            </article>
          )}
        </ApiList>
      </Section>

      {/* FR-01.7 */}
      <Section title="Sponsors and partners" to="/sponsors" linkText="Become a sponsor">
        <ApiList request={sponsors} empty="Sponsor logos will appear here." limit={12}>
          {(item) => (
            <div key={item.id} className="home-card home-sponsor">
              {item.logoUrl ? <img src={item.logoUrl} alt={item.name} /> : <h3>{item.name}</h3>}
            </div>
          )}
        </ApiList>
      </Section>

      {/* FR-01.8 */}
      <section className="home-cta">
        <Reveal>
          <h2>Build the next car with us</h2>
          <p>See open positions, or track an application you have already sent.</p>
          <div className="home-actions">
            <Link className="home-btn home-btn-red" to="/recruitment/apply">Apply now</Link>
            <Link className="home-btn home-btn-light" to="/recruitment/track">Track application</Link>
          </div>
        </Reveal>
      </section>

      <RaceProgress />
    </div>
  );
}

/* ---------------- Styles (scoped to .home) ---------------- */

const css = `
.home { width: 100vw; margin: -1.5rem 0 -1.5rem calc(50% - 50vw); background: #fff; color: ${INK}; overflow: hidden; }
.home h2, .home h3, .home-btn { font-style: italic; text-transform: uppercase; }
.home h2 { margin: 0; font-size: clamp(1.5rem, 4vw, 2.25rem); font-weight: 900; }
.home h3 { margin: 0 0 .5rem; font-size: 1.05rem; }

.home-hero { display: grid; justify-items: center; align-content: center; gap: 3rem; min-height: 78vh; padding: 3rem 1.25rem;
  background: radial-gradient(#e6e6e6 1.2px, transparent 1.6px) 0 0 / 18px 18px; }
.home-logo { width: min(900px, 100%); }
.home-logo canvas { display: block; width: 100%; }

.home-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: .75rem; }
.home-btn { padding: .8rem 1.4rem; border: 2px solid ${INK}; background: #fff; font-weight: 800; letter-spacing: .08em; font-size: .85rem; }
.home-btn:hover { background: ${INK}; color: #fff; }
.home-btn-red, .home-btn-red:hover { background: ${RED}; border-color: ${RED}; color: #fff; }
.home-btn-light { border-color: #fff; background: transparent; }
.home-btn-light:hover { background: #fff; color: ${INK}; }

.home-section { max-width: 1100px; margin: 0 auto; padding: 3.5rem 1.25rem; }
.home-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: .5rem;
  margin-bottom: 1.5rem; padding-bottom: .75rem; border-bottom: 3px solid ${INK}; }
.home-head a { color: ${RED}; font-weight: 700; }
.home-lead { font-size: 1.15rem; max-width: 60ch; }
.home-muted { color: #666; }
.home-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; }
.home-card { display: block; margin: 0; padding: 1.25rem; background: #f6f6f6; border-left: 4px solid ${RED}; }
.home-sponsor { display: grid; place-items: center; }
.home-sponsor img { max-width: 100%; max-height: 64px; }

.home-clock { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: .5rem; max-width: 560px; }
.home-clock div { display: grid; justify-items: center; padding: 1rem .25rem; background: ${INK}; color: #fff; }
.home-clock b { font-size: clamp(1.6rem, 6vw, 2.75rem); font-variant-numeric: tabular-nums; }
.home-clock span { font-size: .7rem; letter-spacing: .15em; text-transform: uppercase; }

.home-cta { padding: 4rem 1.25rem; background: ${INK}; color: #fff; text-align: center; }
.home-cta .home-actions { margin-top: 1.5rem; }

@property --dot { syntax: '<length>'; inherits: false; initial-value: 0px; }
.dm-hidden { opacity: 0; }
.dm-revealing {
  -webkit-mask: radial-gradient(circle, #000 var(--dot), transparent calc(var(--dot) + .5px)) 0 0 / 14px 14px;
  mask: radial-gradient(circle, #000 var(--dot), transparent calc(var(--dot) + .5px)) 0 0 / 14px 14px;
  animation: dm-grow .9s ease-in forwards;
}
@keyframes dm-grow { from { --dot: 0px; } to { --dot: 11px; } }
@media (prefers-reduced-motion: reduce) {
  .dm-hidden { opacity: 1; }
  .dm-revealing { -webkit-mask: none; mask: none; animation-duration: .01s; }
}

/* Hero */
.home-hero { position: relative; overflow: hidden; gap: 2rem; min-height: 86vh; }
.home-hero > :not(.streaks) { position: relative; }
.logo-slot { width: min(900px, 100%); aspect-ratio: 2.35; }
.logo-slot .home-logo { width: 100%; }
.streaks i { position: absolute; left: 0; width: 180px; height: 2px; background: linear-gradient(90deg, transparent, ${RED}); opacity: 0; animation: streak 2.4s linear infinite; }
@keyframes streak { from { transform: translateX(100vw); opacity: .7; } 60%, to { transform: translateX(-200px); opacity: .2; } }

.lights { display: flex; gap: .5rem; padding: .5rem .75rem; background: ${INK}; border-radius: 8px; }
.lights div { display: grid; gap: .35rem; }
.lights i { width: 16px; height: 16px; border-radius: 50%; background: #4b4b4b; }
.lights .on i { background: ${RED}; box-shadow: 0 0 12px 3px rgb(218 31 46 / .8); }

.ticker { overflow: hidden; background: ${INK}; color: #fff; border-block: 6px solid ${RED}; }
.ticker div { display: flex; width: max-content; animation: ticker 24s linear infinite; }
.ticker span { padding: .7rem 0; font-style: italic; font-weight: 900; text-transform: uppercase; white-space: nowrap; }
.ticker span::after { content: ''; display: inline-block; width: 26px; height: 12px; margin: 0 1.5rem;
  background: conic-gradient(#fff 25%, transparent 0 50%, #fff 0 75%, transparent 0) 0 0 / 12px 12px; }
@keyframes ticker { to { transform: translateX(-50%); } }

.progress { position: fixed; left: 0; right: 0; bottom: 0; z-index: 10; height: 4px; background: #ddd; pointer-events: none; }
.progress::before { content: ''; position: absolute; inset: 0; background: ${RED}; transform-origin: left; transform: scaleX(var(--p, 0)); }
.progress svg { position: absolute; bottom: 2px; left: calc(var(--p, 0) * (100% - 54px)); width: 54px; fill: ${INK}; }

/* Subsystem drawings */
.systems { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; }
.system { position: relative; padding: 1rem; border: 2px solid ${INK}; color: ${INK}; transition: transform .2s, box-shadow .2s;
  background: linear-gradient(#eceef1 1px, transparent 1px) 0 0 / 100% 16px, linear-gradient(90deg, #eceef1 1px, transparent 1px) 0 0 / 16px 100%, #fff; }
.system:hover, .system:focus-visible { color: ${INK}; transform: translateY(-6px); box-shadow: 6px 6px 0 ${RED}; }
.system b { font: 700 .7rem ui-monospace, Consolas, monospace; color: ${RED}; }
.system svg { display: block; width: 100%; fill: none; stroke: ${INK}; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.home .system h3 { font-size: .92rem; }
.system p { margin: 0; font-size: .85rem; color: #555; }
.system .hot { fill: ${RED}; stroke: none; }
.spring { transform-origin: 60px 72px; animation: bounce 1.1s ease-in-out infinite alternate; }
.spring path { stroke: ${RED}; }
.rotor { transform-origin: 60px 50px; animation: spin 2.5s linear infinite; }
.system:hover .rotor { animation-duration: .5s; }
.cell { fill: ${RED}; stroke: none; animation: charge 2s steps(1) infinite; }
.system .signal { stroke: ${RED}; stroke-dasharray: 40 12; animation: dash 1s linear infinite; }
.system .flow { stroke: ${RED}; stroke-width: 2; stroke-dasharray: 10 8; animation: dash .7s linear infinite; }
@keyframes bounce { to { transform: scaleY(.72); } }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes charge { 0% { opacity: .12; } 30% { opacity: 1; } }
@keyframes dash { to { stroke-dashoffset: -52; } }
.system .flow { animation-name: flow; }
@keyframes flow { to { stroke-dashoffset: -18; } }

/* Throttle simulator */
.dark { background: radial-gradient(#474747 1px, transparent 1.5px) 0 0 / 14px 14px ${INK}; color: #fff; }
.dark .home-head { border-color: ${RED}; }
.sim { display: grid; justify-items: center; gap: 1rem; }
.leds { display: flex; gap: clamp(3px, 1vw, 8px); }
.leds i { width: clamp(12px, 3.6vw, 22px); aspect-ratio: 1; border-radius: 50%; background: #111; border: 1px solid #555; }
.leds .g { background: #31d158; box-shadow: 0 0 10px #31d158; }
.leds .r { background: ${RED}; box-shadow: 0 0 10px ${RED}; }
.leds .b { background: #3d8bff; box-shadow: 0 0 10px #3d8bff; }
.sim svg { width: min(420px, 100%); fill: #fff; }
.sim .dial, .sim .dial-fill { fill: none; stroke: #111; stroke-width: 18; }
.sim .dial-fill { stroke: ${RED}; }
.sim line { stroke: #888; stroke-width: 2; }
.sim .needle { stroke: #fff; stroke-width: 5; stroke-linecap: round; }
.sim text { font: italic 900 34px system-ui, sans-serif; }
.pedal { padding: 1rem 2rem; border: 0; background: ${RED}; color: #fff; font: italic 900 1rem system-ui, sans-serif; text-transform: uppercase; letter-spacing: .08em; cursor: pointer; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.pedal:active { transform: translateY(3px); }
.sim-controls { display: flex; flex-wrap: wrap; justify-content: center; gap: .75rem; }
.sim-controls span { display: flex; }
.sim-controls button { padding: .55rem 1rem; border: 1px solid #666; background: transparent; color: #fff; font: italic 700 .8rem system-ui, sans-serif; text-transform: uppercase; cursor: pointer; }
.sim-controls button[aria-pressed='true'] { background: #fff; border-color: #fff; color: ${INK}; }
.note { margin: 0; color: #bbb; font: .75rem ui-monospace, Consolas, monospace; }

/* Lap */
.lap svg { display: block; width: min(760px, 100%); margin: 0 auto 1.5rem; }
.lap path { fill: none; stroke-linejoin: round; }
.lap .kerb { stroke: ${RED}; stroke-width: 28; stroke-dasharray: 12 12; }
.lap .road { stroke: ${INK}; stroke-width: 21; }
.lap .line { stroke: #fff; stroke-width: 1.5; stroke-dasharray: 8 10; }
.lap .tyres { fill: #000; stroke: #fff; stroke-width: 1; }
.lap .body { fill: ${RED}; stroke: #fff; stroke-width: 1.2; }
.lap ol { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: .5rem; margin: 0; padding: 0; list-style: none; }
.lap li { display: grid; }
.lap button { display: grid; align-content: start; gap: .25rem; padding: .8rem; border: 0; border-top: 4px solid #ddd; background: #f6f6f6; color: ${INK}; text-align: left; font: inherit; cursor: pointer; }
.lap button b { font-family: ui-monospace, Consolas, monospace; color: ${RED}; }
.lap button strong { text-transform: uppercase; font-style: italic; }
.lap button span { font-size: .85rem; color: #555; }
.lap button[aria-pressed='true'] { border-top-color: ${RED}; background: #fff; box-shadow: 0 6px 20px rgb(0 0 0 / .12); }

@media (prefers-reduced-motion: reduce) {
  .streaks, .lights { display: none; }
  .ticker div, .spring, .rotor, .cell, .system .signal, .system .flow { animation: none; }
}

/* Race strip: logo is slightly smaller so the car fits on the first screen */
.home .home-hero { grid-template-columns: minmax(0, 1fr); align-content: start; gap: 1.5rem; min-height: 0; padding: 1.5rem 1.25rem 0; }
.home-hero .logo-slot { width: min(640px, 100%); }
.strip { --car: min(420px, 72vw); justify-self: center; width: 100vw; height: calc(var(--car) * .34 + 40px); overflow: hidden; display: grid; align-content: end; }
.road-run { position: relative; height: 34px;
  background: linear-gradient(90deg, #fff 50%, transparent 0) 0 50% / 120px 4px repeat-x, ${INK};
  border-top: 7px solid transparent; border-image: repeating-linear-gradient(90deg, ${RED} 0 30px, #fff 30px 60px) 7; }
.runner { position: relative; width: var(--car); margin-bottom: -10px; z-index: 1; transform: translateX(calc(-1 * var(--car) - 220px)); }
.car { display: block; width: 100%; overflow: visible; }
.go .runner { animation: race 4.2s infinite; }
.go .road-run { animation: road .18s linear infinite; }
.go .wheel { animation: spin .3s linear infinite; }
.go .chassis { animation: rumble .09s steps(2) infinite; }

/* launch in, hold in the middle at speed, then blast away */
@keyframes race {
  0% { transform: translateX(calc(-1 * var(--car) - 220px)) skewX(0); animation-timing-function: cubic-bezier(.1, .8, .3, 1); }
  22% { transform: translateX(calc(50vw - var(--car) * .62)) skewX(-4deg); animation-timing-function: ease-in-out; }
  68% { transform: translateX(calc(50vw - var(--car) * .4)) skewX(0); animation-timing-function: cubic-bezier(.7, 0, .9, .4); }
  84%, 100% { transform: translateX(calc(100vw + 220px)) skewX(-12deg); }
}
@keyframes road { to { background-position: -120px 50%; } }
@keyframes rumble { to { transform: translateY(1.5px); } }

.trails { position: absolute; right: 92%; top: 20%; bottom: 12%; width: 220px; display: grid; align-content: space-between; justify-items: end; }
.trails i { height: 3px; width: 100%; background: linear-gradient(90deg, transparent, ${RED}); animation: trail .25s linear infinite alternate; }
.trails i:nth-child(even) { width: 65%; background: linear-gradient(90deg, transparent, ${INK}); animation-delay: .12s; }
@keyframes trail { to { transform: scaleX(.5); transform-origin: right; } }
.sparks { position: absolute; left: 24%; bottom: 8%; }
.sparks i { position: absolute; width: 14px; height: 3px; border-radius: 2px; background: #ffb020; opacity: 0; }
.go .sparks i { animation: spark .45s linear infinite; }
.sparks i:nth-child(2) { animation-delay: .09s !important; top: -6px; }
.sparks i:nth-child(3) { animation-delay: .18s !important; top: 3px; }
.sparks i:nth-child(4) { animation-delay: .27s !important; top: -10px; }
.sparks i:nth-child(5) { animation-delay: .36s !important; }
@keyframes spark { from { transform: translate(0, 0); opacity: 1; } to { transform: translate(-130px, -14px) rotate(8deg); opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  .runner { transform: translateX(calc(50vw - var(--car) / 2)); }
  .go .runner, .go .road-run, .go .wheel, .go .chassis, .go .sparks i, .trails i { animation: none; }
  .trails, .sparks { display: none; }
}
`; 