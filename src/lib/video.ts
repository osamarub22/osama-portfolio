export type Platform = 'youtube' | 'vimeo' | 'drive' | 'instagram' | 'local';

export interface EmbedInfo {
  platform: Platform;
  /** iframe src, loaded only after a click (facade pattern) */
  embed?: string;
  /** thumbnail URL when the platform exposes a predictable one */
  thumb?: string;
  /** canonical link people can open */
  href?: string;
}

/** Turns a pasted share link into an embeddable URL. Tracking params are stripped. */
export function embedFor(url?: string): EmbedInfo {
  if (!url) return { platform: 'local' };
  const u = new URL(url);
  const host = u.hostname.replace(/^www\./, '');

  if (host === 'youtu.be' || host.endsWith('youtube.com')) {
    const id = host === 'youtu.be' ? u.pathname.slice(1) : u.searchParams.get('v') ?? u.pathname.split('/').filter(Boolean).pop();
    return { platform: 'youtube', embed: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`, thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, href: `https://youtu.be/${id}` };
  }
  if (host.endsWith('vimeo.com')) {
    const id = u.pathname.split('/').filter(Boolean).pop();
    return { platform: 'vimeo', embed: `https://player.vimeo.com/video/${id}?autoplay=1`, href: `https://vimeo.com/${id}` };
  }
  if (host === 'drive.google.com') {
    const m = u.pathname.match(/\/d\/([^/]+)/);
    const id = m?.[1] ?? u.searchParams.get('id');
    return { platform: 'drive', embed: `https://drive.google.com/file/d/${id}/preview`, href: `https://drive.google.com/file/d/${id}/view` };
  }
  if (host.endsWith('instagram.com')) {
    const clean = `https://www.instagram.com${u.pathname.replace(/\/?$/, '/')}`;
    return { platform: 'instagram', embed: `${clean}embed`, href: clean };
  }
  return { platform: 'local', href: url };
}
