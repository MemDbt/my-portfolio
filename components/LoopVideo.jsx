'use client';
import { useEffect, useRef } from 'react';
import { useInView, useReducedMotion } from 'motion/react';

// A video file from public/clips. It loops silently while it is on screen and
// pauses when it isn't. People who turn off motion press play themselves.
export default function LoopVideo({ src, title }) {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.4 });
  const still = useReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (inView && !still) video.play().catch(() => {}); // the browser may refuse; the controls still work
    else video.pause();
  }, [inView, still]);

  return (
    <video ref={ref} className="absolute inset-0 size-full object-contain" aria-label={title} preload="metadata"
      src={`${process.env.NEXT_PUBLIC_BASE_PATH}${src}#t=0.001`} controls loop muted playsInline />
  );
}
