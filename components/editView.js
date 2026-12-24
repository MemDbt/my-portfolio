// The video editing view: the sword-fight cut into shots, shown in a monitor
// with a vertical Shorts crop, above a track of clips.
import { FRAMES, Figure, poseAt } from './fighter';

// Each shot starts at frame `f`. `zoom` is how close the camera is; a shot with
// `x` keeps the camera there, and the others follow the fighter.
const SHOTS = [
  { f: 0,  name: 'Wide',     clip: '#8b7cf0', sky: '#f5cd30', floor: '#dcb31c', zoom: 0.86, x: 320, y: 262 },
  { f: 12, name: 'Close-up', clip: '#e58a4b', sky: '#a9d8f2', floor: '#7dbbdd', zoom: 1.5,  y: 270 },
  { f: 28, name: 'Medium',   clip: '#4fb39b', sky: '#f6b1a8', floor: '#e08a7e', zoom: 1.15, y: 285 },
  { f: 46, name: 'Wide',     clip: '#8b7cf0', sky: '#f5cd30', floor: '#dcb31c', zoom: 0.86, x: 320, y: 262 },
];
const W = 480, H = 270, LEFT = 190, TOP = 98, CROP = (H * 9) / 16;

export function Monitor({ frame, trail }) {
  const pose = poseAt(frame), shot = SHOTS.findLast((s) => s.f <= frame);
  const cx = shot.x ?? pose.x + 30;
  const middle = Math.min(Math.max(W / 2 + (pose.x + 20 - cx) * shot.zoom, CROP / 2), W - CROP / 2);
  const crop = +(middle - CROP / 2).toFixed(1);
  return (
    <g transform={`translate(${LEFT} ${TOP})`}>
      <clipPath id="monitor"><rect width={W} height={H} /></clipPath>
      <g clipPath="url(#monitor)">
        <rect width={W} height={H} fill={shot.sky} />
        <g transform={`translate(${W / 2} ${H / 2}) scale(${shot.zoom}) translate(${(-cx).toFixed(1)} ${-shot.y})`}>
          <rect x="-600" y="380" width="2000" height="600" fill={shot.floor} />
          {trail.length > 1 && <polyline points={trail.join(' ')} fill="none" stroke="#fff" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />}
          <Figure pose={pose} />
        </g>
        <path d={`M0 0H${crop}V${H}H0ZM${(crop + CROP).toFixed(1)} 0H${W}V${H}H${(crop + CROP).toFixed(1)}Z`} fill="#120f22" opacity=".62" />
      </g>
      <rect x={crop} y="1" width={CROP.toFixed(1)} height={H - 2} fill="none" stroke="#fff" strokeWidth="2.5" />
      <rect width={W} height={H} fill="none" stroke="#ffffff" strokeOpacity=".35" strokeWidth="1.5" />
    </g>
  );
}

export const timecode = (frame, fps) => `00:00:${String(Math.floor(frame / fps)).padStart(2, '0')}:${String(frame % fps).padStart(2, '0')}`;

// The bars of a made-up sound wave, loudest where the sword swings.
const WAVE = Array.from({ length: FRAMES * 2 }, (_, i) => {
  const hit = Math.exp(-(((i / 2 - 19) / 5) ** 2)) + 0.6 * Math.exp(-(((i / 2 - 60) / 4) ** 2));
  const h = Math.min(12, 2 + 2.5 * Math.abs(Math.sin(i * 1.7)) + 9 * hit * Math.abs(Math.cos(i * 2.3)));
  return `M${i + 0.5} ${(7 - h / 2).toFixed(1)}v${h.toFixed(1)}`;
}).join('');

// One video track with a clip per shot, and the audio track under it.
export function Tracks({ last }) {
  return (
    <div aria-hidden="true">
      {SHOTS.map((s, i) => (
        <span key={s.f} className="absolute top-0 h-[25px] overflow-hidden rounded-sm border-r-2 border-edit-panel px-1.5 text-xs leading-[25px] font-semibold text-edit-panel"
          style={{ left: `${(s.f / last) * 100}%`, width: `${(((SHOTS[i + 1]?.f ?? last) - s.f) / last) * 100}%`, background: s.clip }}><span className="hidden sm:inline">{s.name}</span></span>
      ))}
      <svg className="absolute top-[28px] h-4 w-full rounded-sm bg-[#1f5a4a]" viewBox={`0 0 ${FRAMES * 2} 14`} preserveAspectRatio="none"><path d={WAVE} stroke="#6fe0b9" strokeWidth=".6" /></svg>
    </div>
  );
}
