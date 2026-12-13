import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '@/components/common/PageHeader';
import { useFetch } from '@/hooks/useFetch';
import { vehiclesApi } from '@/features/engineering/vehiclesApi';

/* =================================================================
   3D model (units are roughly mm, illustrative only)
   x = rear to front, y = up, z = left / right
   ================================================================= */

const P = (x, y, z) => [x, y, z];
const both = (fn) => [fn(1), fn(-1)]; // mirror left and right

// Frame stations: [x, lowerY, lowerHalfWidth, upperY, upperHalfWidth]
const ST = [
  [0, 40, 230, 390, 210],     // rear bulkhead
  [450, 0, 300, 410, 270],    // drivetrain bay
  [900, 0, 340, 330, 370],    // main hoop
  [1350, 0, 340, 310, 370],   // cockpit
  [1800, 0, 290, 340, 300],   // front hoop
  [2150, 0, 240, 350, 225],   // footwell
  [2500, 30, 180, 340, 180],  // front bulkhead
];
const lo = (i, s) => P(ST[i][0], ST[i][1], s * ST[i][2]);
const up = (i, s) => P(ST[i][0], ST[i][3], s * ST[i][4]);

const hoop = (x, half) => [
  ...half.map(([y, w]) => P(x, y, w)),
  ...[...half].reverse().map(([y, w]) => P(x, y, -w)),
];
const mainHoop = hoop(900, [[0, 340], [330, 370], [720, 300], [1060, 210], [1150, 110]]);
const frontHoop = hoop(1800, [[0, 290], [340, 300], [560, 240], [630, 150]]);

const tube = (points, size = 'm') => ({ points, size });

const FRAME = [
  tube(mainHoop, 'l'),
  tube(frontHoop, 'l'),
  // longitudinal rails
  ...ST.slice(1).flatMap((_, i) => both((s) => tube([lo(i, s), lo(i + 1, s)]))),
  ...ST.slice(1).flatMap((_, i) => both((s) => tube([up(i, s), up(i + 1, s)]))),
  // verticals and cross members
  ...[0, 1, 3, 5, 6].flatMap((i) => both((s) => tube([lo(i, s), up(i, s)]))),
  ...ST.map((_, i) => tube([lo(i, 1), lo(i, -1)])),
  ...[0, 1, 5, 6].map((i) => tube([up(i, 1), up(i, -1)])),
  // side triangulation
  ...[[0, 1], [2, 1], [2, 3], [4, 3], [4, 5], [6, 5]].flatMap(([a, b]) =>
    both((s) => tube([lo(a, s), up(b, s)], 's'))),
  // main hoop bracing and harness bar
  ...both((s) => tube([P(900, 1060, s * 210), up(0, s)])),
  ...both((s) => tube([P(900, 720, s * 300), up(1, s)], 's')),
  tube([P(900, 720, 300), P(900, 720, -300)]),
  // floor bracing
  ...[0, 1, 2, 3, 4, 5].map((i) => tube([lo(i, i % 2 ? 1 : -1), lo(i + 1, i % 2 ? -1 : 1)], 's')),
];

const ring = (cx, cy, z, r, n = 28) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return P(cx + r * Math.cos(a), cy + r * Math.sin(a), z);
  });

const AXLES = [200, 2250];

const WHEELS = AXLES.flatMap((x) =>
  both((s) => [
    ...[540, 700].flatMap((z) => [
      { points: ring(x, 110, s * z, 255), size: 'tyre' },
      { points: ring(x, 110, s * z, 150), size: 'rim' },
    ]),
    ...[0, 1, 2, 3].map((k) => {
      const a = (k * Math.PI) / 2 + Math.PI / 4;
      return {
        points: [P(x + 255 * Math.cos(a), 110 + 255 * Math.sin(a), s * 540),
          P(x + 255 * Math.cos(a), 110 + 255 * Math.sin(a), s * 700)],
        size: 'rim',
      };
    }),
  ]).flat());

// Double wishbones and pushrods
const SUSPENSION = AXLES.flatMap((x) => {
  const [back, fore] = x < 1000 ? [0, 1] : [4, 6];
  return both((s) => [
    tube([lo(back, s), P(x, 30, s * 540), lo(fore, s)], 'acc'),
    tube([up(back, s), P(x, 230, s * 520), up(fore, s)], 'acc'),
    tube([P(x, 50, s * 500), P(x, 420, s * 220)], 'acc'),
  ]).flat();
});

