import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Every collection is a single JSON array in src/content/. Edit the JSON, never the components.
 * Image paths are relative to the JSON file, e.g. "../assets/gallery/photo.jpg".
 * Fields named `todo` are reminders for the owner and are never rendered.
 */
const link = z.object({ label: z.string(), url: z.string().url() });

export const AI_CATEGORIES = ['Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision', 'Data Analysis'] as const;

const profile = defineCollection({
  loader: file('src/content/profile.json'),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      headline: z.string(),
      roles: z.array(z.string()),
      location: z.string(),
      email: z.string().email(),
      linkedin: z.string().url(),
      github: z.string().url(),
      cv: z.string(),
      intro: z.string(),
      about: z.array(z.string()),
      languages: z.array(z.string()),
      portrait: image(),
      portraitAlt: z.string(),
      todo: z.array(z.string()).optional(),
    }),
});

const site = defineCollection({
  loader: file('src/content/site.json'),
  schema: ({ image }) =>
    z.object({
      zaytouna: z.object({
        tagline: z.string(),
        intro: z.array(z.string()),
        banner: image(),
        bannerAlt: z.string(),
        sideLeft: image(),
        sideLeftAlt: z.string(),
        sideRight: image(),
        sideRightAlt: z.string(),
        setPhoto: image(),
        setPhotoAlt: z.string(),
        sinceYear: z.number(),
        mediaRoles: z.number(),
      }),
      accomplishments: z.array(z.object({ value: z.string(), label: z.string(), detail: z.string(), source: z.string() })),
      todo: z.array(z.string()).optional(),
    }),
});

const experience = defineCollection({
  loader: file('src/content/experience.json'),
  schema: z.object({
    org: z.string(),
    orgAr: z.string().optional(),
    role: z.string(),
    start: z.string(), // empty = unknown, shown as "— Present"
    end: z.string(),
    location: z.string().optional(),
    sector: z.enum(['ds', 'media', 'mixed']),
    bullets: z.array(z.string()),
    order: z.number(),
    todo: z.string().optional(),
  }),
});

const education = defineCollection({
  loader: file('src/content/education.json'),
  schema: z.object({
    school: z.string(),
    degree: z.string(),
    start: z.string(),
    end: z.string(),
    location: z.string(),
    notes: z.array(z.string()).optional(),
    todo: z.string().optional(),
  }),
});

const certifications = defineCollection({
  loader: file('src/content/certifications.json'),
  schema: z.object({
    title: z.string(),
    issuer: z.string().optional(),
    code: z.string().optional(),
    url: z.string().url().optional(),
    todo: z.string().optional(),
  }),
});

const skills = defineCollection({
  loader: file('src/content/skills.json'),
  schema: z.object({ group: z.string(), items: z.array(z.string()), order: z.number() }),
});

const aiProjects = defineCollection({
  loader: file('src/content/aiProjects.json'),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      category: z.enum(AI_CATEGORIES),
      tags: z.array(z.string()),
      githubUrl: z.string().url().optional(),
      liveUrl: z.string().url().optional(),
      image: image().optional(),
      imageAlt: z.string().optional(),
      period: z.string().optional(),
      todo: z.string().optional(),
    }),
});

const mediaProjects = defineCollection({
  loader: file('src/content/mediaProjects.json'),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      client: z.string(),
      role: z.string(),
      description: z.string(),
      results: z.array(z.string()),
      links: z.array(link),
      /** client's Instagram profile; links the cover image and adds an "Instagram ↗" link */
      instagram: z.string().url().optional(),
      cover: image(),
      coverAlt: z.string(),
      todo: z.string().optional(),
    }),
});

const reels = defineCollection({
  loader: file('src/content/reels.json'),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      client: z.string().optional(),
      /** YouTube, Vimeo or Google Drive URL. Omit when `file` is set or for a local preview-only clip. */
      videoUrl: z.string().url().optional(),
      thumbnail: image().optional(),
      thumbnailAlt: z.string().optional(),
      /** base name of a loop in public/video (e.g. "nqla" -> /video/nqla.webm + .mp4) */
      preview: z.string().optional(),
      /** compressed local file in /public (H.264 + AAC). When set, the lightbox plays it with sound. */
      file: z.string().optional(),
      /** poster for the local file */
      poster: z.string().optional(),
      /** public Instagram page, shown as a secondary text link */
      instagram: z.string().url().optional(),
      order: z.number(),
      todo: z.string().optional(),
    }),
});

const gallery = defineCollection({
  loader: file('src/content/gallery.json'),
  schema: ({ image }) =>
    z.object({
      image: image(),
      caption: z.string(),
      project: z.string(),
      order: z.number(),
    }),
});

export const collections = { profile, site, experience, education, certifications, skills, aiProjects, mediaProjects, reels, gallery };
