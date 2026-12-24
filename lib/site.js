import { existsSync } from 'node:fs';
import { join } from 'node:path';
import data from '../content/site.json';

// Reads content/site.json. If something in it can't work, the build stops
// with a plain message and the live site stays as it was.
const stop = (message) => { throw new Error(`content/site.json: ${message}`); };

export const videoId = (url) =>
  (/(?:[?&]v=|youtu\.be\/|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})(?![\w-])/.exec(url || '') || [])[1];

const checkVideo = (v, required) => {
  const link = (v.youtube || '').trim();
  if ((link || required) && !videoId(link)) stop(`"${v.title}" needs a link to one YouTube video. It has "${link}".`);
};

// Months counted from year 0, so two dates can be compared or subtracted.
const months = (text, job) => {
  const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(text);
  if (!m) stop(`the dates for "${job.role}, ${job.company}" must look like 2022-06. One is "${text}".`);
  return +m[1] * 12 + +m[2] - 1;
};
const monthName = (n) =>
  `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][n % 12]} ${Math.floor(n / 12)}`;

const animations = data.animations || [];
const rigging = data.rigging || [];
const videos = data.videoEditing?.videos || [];
const moreTabs = (data.moreTabs || []).map((t) => ({ ...t, clips: t.clips || [] }));
[...animations, ...rigging, ...moreTabs.flatMap((t) => t.clips)].forEach((v) => {
  checkVideo(v, false);
  if (!v.file) return;
  if (!/^\/clips\/.+\.(mp4|webm)$/i.test(v.file)) stop(`the video file for "${v.title}" must be an .mp4 or .webm in the clips folder. It is "${v.file}".`);
  if (!existsSync(join(process.cwd(), 'public', v.file))) stop(`the video file for "${v.title}" is missing: "${v.file}".`);
});
videos.forEach((v) => checkVideo(v, true));

const now = new Date();
const thisMonth = now.getUTCFullYear() * 12 + now.getUTCMonth();
const jobs = (data.jobs || []).map((job) => {
  const from = months(job.start, job);
  const to = job.end ? months(job.end, job) : Math.max(thisMonth, from);
  if (to < from) stop(`"${job.role}, ${job.company}" ends before it starts.`);
  return { ...job, did: job.did || [], from, to: to + 1, ongoing: !job.end,
    when: `${monthName(from)} – ${job.end ? monthName(to) : 'Present'}` };
});

export const site = { ...data, animations, rigging, moreTabs, jobs, tools: data.tools || [], videoEditing: { ...data.videoEditing, videos } };
