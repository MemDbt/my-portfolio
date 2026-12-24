// The rig view: the sword-fighter as a 3D skeleton drawn in isometric
// projection. X is forward, Y is up and Z is toward the character's right.
// Hips, feet and hands are placed by keyframes, and the knees and elbows are
// solved from them (IK), so planted feet stay planted on the floor.
//
// In a key: hx/hy hips, fx/fy right foot, bx/by left foot (heights above the
// floor), lean of the torso, ax/ay hands measured from the shoulder, and the
// sword's angle (0 up, 90 forward). The motion comes to rest at a `hold` key.
export const ISO_KEYS = [
  { f: 0,  hold: 1, hx: 200, hy: 87, fx: 232, fy: 0,  bx: 168, by: 0,  lean: 4,   ax: 40, ay: -34, sword: 38 },
  { f: 12, hold: 1, hx: 180, hy: 81, fx: 226, fy: 0,  bx: 148, by: 0,  lean: -12, ax: 44, ay: 58,  sword: -58 },
  { f: 17,          hx: 228, hy: 82, fx: 296, fy: 22, bx: 176, by: 4,  lean: 8,   ax: 52, ay: 46,  sword: -14 },
  { f: 21,          hx: 316, hy: 68, fx: 368, fy: 0,  bx: 256, by: 0,  lean: 24,  ax: 66, ay: -14, sword: 92 },
  { f: 27, hold: 1, hx: 322, hy: 63, fx: 368, fy: 0,  bx: 258, by: 0,  lean: 32,  ax: 54, ay: -46, sword: 112 },
  { f: 34,          hx: 326, hy: 76, fx: 360, fy: 10, bx: 282, by: 8,  lean: 16,  ax: 46, ay: -44, sword: 74 },
  { f: 41, hold: 1, hx: 320, hy: 87, fx: 352, fy: 0,  bx: 288, by: 0,  lean: 4,   ax: 40, ay: -34, sword: 38 },
  { f: 48,          hx: 306, hy: 81, fx: 352, fy: 0,  bx: 240, by: 20, lean: 0,   ax: 38, ay: -34, sword: 30 },
  { f: 55,          hx: 218, hy: 81, fx: 286, fy: 20, bx: 168, by: 0,  lean: 2,   ax: 38, ay: -34, sword: 34 },
  { f: 62, hold: 1, hx: 200, hy: 83, fx: 232, fy: 0,  bx: 168, by: 0,  lean: 6,   ax: 40, ay: -36, sword: 40 },
  { f: 71, hold: 1, hx: 200, hy: 87, fx: 232, fy: 0,  bx: 168, by: 0,  lean: 4,   ax: 40, ay: -34, sword: 38 },
];
const CHANNELS = Object.keys(ISO_KEYS[0]).filter((k) => k !== 'f' && k !== 'hold');

// Smooth curves through the keys, as in an animation editor.
export function isoPoseAt(frame) {
  const K = ISO_KEYS;
  const next = K.findIndex((k) => k.f > frame), i = next < 1 ? K.length - 1 : next;
  const a = K[i - 1], b = K[i], span = b.f - a.f, t = Math.min((frame - a.f) / span, 1);
  const slope = (n, c) => (K[n].hold ? 0 : (K[n + 1][c] - K[n - 1][c]) / (K[n + 1].f - K[n - 1].f));
  const p = {};
  for (const c of CHANNELS) {
    p[c] = (2 * t ** 3 - 3 * t ** 2 + 1) * a[c] + (t ** 3 - 2 * t ** 2 + t) * span * slope(i - 1, c)
      + (3 * t ** 2 - 2 * t ** 3) * b[c] + (t ** 3 - t ** 2) * span * slope(i, c);
  }
  p.fy = Math.max(p.fy, 0);
  p.by = Math.max(p.by, 0);
  return p;
}

