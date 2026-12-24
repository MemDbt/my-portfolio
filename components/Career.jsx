'use client';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

const columns = 'lg:grid lg:grid-cols-[4fr_8fr] lg:gap-x-10';
const diamond = 'absolute top-[3px] -ml-[7px] size-3.5 rotate-45 border-2 border-ink bg-white';

// One job. Its bar follows the scroll position: it grows as the row moves up
// the screen and shrinks again on the way back down.
function Track({ job, years, at }) {
  const row = useRef(null);
  const { scrollYProgress } = useScroll({ target: row, offset: ['start 0.95', 'start 0.6'] });
  const tip = useTransform(scrollYProgress, (p) => `${Math.min(1, Math.max(0, p)) * 100}%`);

  return (
    <li ref={row} className={`${columns} py-4`}>
      <div className="leading-snug">
        <h3 className="text-lg leading-snug font-extrabold">{job.role}</h3>
        <p className="text-[15px]">{job.company}</p>
        <p className="text-[15px] text-white/85 tabular-nums">{job.when}</p>
      </div>
      <div>
        <div className="relative mt-2 h-5 lg:mt-0.5" aria-hidden="true">
          {years.map((y) => <i key={y} className="absolute inset-y-0 w-px bg-white/30" style={{ left: `${at(y * 12)}%` }} />)}
          <div className="absolute inset-y-0" style={{ left: `${at(job.from)}%`, width: `${at(job.to) - at(job.from)}%` }}>
            <motion.div className="absolute inset-y-1 left-0 rounded-r-sm bg-sun motion-reduce:w-full!" style={{ width: tip }} />
            <i className={`${diamond} left-0`} />
            {!job.ongoing && <motion.i className={`${diamond} motion-reduce:left-full!`} style={{ left: tip }} />}
          </div>
        </div>
        <ul className="mt-2 grid list-disc gap-x-10 gap-y-1 pl-4 text-[15px] leading-snug marker:text-sun sm:grid-cols-2">
          {job.did.map((d) => <li key={d}>{d}</li>)}
        </ul>
      </div>
    </li>
  );
}

// The Experience section, laid out like tracks in an animation editor: one
// row per job on a shared timeline, with a diamond where each starts and ends.
export default function Career({ jobs }) {
  if (!jobs.length) return null;
  const firstYear = Math.floor(Math.min(...jobs.map((j) => j.from)) / 12);
  const endYear = Math.ceil(Math.max(...jobs.map((j) => j.to)) / 12);
  const years = Array.from({ length: endYear - firstYear }, (_, i) => firstYear + i);
  const at = (month) => ((month - firstYear * 12) / ((endYear - firstYear) * 12)) * 100;

  return (
    <>
      <div className={columns} aria-hidden="true">
        <div className="relative h-6 lg:col-start-2">
          {years.map((y) => <span key={y} className="absolute text-sm font-semibold text-white/85 tabular-nums" style={{ left: `${at(y * 12)}%` }}>{y}</span>)}
        </div>
      </div>
      <ol className="divide-y divide-white/20 border-t border-white/20">
        {jobs.map((j) => <Track key={`${j.company}${j.from}`} job={j} years={years} at={at} />)}
      </ol>
    </>
  );
}
