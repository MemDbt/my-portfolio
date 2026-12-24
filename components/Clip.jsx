import { Figure, poseAt } from './fighter';
import { Floor, IsoRig } from './isoRig';
import Video from './Video';
import LoopVideo from './LoopVideo';

const STAND = { lift: 0, torso: 0, head: 0, armF: -8, armB: 8, legF: -6, legB: 6, sword: 0 };
const REST = { rest: true, hx: 0, hy: 98, fx: 0, fy: 0, bx: 0, by: 0, lean: 0 };

// The drawing on a tile that has no video yet, picked from the clip's title:
// a background, a color for the figures, and the figures themselves.
function art(title) {
  if (/rig/i.test(title)) return ['bg-viewport'];
  if (/emote|dance/i.test(title)) return ['bg-sun', '#d9ab0c', [{ x: 0, sword: false, pose: { ...STAND, torso: -6, head: 10, armF: -118, armB: 128, legF: -34, legB: 14 } }]];
  if (/scene|story/i.test(title)) return ['bg-sea', '#5fa5d6', [
    { x: -95, sword: false, pose: { ...STAND, armF: -70, torso: 4 } },
    { x: 95, flip: true, sword: false, pose: { ...STAND, head: -8, legF: -14, legB: 10 } },
  ]];
  return ['bg-brick', '#ec8278', [{ x: -40, sword: true, pose: { ...poseAt(20), x: 0 } }]];
}

export default function Clip({ title, note, youtube, file, className = '' }) {
  const [bg, color, figures] = art(title);
  return (
    <article className={className}>
      <div className={`relative mb-3.5 aspect-video overflow-hidden rounded-lg ${file || youtube ? 'bg-ink' : bg}`}>
        {file ? <LoopVideo src={file} title={title} /> : youtube ? <Video url={youtube} title={title} /> : (
          <>
            <svg className="absolute inset-0 size-full" viewBox="-320 40 640 360" aria-hidden="true">
              {figures ? figures.map((f) => (
                <g key={f.x} transform={`translate(${f.x} 0)${f.flip ? ' scale(-1 1)' : ''}`}><Figure pose={{ x: 0, ...f.pose }} ghost={color} sword={f.sword} /></g>
              )) : <g transform="translate(0 306) scale(0.92)"><Floor x0={-160} x1={160} z0={-160} z1={160} /><IsoRig pose={REST} /></g>}
            </svg>
            <span className="absolute top-3 left-3 rounded bg-ink px-3 py-1 text-sm font-semibold text-white">Clip coming soon</span>
          </>
        )}
      </div>
      <h3 className="text-xl leading-tight font-extrabold">{title}</h3>
      {note && <p>{note}</p>}
    </article>
  );
}
