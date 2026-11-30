import type { MetadataRoute } from 'next';
import { liveTopics } from '@/lib/learn';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:9002').replace(/\/$/, '');

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: 'monthly', priority: 1 },
    { url: `${siteUrl}/learn`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    ...liveTopics.map((t) => ({ url: `${siteUrl}/learn/${t.slug}`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];
}
