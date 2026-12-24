import { videoId } from '../lib/site';

export default function Video({ url, title }) {
  return (
    <iframe className="absolute inset-0 size-full border-0" src={`https://www.youtube-nocookie.com/embed/${videoId(url)}`} title={title} loading="lazy"
      allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
  );
}