const box = ([x1, x2], [y1, y2], [z1, z2]) => {
  const face = (x) => [P(x, y1, z1), P(x, y2, z1), P(x, y2, z2), P(x, y1, z2), P(x, y1, z1)];
  return [
    tube(face(x1), 'acc'),
    tube(face(x2), 'acc'),
    ...[[y1, z1], [y2, z1], [y2, z2], [y1, z2]].map(([y, z]) => tube([P(x1, y, z), P(x2, y, z)], 'acc')),
  ];
};

const wing = (x, y, half, chord) => [
  ...both((s) => tube([P(x, y, s * half), P(x + chord * 0.5, y + 55, s * half),
    P(x + chord, y - 10, s * half), P(x, y, s * half)], 'acc')),
  ...[[0, 0], [0.5, 55], [1, -10]].map(([c, dy]) =>
    tube([P(x + chord * c, y + dy, half), P(x + chord * c, y + dy, -half)], 'acc')),
];

/* =================================================================
   Subsystems (FR-03.3): parts to highlight, callouts and spec keys
   ================================================================= */

const SYSTEMS = [
  {
    id: 'chassis',
    name: 'Chassis and suspension',
    parts: SUSPENSION,
    notes: [['MAIN HOOP', P(900, 1150, 0), -420, -90], ['FRONT HOOP', P(1800, 630, 0), 230, -250],
      ['FRONT BULKHEAD', P(2500, 340, 180), 80, -190], ['SIDE IMPACT', P(1350, 310, 370), -60, 230]],
    specs: [['Frame type', 'frameType'], ['Tube material', 'tubeMaterial'], ['Frame mass', 'frameMass'],
      ['Front suspension', 'frontSuspension'], ['Rear suspension', 'rearSuspension']],
  },
  {
    id: 'powertrain',
    name: 'Powertrain and drivetrain',
    parts: [...box([130, 420], [60, 300], [-140, 140]),
      tube([P(200, 130, 540), P(200, 130, -540)], 'acc'),
      { points: ring(260, 180, 150, 95), size: 'acc' }],
    notes: [['MOTOR', P(275, 300, 0), -250, -330], ['DRIVE SHAFT', P(200, 130, 420), 60, 380]],
    specs: [['Motor', 'motor'], ['Peak power', 'peakPower'], ['Peak torque', 'peakTorque'],
      ['Final drive', 'finalDrive'], ['Drivetrain', 'drivetrain']],
  },
  {
    id: 'battery',
    name: 'Battery and BMS',
    parts: [...box([470, 870], [30, 330], [-250, 250]),
      ...[570, 670, 770].map((x) => tube([P(x, 330, -250), P(x, 330, 250)], 'acc'))],
    notes: [['ACCUMULATOR', P(670, 330, 0), -320, -560]],
    specs: [['Cell type', 'cellType'], ['Configuration', 'cellConfiguration'], ['Nominal voltage', 'voltage'],
      ['Capacity', 'batteryCapacity'], ['BMS', 'bms']],
  },
  {
    id: 'electronics',
    name: 'Electronics and control',
    parts: [...box([1850, 2000], [220, 330], [-110, 110]),
      ...box([920, 1040], [360, 480], [-90, 90]),
      tube([P(2450, 120, 0), P(1925, 220, 0), P(1800, 30, 0), P(1040, 30, 0), P(980, 360, 0),
        P(870, 200, 0), P(420, 200, 0)], 'wire')],
    notes: [['VCU', P(1925, 330, 0), 160, -420], ['SAFETY CIRCUIT', P(980, 480, 0), -640, -420],
      ['WIRING HARNESS', P(1420, 30, 0), -40, 560]],
    specs: [['Vehicle control unit', 'vcu'], ['Data logger', 'dataLogger'], ['CAN bus', 'canBus'],
      ['Telemetry', 'telemetry']],
  },
  {
    id: 'aero',
    name: 'Aerodynamics',
    parts: [...wing(2560, -40, 650, 340), ...wing(-260, 900, 470, 380),
      ...both((s) => tube([P(-80, 900, s * 200), up(0, s)], 'acc'))],
    notes: [['REAR WING', P(-70, 955, 0), -200, -200], ['FRONT WING', P(2730, 15, 400), -120, 380]],
    specs: [['Aero package', 'aeroPackage'], ['Downforce', 'downforce'], ['Drag coefficient', 'dragCoefficient']],
  },
];

