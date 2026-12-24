# Darius Thompson portfolio

Next.js (React) and Tailwind CSS, exported as static files for GitHub Pages.

- **Add clips or change text:** see [EDITING.md](EDITING.md). No code needed.
- **Run it locally:** `npm install`, then `npm run dev`.
- **Publish:** in the repo, set Settings > Pages > Source to "GitHub Actions". Each push to `main` then builds and deploys.

| File | What it does |
| --- | --- |
| `content/site.json` | All text, links and videos |
| `public/clips/` | Video files that play directly on the page |
| `.pages.yml` | The Pages CMS form that edits `content/site.json` |
| `lib/site.js` | Reads the content and stops the build with a plain message if a link or date is wrong |
| `app/page.jsx` | Page layout |
| `app/globals.css` | Tailwind theme: colors, font, page margins |
| `components/Hero.jsx` | Top of the page: intro, timeline and the figure (decoration, not Darius's work) |
| `components/fighter.js` | The blocky sword-fighter |
| `components/isoRig.js` | The isometric rig shown with the Rigging tab |
| `components/editView.js` | The editing screen shown with the Video editing tab |
| `components/HeroView.jsx` | Lets the Work tabs switch the look of the hero |
| `components/WorkTabs.jsx` | Animation, Rigging and Video editing tabs, animated with Motion (Framer Motion) |
| `components/Clip.jsx`, `components/LoopVideo.jsx`, `components/Video.jsx` | Clip tiles, looping video files and YouTube embeds |
| `components/Career.jsx` | Experience timeline; its bars follow the scroll position |
