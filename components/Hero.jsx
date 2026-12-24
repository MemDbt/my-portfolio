'use client';
import { useEffect, useRef, useState } from 'react';
import { FRAMES, KEYS, Figure, poseAt, swordTip } from './fighter';
import { ISO_KEYS, Compass, Floor, IsoRig, SwingPath, follow, isoPoseAt } from './isoRig';
import { Monitor, Tracks, timecode } from './editView';
import { useHeroView } from './HeroView';

const FPS = 24;
// Colors for each view: page, button, timeline, play button and checkbox.
const LOOKS = {
  animation: { page: 'bg-sun', button: 'bg-ink text-white hover:bg-sea', timeline: 'bg-ink', play: 'bg-sun text-ink hover:bg-white', check: 'accent-sun' },
  rigging: { page: 'bg-viewport text-white', button: 'bg-white text-panel hover:bg-sun', timeline: 'bg-panel', play: 'bg-[#545454] text-white hover:bg-playhead', check: 'accent-playhead' },
  video: { page: 'bg-edit text-white', button: 'bg-white text-edit-panel hover:bg-sun', timeline: 'bg-edit-panel', play: 'bg-[#4b4470] text-white hover:bg-playhead', check: 'accent-playhead' },
};
const GHOSTS = [[12, '#e9bd1c'], [20, '#e2b30f'], [28, '#eabf22']];