const VIEWS = { ISO: [-32, 20], SIDE: [0, 0], TOP: [0, 90], FRONT: [-90, 0] };

function project([x, y, z], yaw, pitch) {
  const a = (yaw * Math.PI) / 180;
  const b = (pitch * Math.PI) / 180;
  const cx = x - 1250;
  const cy = y - 420;
  const rx = cx * Math.cos(a) + z * Math.sin(a);
  const rz = -cx * Math.sin(a) + z * Math.cos(a);
  return [rx, -(cy * Math.cos(b) - rz * Math.sin(b)), cy * Math.sin(b) + rz * Math.cos(b)];
}

/* =================================================================
   CAD viewer
   ================================================================= */

function ChassisViewer({ system, wheelbase }) {
  const [[yaw, pitch], setAngle] = useState(VIEWS.ISO);
  const [building, setBuilding] = useState(true);
  const [showWheels, setShowWheels] = useState(true);
  const frame = useRef(0);
  const drag = useRef(null);

  useEffect(() => {
    const id = setTimeout(() => setBuilding(false), 2600);
    return () => {
      clearTimeout(id);
      cancelAnimationFrame(frame.current);
    };
  }, []);

  const goTo = ([ty, tp]) => {
    cancelAnimationFrame(frame.current);
    setBuilding(false);
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / 600));
      const e = 1 - (1 - t) ** 3;
      setAngle([yaw + (ty - yaw) * e, pitch + (tp - pitch) * e]);
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const onDown = (e) => {
    cancelAnimationFrame(frame.current);
    setBuilding(false);
    drag.current = [e.clientX, e.clientY, yaw, pitch];
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    if (!drag.current) return;
    const [x, y, startYaw, startPitch] = drag.current;
    setAngle([startYaw + (e.clientX - x) * 0.35,
      Math.max(-10, Math.min(90, startPitch + (e.clientY - y) * 0.35))]);
  };
  const onUp = () => { drag.current = null; };

  const to2d = (p) => project(p, yaw, pitch);
  const shapes = [...FRAME, ...(showWheels ? WHEELS : []), ...system.parts]
    .map((part, id) => {
      const pts = part.points.map(to2d);
      return {
        id,
        size: part.size,
        d: pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(''),
        depth: pts.reduce((sum, p) => sum + p[2], 0) / pts.length,
      };
    })
    .sort((a, b) => a.depth - b.depth);

  const nodes = ST.flatMap((_, i) => [lo(i, 1), lo(i, -1), up(i, 1), up(i, -1)]).map(to2d);
  const [a, b] = AXLES.map((x) => to2d(P(x, -150, 700)));

  return (
    <div className="vd-sheet">
      <div className="vd-toolbar">
        {Object.entries(VIEWS).map(([name, angle]) => (
          <button key={name} type="button" onClick={() => goTo(angle)}>{name}</button>
        ))}
        <button type="button" aria-pressed={showWheels} onClick={() => setShowWheels((v) => !v)}>
          WHEELS
        </button>
      </div>

      <svg
        className={building ? 'vd-building' : ''}
        viewBox={system.id === 'aero' ? '-2150 -1350 4300 2850' : '-1850 -1100 3700 2350'}
        role="img"
        aria-label={`Schematic of the tubular space frame, showing ${system.name}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {shapes.map((s) => (
          <g key={s.id} className={`vd-${s.size}`} style={{ '--d': `${(s.id % 60) * 25}ms` }}>
            <path d={s.d} pathLength="1" />
            {(s.size === 'm' || s.size === 'l') && <path d={s.d} pathLength="1" className="vd-shine" />}
          </g>
        ))}

        {nodes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="11" className="vd-node" />)}

        <g className="vd-notes">
          {system.notes.map(([label, at, dx, dy]) => {
            const [x, y] = to2d(at);
            const end = x + dx;
            return (
              <g key={label}>
                <circle cx={x} cy={y} r="16" />
                <path d={`M${x} ${y}L${end} ${y + dy}h${dx < 0 ? -90 : 90}`} />
                <text x={end + (dx < 0 ? -110 : 110)} y={y + dy + 15} textAnchor={dx < 0 ? 'end' : 'start'}>
                  {label}
                </text>
              </g>
            );
          })}
        </g>

        {Math.abs(b[0] - a[0]) > 600 && (
          <g className="vd-dim">
            <path d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} />
            {[a, b].map(([x, y], i) => <path key={i} d={`M${x} ${y - 70}v110M${x - 28} ${y + 28}l56 -56`} />)}
            <text x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2 + 80} textAnchor="middle">
              WHEELBASE {wheelbase || 'TBD'}
            </text>
          </g>
        )}
      </svg>

      <dl className="vd-titleblock">
        <div><dt>Drawing</dt><dd>RR-CH-001</dd></div>
        <div><dt>Scale</dt><dd>Not to scale</dd></div>
        <div><dt>View</dt><dd>{Math.round(yaw)}° / {Math.round(pitch)}°</dd></div>
        <div><dt>Layer</dt><dd>{system.id}</dd></div>
      </dl>
    </div>
  );
}

/* =================================================================
   Page
   ================================================================= */

export default function VehicleDetailPage() {
  const { vehicleId } = useParams();
  const { data: vehicle, loading, error } = useFetch(() => vehiclesApi.get(vehicleId), [vehicleId]);
  const [systemId, setSystemId] = useState('chassis');
  const system = SYSTEMS.find((s) => s.id === systemId);
  const specs = vehicle?.specifications ?? {};
  const updates = vehicle?.updates ?? [];
  const media = vehicle?.media ?? [];

  return (
    <section className="vd">
      <style>{css}</style>
      <PageHeader
        title={vehicle?.name ?? 'Vehicle Details'}
        description={vehicle?.season ?? 'Formula Student electric race car'}
      />
      <div className="vd-kerb" />

      <p className="vd-status">
        <Link to="/engineering">Back to Our Car</Link>
        {loading && <span>Loading vehicle data...</span>}
        {error && <span>Live data unavailable, showing the schematic only.</span>}
      </p>

      <div className="vd-tabs" role="group" aria-label="Subsystem">
        {SYSTEMS.map((s, i) => (
          <button key={s.id} type="button" aria-pressed={s.id === systemId} onClick={() => setSystemId(s.id)}>
            <b>{String(i + 1).padStart(2, '0')}</b>{s.name}
          </button>
        ))}
      </div>

      <div className="vd-layout">
        <ChassisViewer system={system} wheelbase={specs.wheelbase} />

        <aside>
          <h2>{system.name}</h2>
          <table>
            <tbody>
              {system.specs.map(([label, key]) => (
                <tr key={key}>
                  <td>{label}</td>
                  <td>{specs[key] ?? 'TBD'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="vd-hint">Drag the drawing to rotate it. The model is a schematic, not the CAD file.</p>
        </aside>
      </div>

      <div className="vd-logs">
        <div>
          <h2>Development log</h2>
          {updates.length === 0 && <p className="vd-hint">No technical updates yet.</p>}
          <ol>
            {updates.map((u) => (
              <li key={u.id}><time>{u.date}</time> {u.title}</li>
            ))}
          </ol>
        </div>
        <div>
          <h2>Drawings and files</h2>
          {media.length === 0 && <p className="vd-hint">No files uploaded yet.</p>}
          <ul>
            {media.map((m) => (
              <li key={m.id}><a href={m.url} target="_blank" rel="noreferrer">{m.name}</a></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Styles (scoped to .vd) ---------------- */

const css = `
.vd { --vd-ink: var(--ink, #2b2b2b); --vd-red: var(--red, #da1f2e); --vd-mono: ui-monospace, 'Cascadia Mono', Consolas, monospace; }
.vd-kerb { height: 10px; margin: -2rem 0 1.5rem; background: repeating-linear-gradient(115deg, var(--vd-red) 0 26px, #fff 26px 52px); border-bottom: 1px solid var(--vd-ink); }
.vd-status { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .5rem; font: .8rem var(--vd-mono); }

.vd-tabs { display: flex; gap: .5rem; overflow-x: auto; margin-bottom: 1rem; padding-bottom: .25rem; }
.vd-tabs button { flex: 1 0 auto; padding: .6rem .9rem; border: 2px solid var(--vd-ink); background: #fff; color: var(--vd-ink); font: italic 800 .75rem var(--font, sans-serif); text-transform: uppercase; text-align: left; cursor: pointer; }
.vd-tabs b { display: block; color: var(--vd-red); font-family: var(--vd-mono); font-style: normal; }
.vd-tabs button[aria-pressed='true'] { background: var(--vd-ink); color: #fff; }

.vd-layout { display: grid; grid-template-columns: minmax(0, 3fr) minmax(240px, 1fr); gap: 1.5rem; align-items: start; }
.vd-sheet { position: relative; border: 2px solid var(--vd-ink); outline: 1px solid var(--vd-ink); outline-offset: 4px; margin: 4px;
  background: linear-gradient(#dfe3e8 1px, transparent 1px) 0 0 / 100% 100px, linear-gradient(90deg, #dfe3e8 1px, transparent 1px) 0 0 / 100px 100%,
    linear-gradient(#f0f2f4 1px, transparent 1px) 0 0 / 100% 20px, linear-gradient(90deg, #f0f2f4 1px, transparent 1px) 0 0 / 20px 100%, #fff; }
.vd-toolbar { display: flex; flex-wrap: wrap; gap: 4px; padding: .5rem; }
.vd-toolbar button { padding: .35rem .7rem; border: 1px solid var(--vd-ink); background: #fff; color: var(--vd-ink); font: 700 .7rem var(--vd-mono); cursor: pointer; }
.vd-toolbar button:hover, .vd-toolbar button[aria-pressed='true'] { background: var(--vd-ink); color: #fff; }
.vd-sheet svg { display: block; width: 100%; height: auto; cursor: grab; touch-action: pan-y; user-select: none; }
.vd-sheet svg:active { cursor: grabbing; }

.vd-sheet path { fill: none; stroke-linecap: round; stroke-linejoin: round; }
.vd-l path { stroke: var(--vd-ink); stroke-width: 34; }
.vd-m path { stroke: var(--vd-ink); stroke-width: 26; }
.vd-s path { stroke: #4a4a4a; stroke-width: 19; }
.vd-sheet .vd-shine { stroke: #9aa1a9; stroke-width: 6; }
.vd-tyre path { stroke: #8d939b; stroke-width: 12; }
.vd-rim path { stroke: #b4bac2; stroke-width: 6; }
.vd-acc path { stroke: var(--vd-red); stroke-width: 15; }
.vd-wire path { stroke: var(--vd-red); stroke-width: 14; stroke-dasharray: .02 .012; }
.vd-node { fill: #fff; stroke: var(--vd-ink); stroke-width: 6; }

.vd-notes path, .vd-dim path { stroke: var(--vd-red); stroke-width: 5; }
.vd-notes circle { fill: var(--vd-red); }
.vd-sheet text { fill: var(--vd-ink); stroke: #fff; stroke-width: 14; paint-order: stroke; font: 700 46px var(--vd-mono); }

@keyframes vd-draw { from { stroke-dashoffset: 1; opacity: 0; } 1% { opacity: 1; } to { stroke-dashoffset: 0; } }
@keyframes vd-fade { from { opacity: 0; } }
.vd-building g:not(.vd-wire) > path:only-child, .vd-building .vd-l path, .vd-building .vd-m path { stroke-dasharray: 1 1; animation: vd-draw .8s ease-out var(--d) both; }
.vd-building .vd-node, .vd-building .vd-notes, .vd-building .vd-dim { animation: vd-fade .6s ease 1.8s both; }

.vd-titleblock { display: grid; grid-template-columns: repeat(4, 1fr); margin: 0; border-top: 2px solid var(--vd-ink); background: #fff; font-family: var(--vd-mono); }
.vd-titleblock div { padding: .4rem .6rem; border-right: 1px solid var(--vd-ink); }
.vd-titleblock div:last-child { border: 0; }
.vd-titleblock dt { font-size: .6rem; color: #666; text-transform: uppercase; }
.vd-titleblock dd { margin: 0; font-size: .75rem; font-weight: 700; text-transform: uppercase; }

.vd aside h2, .vd-logs h2 { font-size: 1.1rem; padding-bottom: .4rem; border-bottom: 3px solid var(--vd-ink); }
.vd aside table { width: 100%; border-collapse: collapse; font-size: .85rem; }
.vd aside td { padding: .55rem 0; border-bottom: 1px dashed #bbb; }
.vd aside td:last-child { text-align: right; font: 700 .85rem var(--vd-mono); }
.vd-hint { margin-top: .75rem; color: #666; font-size: .8rem; }
.vd-logs { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.5rem; margin-top: 2.5rem; }
.vd-logs time { color: var(--vd-red); font-family: var(--vd-mono); }

@media (max-width: 800px) {
  .vd-layout { grid-template-columns: minmax(0, 1fr); }
  .vd-notes, .vd-dim { display: none; }
  .vd-titleblock { grid-template-columns: repeat(2, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  .vd-building * { animation: none !important; }
}
`;