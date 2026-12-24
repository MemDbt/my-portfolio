// A small blocky figure posed by keyframes. Angles are in degrees; a limb
// hangs straight down at 0 and swings forward (right) as it goes negative.
// `lift` raises the feet off the ground.
export const FRAMES = 72;
export const KEYS = [
  { f: 0,  x: 170, lift: 0,  torso: 3,   head: 0,   armF: -20,  armB: 14,  legF: -10, legB: 12, sword: -70 },
  { f: 12, x: 140, lift: 0,  torso: -14, head: 8,   armF: -205, armB: -50, legF: -26, legB: 20, sword: -55 },
  { f: 20, x: 400, lift: 0,  torso: 24,  head: -12, armF: -82,  armB: 62,  legF: -46, legB: 48, sword: -37 },
  { f: 28, x: 440, lift: 0,  torso: 34,  head: -18, armF: -40,  armB: 74,  legF: -50, legB: 52, sword: -68 },
  { f: 40, x: 450, lift: 0,  torso: 4,   head: 0,   armF: -24,  armB: 16,  legF: -12, legB: 14, sword: -66 },
  { f: 45, x: 446, lift: 0,  torso: 22,  head: -8,  armF: -34,  armB: 40,  legF: -40, legB: 34, sword: -62 },
  { f: 53, x: 300, lift: 56, torso: -10, head: 6,   armF: -62,  armB: -30, legF: -44, legB: -6, sword: -50 },
  { f: 61, x: 172, lift: 0,  torso: 18,  head: -8,  armF: -34,  armB: 34,  legF: -38, legB: 36, sword: -66 },
  { f: 71, x: 170, lift: 0,  torso: 3,   head: 0,   armF: -20,  armB: 14,  legF: -10, legB: 12, sword: -70 },
];
const ease = (t, fast) => (fast ? t * t * (3 - 2 * t) * 0.4 + t * 0.6 : t * t * (3 - 2 * t));

export function poseAt(frame) {
  const i = KEYS.findIndex((k) => k.f > frame);
  if (i < 0) return KEYS[KEYS.length - 1];
  const a = KEYS[i - 1], b = KEYS[i];
  const raw = (frame - a.f) / (b.f - a.f);
  const t = ease(raw, i === 2);
  const p = {};
  for (const k in a) p[k] = a[k] + (b[k] - a[k]) * t;
  // The jump rises quickly and falls quickly, with the slow part at the top.
  if (b.lift > a.lift) p.lift = b.lift * (1 - (1 - raw) ** 2);
  if (b.lift < a.lift) p.lift = a.lift * (1 - raw ** 2);
  return p;
}

const GROUND = 380, LEG = 84, TORSO = 88, ARM = 80;
const rad = (d) => (d * Math.PI) / 180;
// Rounded so the server and the browser print the same number.
const hipY = (p) => +(GROUND - (p.lift || 0) - LEG * Math.max(Math.cos(rad(p.legF)), Math.cos(rad(p.legB)))).toFixed(2);
const down = (d, len) => [-Math.sin(rad(d)) * len, Math.cos(rad(d)) * len];

export function swordTip(p) {
  const [sx, sy] = down(p.torso + 180, TORSO - 14);
  const [hx, hy] = down(p.torso + p.armF, ARM - 8);
  const [tx, ty] = down(p.torso + p.armF + p.sword, 128);
  return [p.x + sx + hx + tx, hipY(p) + sy + hy + ty];
}

const Limb = ({ a, len, fill, shade, children }) => (
  <g transform={`rotate(${a})`}>
    <rect x="-17" y="-8" width="34" height={len + 8} rx="4" fill={fill} />
    <rect x="-17" y="-8" width="11" height={len + 8} rx="4" fill={shade} />
    {children}
  </g>
);

const COLORS = { skin: '#f1f2f6', skin2: '#c3c8d8', shirt: '#c4281c', shirt2: '#981c12', leg: '#27316a', leg2: '#1c2450', back: '#141b3d', hair: '#141b3d', blade: '#0d69ac', hilt: '#141b3d' };

// `ghost` paints the whole figure one flat color. `sword={false}` leaves the hand empty.
export function Figure({ pose: p, ghost, sword = true }) {
  const c = ghost ? Object.fromEntries(Object.keys(COLORS).map((k) => [k, ghost])) : COLORS;
  return (
    <g transform={`translate(${p.x} ${hipY(p)})`}>
      <Limb a={p.legB} len={LEG} fill={c.back} shade={c.back} />
      <g transform={`rotate(${p.torso}) translate(0 ${-(TORSO - 14)})`}>
        <Limb a={p.armB} len={ARM} fill={c.skin2} shade={c.skin2} />
      </g>
      <Limb a={p.legF} len={LEG} fill={c.leg} shade={c.leg2} />
      <g transform={`rotate(${p.torso})`}>
        <rect x="-30" y={-TORSO} width="60" height={TORSO + 6} rx="5" fill={c.shirt} />
        <rect x="-30" y={-TORSO} width="18" height={TORSO + 6} rx="5" fill={c.shirt2} />
        <g transform={`translate(0 ${-TORSO}) rotate(${p.head})`}>
          <rect x="-25" y="-54" width="52" height="50" rx="9" fill={c.skin} />
          <path d="M-25 -30V-46Q-25 -58 -12 -58H16Q29 -58 29 -44H-4V-30Z" fill={c.hair} />
          {!ghost && <path d="M10 -32v9M20 -32v9" stroke="#141b3d" strokeWidth="5" strokeLinecap="round" />}
        </g>
        <g transform={`translate(0 ${-(TORSO - 14)})`}>
          <Limb a={p.armF} len={ARM} fill={c.skin} shade={c.skin2}>
            {sword && (
              <g transform={`translate(0 ${ARM - 8}) rotate(${p.sword})`}>
                <path d="M-6 14H6V116L0 128L-6 116Z" fill={c.blade} />
                <rect x="-17" y="8" width="34" height="8" rx="3" fill={c.hilt} />
                <rect x="-5" y="-12" width="10" height="22" rx="3" fill={c.hilt} />
              </g>
            )}
          </Limb>
        </g>
      </g>
    </g>
  );
}