// The top of the page: the intro beside a sword-fighter who stands on a
// timeline that visitors can drag. In rig mode it turns into an isometric view
// of the character's bones and floor IK controls, styled after Blender. In video
// mode it turns into an editing screen.
export default function Hero({ name, intro, email }) {
  const [frame, setFrame] = useState(20);
  const [playing, setPlaying] = useState(false);
  const [view, setView] = useHeroView();
  const look = LOOKS[view], rig = view === 'rigging', video = view === 'video';
  const pos = useRef(20);

  useEffect(() => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(true);
  }, []);

  useEffect(() => {
    if (!playing) return;
    let id, last = performance.now();
    const tick = (now) => {
      pos.current = (pos.current + (Math.max(0, now - last) / 1000) * FPS) % FRAMES;
      last = now;
      setFrame(pos.current);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing]);

  const scrub = (f) => { setPlaying(false); pos.current = f; setFrame(f); };

  const trail = [];
  if (!rig && frame > 12 && frame < 32) {
    for (let f = Math.max(12, frame - 5); f <= Math.min(frame, 28); f += 0.5) trail.push(swordTip(poseAt(f)).map((n) => n.toFixed(1)));
  }

  const last = FRAMES - 1, now = Math.min(Math.round(frame), last);

  return (
    <header className={`overflow-hidden transition-colors duration-500 ${look.page}`}>
      <nav aria-label="Page" className="band flex gap-6 pt-3">
        {['Work', 'Experience', 'Contact'].map((t) => (
          <a key={t} href={`#${t.toLowerCase()}`} className="py-2.5 font-semibold hover:underline">{t}</a>
        ))}
      </nav>
      <h1 className="band display relative z-10 pt-4 text-[clamp(44px,8.3vw,112px)]">{name}</h1>
      <div className="band grid items-end gap-x-10 lg:grid-cols-[4fr_8fr]">
        <div className="relative z-10 pt-6 pb-4 lg:pb-14">
          <p className="mb-6 max-w-[30ch] text-xl leading-snug">{intro}</p>
          <a href={`mailto:${email}`} className={`inline-block rounded-md px-6 py-3.5 font-bold ${look.button}`}>Email Darius</a>
        </div>
        <div className="relative">
          {rig && <p className="absolute top-0 left-0 hidden text-sm leading-snug sm:block" aria-hidden="true">User Orthographic<br />({now}) Armature : foot_ik.R</p>}
          {video && <p className="absolute top-3 left-0 hidden text-sm leading-snug tabular-nums sm:block" aria-hidden="true">Sequence 01<br />{timecode(now, FPS)}</p>}
          <svg className="block h-auto w-full overflow-visible" viewBox="0 76 700 304" role="img"
            aria-label={video ? 'A video monitor playing the sword-fight, cut into shots, with a vertical crop following the fighter' : rig ? 'Isometric view of a blocky sword-fighter’s rig: bones, foot controls on the floor and the path of the blade' : 'A blocky character swinging a sword, with faint copies showing its key poses'}>
            {rig ? (
              <g transform="translate(400 312) scale(0.9)">
                <defs>
                  <radialGradient id="fade" gradientUnits="userSpaceOnUse" cx="0" cy="-20" r="430"><stop offset=".35" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient>
                  <mask id="floor-fade" maskUnits="userSpaceOnUse" x="-460" y="-460" width="920" height="920"><rect x="-460" y="-460" width="920" height="920" fill="url(#fade)" /></mask>
                </defs>
                <g mask="url(#floor-fade)"><g transform={follow(isoPoseAt(frame))}><Floor x0={-400} x1={960} z0={-480} z1={480} origin={280} /></g></g>
                <Compass x={286} y={-196} />
                <g transform={follow(isoPoseAt(frame))}>
                  <IsoRig pose={isoPoseAt(frame)} />
                  <SwingPath frame={frame} />
                </g>
              </g>
            ) : video ? <Monitor frame={frame} trail={trail} /> : (
              <>
                {GHOSTS.map(([f, color]) => <Figure key={f} pose={poseAt(f)} ghost={color} />)}
                {trail.length > 1 && <polyline points={trail.join(' ')} fill="none" stroke="#fff" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />}
                <Figure pose={poseAt(frame)} />
              </>
            )}
          </svg>
        </div>
      </div>
      <div className={`band relative pt-4 pb-3 text-white transition-colors duration-500 ${look.timeline}`}>
        <div className="flex items-center gap-4 sm:gap-6">
          <button type="button" onClick={() => setPlaying(!playing)}
            className={`h-11 w-22 shrink-0 cursor-pointer rounded-md font-bold ${look.play}`}>{playing ? 'Pause' : 'Play'}</button>
          <div className="relative mr-3 h-11 flex-1">
            {video ? <Tracks last={last} /> : <div className="absolute inset-x-0 top-5 h-1 bg-white/35" />}
            {!video && (rig ? ISO_KEYS : KEYS).map((k) => (
              <i key={k.f} className={`absolute top-[15px] -ml-[7px] size-3.5 rotate-45 ${rig ? 'bg-[#ffbe32]' : 'bg-white'}`} style={{ left: `${(k.f / last) * 100}%` }} />
            ))}
            {rig && Array.from({ length: 8 }, (_, i) => <span key={i} className="absolute -top-3 -translate-x-1/2 text-xs text-white/70" style={{ left: `${((i * 10) / last) * 100}%` }} aria-hidden="true">{i * 10}</span>)}
            <input type="range" min="0" max={last} step="1" value={now} style={rig || video ? { '--thumb': 'var(--color-playhead)' } : undefined}
              onChange={(e) => scrub(+e.target.value)} aria-label="Frame"
              className="scrubber absolute top-0 -left-[11px] m-0 h-11 w-[calc(100%+22px)]" />
            {rig && <span className="pointer-events-none absolute top-0 -translate-x-1/2 text-xs leading-11 font-bold" style={{ left: `${(now / last) * 100}%` }} aria-hidden="true">{now}</span>}
          </div>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-6">
          <label className="flex min-h-9 cursor-pointer items-center gap-2 text-sm font-semibold">
            <input type="checkbox" className={`size-4 ${look.check}`} checked={rig} onChange={(e) => setView(e.target.checked ? 'rigging' : 'animation')} />
            Show the rig
          </label>
          <p className="text-sm text-white/85">Site illustration. Drag the timeline to move it.</p>
        </div>
      </div>
    </header>
  );
}
