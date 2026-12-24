import Hero from '../components/Hero';
import HeroViewProvider from '../components/HeroView';
import Clip from '../components/Clip';
import Career from '../components/Career';
import WorkTabs from '../components/WorkTabs';
import Video from '../components/Video';
import { site } from '../lib/site';

const { animations, rigging, moreTabs, videoEditing, jobs, tools } = site;

// The first clip is large; the next two stack beside it, and any others
// follow in rows of three.
const ClipGrid = ({ clips }) => (
  <>
    <div className="grid gap-x-7 gap-y-9 md:grid-cols-[7fr_3fr]">
      {clips.slice(0, 3).map((c, i) => <Clip key={i} {...c} className={i === 0 ? 'md:row-span-2' : ''} />)}
    </div>
    {clips.length > 3 && (
      <div className="mt-9 grid gap-x-7 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
        {clips.slice(3).map((c, i) => <Clip key={i} {...c} />)}
      </div>
    )}
  </>
);

const Editing = () => (
  <>
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-7 gap-y-1">
      <div>
        <h3 className="text-xl leading-tight font-extrabold">{videoEditing.title}</h3>
        <p>{videoEditing.note}</p>
      </div>
      {videoEditing.channel && <a className="py-2 font-semibold underline" href={videoEditing.channel}>See the full channel</a>}
    </div>
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
      {videoEditing.videos.map((v) => (
        <div key={v.youtube} className="relative aspect-[9/16] overflow-hidden rounded-lg bg-ink"><Video url={v.youtube} title={v.title} /></div>
      ))}
    </div>
  </>
);

export default function Home() {
  return (
    <HeroViewProvider>
      <Hero name={site.name} intro={site.intro} email={site.email} />
      <main>
        <section id="work" className="band py-14 lg:py-20">
          <h2 className="sr-only">Work</h2>
          <WorkTabs tabs={[
            { id: 'animation', label: 'Animation', content: <ClipGrid clips={animations} />, show: animations.length },
            { id: 'rigging', label: 'Rigging', content: <ClipGrid clips={rigging} />, show: rigging.length },
            { id: 'video', label: 'Video editing', content: <Editing />, show: videoEditing.videos.length },
            ...moreTabs.map((t, i) => ({ id: `more-${i + 1}`, label: t.title, hero: t.hero || 'animation', content: <ClipGrid clips={t.clips} />, show: t.clips.length })),
          ].filter((t) => t.show)} />
        </section>
        <section id="experience" className="band bg-ink py-10 text-white lg:py-12">
          <h2 className="display mb-5 text-[clamp(30px,4.2vw,46px)]">Experience</h2>
          <Career jobs={jobs} />
        </section>
        <section className="band grid gap-x-10 gap-y-6 py-14 lg:grid-cols-[4fr_4fr_4fr] lg:py-20">
          <h2 className="display text-[clamp(30px,4.2vw,46px)]">Tools</h2>
          {tools.map((t) => (
            <div key={t.title}><h3 className="text-xl leading-tight font-extrabold">{t.title}</h3><p>{t.list}</p></div>
          ))}
        </section>
      </main>
      <footer id="contact" className="band bg-sea py-14 text-white lg:py-20">
        <h2 className="display mb-6 max-w-[16ch] text-[clamp(30px,4.2vw,46px)] text-balance">Looking for a lead animator?</h2>
        <p className="text-[clamp(18px,2.6vw,28px)] font-bold"><a className="inline-block py-1 wrap-anywhere underline" href={`mailto:${site.email}`}>{site.email}</a></p>
        {site.linkedin && <p className="font-semibold"><a className="inline-block py-2 underline" href={site.linkedin}>LinkedIn</a></p>}
      </footer>
    </HeroViewProvider>
  );
}