const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const sub = (a, b) => add(a, b, -1);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => a.map((v) => v / (Math.hypot(...a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rad = (d) => (d * Math.PI) / 180;

// Isometric projection. Rounded so the server and the browser print the same numbers.
const iso = ([x, y, z]) => [+((x - z) * 0.866).toFixed(1), +((x + z) * 0.5 - y).toFixed(1)];
const path = (pts, close) => `M${pts.map((p) => iso(p).join(' ')).join('L')}${close ? 'Z' : ''}`;

const THIGH = 46, SHIN = 46, ANKLE = 10, TORSO = 84, SHOULDER = 70, UPPER = 48, FORE = 44, BLADE = 118, HIP_Z = 17, SHOULDER_Z = 45;

// Two-bone IK: the middle joint bends toward `pole`.
function solve(from, target, l1, l2, pole) {
  const reach = sub(target, from), dir = unit(reach);
  const d = Math.min(Math.max(Math.hypot(...reach), 1), l1 + l2 - 0.5);
  const along = Math.min(l1, Math.max(-l1, (l1 * l1 + d * d - l2 * l2) / (2 * d)));
  const side = unit(sub(pole, dir.map((v) => v * dot(pole, dir))));
  return [add(add(from, dir, along), side, Math.sqrt(l1 * l1 - along * along)), add(from, dir, d)];
}

function skeleton(p) {
  const s = rad(p.lean), a = rad(p.sword || 0);
  const hip = [p.hx, p.hy, 0], up = [Math.sin(s), Math.cos(s), 0];
  const chest = add(hip, up, SHOULDER), neck = add(hip, up, TORSO);
  const h = rad(p.lean * 0.35), headUp = [Math.sin(h), Math.cos(h), 0];
  const blade = [Math.sin(a), Math.cos(a), 0];
  const arm = (side, target) => {
    const shoulder = add(chest, [0, 0, SHOULDER_Z * side]);
    // The elbow's pole turns with the arm: behind it when the hand is low, below
    // it when the hand is forward and in front when it is overhead. A fixed pole
    // would make the elbow flip as the hand swings past it.
    const [x, y] = unit([target[0] - shoulder[0], target[1] - shoulder[1]]);
    const [elbow, hand] = solve(shoulder, target, UPPER, FORE, [y, -x, side * 0.6]);
    return { shoulder, elbow, hand };
  };
  const leg = (side, x, y) => {
    const top = add(hip, [0, 0, HIP_Z * side]);
    const [knee, ankle] = solve(top, [x, y + ANKLE, HIP_Z * side], THIGH, SHIN, [1, 0, 0]);
    return { top, knee, ankle, toe: add(ankle, [24, -4, 0]), control: [x + 5, y, HIP_Z * side], pole: add(knee, [58, 0, 0]) };
  };
  // Without a sword the arms are held out to the sides.
  const grip = add(chest, [p.ax || 0, p.ay || 0, 0]);
  const right = arm(1, p.rest ? add(chest, [4, -20, 128]) : add(grip, [0, 0, 5]));
  const left = arm(-1, p.rest ? add(chest, [4, -20, -128]) : add(add(grip, blade, -15), [0, 0, -5]));
  return { hip, spine: add(hip, up, TORSO * 0.45), chest, neck, crown: add(neck, headUp, 46), grip, tip: add(grip, blade, BLADE), blade,
    arms: [[left, FAR], [right, NEAR]], legs: [[leg(-1, p.bx, p.by), FAR], [leg(1, p.fx, p.fy), NEAR]] };
}

// Animators color controls by side: red for right, blue for left.
const NEAR = '#ff4d3d', FAR = '#2f8cff', MID = '#ffffff', ROOT = '#f5cd30', LINE = '#141414';
const LIGHT = unit([0.45, 1, 0.75]);
const shade = (hex, n) => {
  const k = 0.55 + 0.5 * Math.max(0, dot(n, LIGHT));
  return `rgb(${[1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).join(' ')})`;
};

// A solid box running from a to b, `w` wide sideways and `d` deep. Only the
// faces that point at the viewer are drawn.
function box(a, b, w, d, color, extra = 0) {
  const axis = unit(sub(b, a));
  let side = sub([0, 0, 1], axis.map((v) => v * axis[2]));
  side = Math.hypot(...side) < 0.2 ? [1, 0, 0] : unit(side);
  const front = cross(axis, side), half = Math.hypot(...sub(b, a)) / 2 + extra;
  const mid = add(a, sub(b, a), 0.5), dirs = [[axis, half], [side, w / 2], [front, d / 2]];
  const faces = [];
  dirs.forEach(([n, r], i) => {
    const out = n[0] + n[1] + n[2] > 0 ? 1 : -1;
    const [u, ur] = dirs[(i + 1) % 3], [v, vr] = dirs[(i + 2) % 3];
    const c = add(mid, n, r * out);
    const corners = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([p, q]) => add(add(c, u, ur * p), v, vr * q));
    faces.push({ d: path(corners, true), fill: shade(color, n.map((x) => x * out)) });
  });
  return { depth: mid[0] + mid[1] + mid[2], faces };
}

// One bone in the usual 3D-software shape: wide near its start, pointed at its end.
function Bone({ from, to, color }) {
  const a = iso(from), b = iso(to), dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  const w = Math.min(8, len * 0.18), mx = a[0] + dx * 0.2, my = a[1] + dy * 0.2, nx = (-dy / len) * w, ny = (dx / len) * w;
  const pt = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  return (
    <g stroke={LINE} strokeWidth="1.5" strokeLinejoin="round" fill={color}>
      <path d={`M${pt(...a)}L${pt(mx + nx, my + ny)}L${pt(...b)}L${pt(mx - nx, my - ny)}Z`} />
      <circle cx={a[0]} cy={a[1]} r="4" />
      <circle cx={b[0]} cy={b[1]} r="3" />
    </g>
  );
}

// A circle lying flat, seen in isometric.
function Ring({ at, r, color }) {
  const [cx, cy] = iso(at), size = { cx, cy, rx: +(r * 1.225).toFixed(1), ry: +(r * 0.707).toFixed(1), fill: 'none' };
  return <><ellipse {...size} stroke={LINE} strokeWidth="5" /><ellipse {...size} stroke={color} strokeWidth="2.5" /></>;
}

// The floor grid, with a brighter line every fifth step and Blender's red and
// green axis lines crossing at `origin`.
export function Floor({ x0, x1, z0, z1, origin = 0, step = 40 }) {
  const thin = [], thick = [];
  for (let x = x0; x <= x1; x += step) ((x - origin) % (step * 5) ? thin : thick).push([[x, 0, z0], [x, 0, z1]]);
  for (let z = z0; z <= z1; z += step) (z % (step * 5) ? thin : thick).push([[x0, 0, z], [x1, 0, z]]);
  const d = (lines) => lines.map((l) => path(l)).join('');
  return (
    <g fill="none">
      <path d={d(thin)} stroke="#555555" />
      <path d={d(thick)} stroke="#6b6b6b" strokeWidth="1.3" />
      <path d={path([[x0, 0, 0], [x1, 0, 0]])} stroke="#b8404f" strokeWidth="2" />
      <path d={path([[origin, 0, z0], [origin, 0, z1]])} stroke="#6f9a2c" strokeWidth="2" />
    </g>
  );
}

// The little axis compass that Blender shows in the corner of its viewport.
export function Compass({ x, y }) {
  const axes = [['X', 26, 15, '#ff3653'], ['Y', 26, -15, '#8adb00'], ['Z', 0, -30, '#2c8fff']];
  return (
    <g transform={`translate(${x} ${y})`}>
      {axes.map(([n, dx, dy, c]) => <circle key={n} cx={-dx} cy={-dy} r="7" fill={c} fillOpacity=".25" stroke={c} strokeWidth="1.5" />)}
      {axes.map(([n, dx, dy, c]) => (
        <g key={n}>
          <path d={`M0 0L${dx} ${dy}`} stroke={c} strokeWidth="2.5" />
          <circle cx={dx} cy={dy} r="8.5" fill={c} />
          <text x={dx} y={dy + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#141414">{n}</text>
        </g>
      ))}
    </g>
  );
}

// The path of the sword's tip through the swing, one dot per frame.
const SWING = Array.from({ length: 20 }, (_, i) => iso(skeleton(isoPoseAt(i + 8)).tip));
export const SwingPath = ({ frame }) => (
  <g>
    <polyline points={SWING.join(' ')} fill="none" stroke={ROOT} strokeWidth="2" opacity=".6" />
    {SWING.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i + 8 === Math.round(frame) ? 7 : 3.5} fill={ROOT} />)}
  </g>
);

// Keeps the character near the middle of the view by moving the scene under it.
export function follow(pose) {
  const [x, y] = iso([pose.hx * 0.8 + 52, 0, 0]);
  return `translate(${(-x).toFixed(1)} ${(-y).toFixed(1)})`;
}

export function IsoRig({ pose }) {
  const s = skeleton(pose), sword = !pose.rest;
  const parts = [
    box(s.hip, s.neck, 62, 32, '#c4281c', 3),
    box(add(s.neck, sub(s.crown, s.neck), 0.08), s.crown, 46, 46, '#f1f2f6'),
    ...s.arms.flatMap(([a]) => [box(a.shoulder, a.elbow, 26, 26, '#f1f2f6', 8), box(a.elbow, a.hand, 25, 25, '#f1f2f6', 8)]),
    ...s.legs.flatMap(([l]) => [box(l.top, l.knee, 30, 30, '#35418a', 6), box(l.knee, l.ankle, 29, 29, '#35418a', 4), box(add(l.ankle, [-15, -3, 0]), add(l.ankle, [26, -3, 0]), 31, 13, '#27316a')]),
  ];
  if (sword) parts.push(box(add(s.grip, s.blade, 14), s.tip, 4, 12, '#3b9be0'), box(add(s.grip, s.blade, -26), add(s.grip, s.blade, 12), 7, 7, '#27316a'), box(add(s.grip, s.blade, 10), add(s.grip, s.blade, 17), 12, 32, '#27316a'));
  parts.sort((a, b) => a.depth - b.depth);
  const dashed = { fill: 'none', stroke: '#ffffff', strokeWidth: 2, strokeDasharray: '5 5', opacity: 0.8 };

  return (
    <g>
      <Ring at={[pose.hx, 0, 0]} r={74} color={ROOT} />
      <path d={path([[pose.hx + 80, 0, -12], [pose.hx + 102, 0, 0], [pose.hx + 80, 0, 12]], true)} fill={ROOT} stroke={LINE} strokeWidth="2" />
      {s.legs.map(([l, color]) => <Ring key={color} at={l.control} r={29} color={color} />)}
      <g opacity=".6" strokeLinejoin="round">
        {parts.map((p, i) => <g key={i}>{p.faces.map((f, j) => <path key={j} d={f.d} fill={f.fill} stroke={f.fill} strokeWidth=".6" />)}</g>)}
      </g>
      {s.legs.map(([l, color]) => {
        const [x, y] = iso(l.pole);
        return (
          <g key={color}>
            <path d={path([l.top, l.ankle]) + path([l.knee, l.pole])} {...dashed} />
            <path d={`M${x} ${(y - 8).toFixed(1)}l8 8l-8 8l-8 -8Z`} fill={color} stroke={LINE} strokeWidth="2" />
          </g>
        );
      })}
      {s.legs.map(([l, color]) => <g key={color}><Bone from={s.hip} to={l.top} color={color} /><Bone from={l.top} to={l.knee} color={color} /><Bone from={l.knee} to={l.ankle} color={color} /><Bone from={l.ankle} to={l.toe} color={color} /></g>)}
      <Bone from={s.hip} to={s.spine} color={MID} />
      <Bone from={s.spine} to={s.neck} color={MID} />
      <Bone from={s.neck} to={s.crown} color={MID} />
      {s.arms.map(([a, color]) => {
        const [x, y] = iso(a.hand);
        return (
          <g key={color}>
            <Bone from={s.chest} to={a.shoulder} color={color} />
            <Bone from={a.shoulder} to={a.elbow} color={color} />
            <Bone from={a.elbow} to={a.hand} color={color} />
            <rect x={x - 10} y={y - 10} width="20" height="20" fill="none" stroke={color} strokeWidth="3" />
          </g>
        );
      })}
      <Ring at={s.hip} r={42} color={MID} />
    </g>
  );
}
