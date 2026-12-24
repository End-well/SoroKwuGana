import { Router, Request, Response, NextFunction } from 'express';
import { Post } from '../models/Post.js';
import { Category } from '../models/Category.js';

const router = Router();
const SITE_URL = process.env.SITE_URL ?? 'https://sorokwugana.com.ng';

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [posts, categories] = await Promise.all([
      Post.find({ published: true })
        .select('slug updatedAt createdAt')
        .sort({ createdAt: -1 })
        .lean(),
      Category.find().select('slug').lean(),
    ]);

    const staticPages = [
      { url: '/',          priority: '1.0', freq: 'daily' },
      { url: '/trending',  priority: '0.9', freq: 'hourly' },
      { url: '/reviews',   priority: '0.7', freq: 'weekly' },
      { url: '/about',     priority: '0.6', freq: 'monthly' },
      { url: '/contact',   priority: '0.5', freq: 'monthly' },
      { url: '/advertise', priority: '0.5', freq: 'monthly' },
      { url: '/entertainment/movies',    priority: '0.8', freq: 'daily' },
      { url: '/entertainment/tv-shows',  priority: '0.8', freq: 'daily' },
      { url: '/entertainment/music',     priority: '0.8', freq: 'daily' },
      { url: '/entertainment/celebrity', priority: '0.8', freq: 'daily' },
      { url: '/lifestyle/fashion',       priority: '0.8', freq: 'daily' },
      { url: '/lifestyle/beauty',        priority: '0.8', freq: 'daily' },
      { url: '/lifestyle/health',        priority: '0.8', freq: 'daily' },
      { url: '/lifestyle/travel',        priority: '0.8', freq: 'daily' },
      { url: '/lifestyle/food',          priority: '0.8', freq: 'daily' },
    ];

    const staticEntries = staticPages.map(p => `
  <url>
    <loc>${SITE_URL}${p.url}</loc>
    <changefreq>${p.freq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`).join('');

    const postEntries = posts.map(post => {
      const lastmod = new Date(post.updatedAt ?? post.createdAt).toISOString().split('T')[0];
      return `
  <url>
    <loc>${SITE_URL}/article/${post.slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`;
    }).join('');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${staticEntries}
${postEntries}
</urlset>`;

    res.set('Content-Type', 'application/xml; charset=utf-8');
    res.set('Cache-Control', 'public, max-age=3600');
    res.send(xml);
  } catch (err) {
    next(err);
  }
});

export default router;
