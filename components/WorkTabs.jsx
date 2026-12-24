'use client';
import { useRef, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { useHeroView } from './HeroView';

// `tabs` is a list of { id, label, content, hero }. The first one opens by default.
// Opening a tab also switches the hero to the look named in `hero`, or to the
// look with the same id when there is no `hero`.
// Only the open tab is on the page, so switching also stops a playing video.
export default function WorkTabs({ tabs }) {
  const [open, setOpen] = useState(0);
  const [from, setFrom] = useState(null); // the tab we came from; null until the first switch
  const buttons = useRef([]);
  const [, setView] = useHeroView();

  const show = (i) => {
    setView(tabs[i].hero || tabs[i].id);
    if (i !== open) { setFrom(open); setOpen(i); }
  };

  const onKeyDown = (e) => {
    const next = {
      ArrowRight: (open + 1) % tabs.length,
      ArrowLeft: (open - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    show(next);
    buttons.current[next].focus();
  };

  const current = tabs[open];
  return (
    <MotionConfig reducedMotion="user" transition={{ type: 'spring', duration: 0.45, bounce: 0.15 }}>
      <div className="mb-8 flex flex-wrap gap-x-4 sm:gap-x-10" role="tablist" aria-label="Type of work" onKeyDown={onKeyDown}>
        {tabs.map((t, i) => (
          <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-controls="work-panel"
            aria-selected={i === open} tabIndex={i === open ? 0 : -1}
            ref={(el) => { buttons.current[i] = el; }} onClick={() => show(i)}
            className="display relative cursor-pointer pt-2 pb-3.5 text-[clamp(18px,4.2vw,46px)] text-ink/60 hover:text-ink aria-selected:text-ink">
            {t.label}
            {i === open && <motion.span layoutId="tab-underline" className="absolute inset-x-0 bottom-0 h-1.5 bg-brick" />}
          </button>
        ))}
      </div>
      <motion.div key={current.id} role="tabpanel" id="work-panel" aria-labelledby={`tab-${current.id}`}
        initial={from === null ? false : { opacity: 0, x: open > from ? 40 : -40 }} animate={{ opacity: 1, x: 0 }}>
        {current.content}
      </motion.div>
    </MotionConfig>
  );
}
