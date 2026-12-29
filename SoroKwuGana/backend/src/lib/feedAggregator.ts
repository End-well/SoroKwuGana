/**
 * Feed Aggregator — fetches RSS feeds and creates draft/published posts
 * Runs on a cron schedule (every hour by default)
 */
import { FeedSource } from '../models/FeedSource.js';
import { Post } from '../models/Post.js';
import { User } from '../models/User.js';
import { Tag } from '../models/Tag.js';

interface FeedItem {
  guid: string;
  title: string;
  link: string;
  description: string;
  imageUrl?: string;
  pubDate?: string;
  category?: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80);
}

/** Extract image URL from RSS item enclosure or content */
function extractImage(item: Element): string | undefined {
  // Try enclosure tag
  const enclosure = item.querySelector('enclosure');
  if (enclosure?.getAttribute('url')) {
    const url = enclosure.getAttribute('url')!;
    if (url.startsWith('http')) return url;
  }

  // Try media:content
  const mediaContent = item.querySelector('content');
  if (mediaContent?.getAttribute('url')) {
    return mediaContent.getAttribute('url') ?? undefined;
  }

  // Try image in description
  const desc = item.querySelector('description')?.textContent ?? '';
  const imgMatch = desc.match(/src=["']([^"']+\.(jpg|jpeg|png|webp))/i);
  if (imgMatch) return imgMatch[1];

  return undefined;
}

/** Parse RSS XML string into feed items */
function parseRSS(xml: string): FeedItem[] {
  // Use basic regex parsing since we're in Node.js without DOM
  const items: FeedItem[] = [];

  // Extract all <item> blocks
  const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/gi);

  for (const match of itemMatches) {
    const itemXml = match[1];

    const getTag = (tag: string): string => {
      const m = itemXml.match(new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>`, 'i'))
        ?? itemXml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'));
      return escapeHtml((m?.[1] ?? '').trim());
    };

    const guid = getTag('guid') || getTag('link');
    const title = getTag('title');
    const link = getTag('link').trim() || guid;
    const description = getTag('description').replace(/<[^>]+>/g, '').trim().slice(0, 500);
    const pubDate = getTag('pubDate');
    const category = getTag('category');

    // Extract image from enclosure
    const enclosureMatch = itemXml.match(/<enclosure[^>]+url=["']([^"']+)["']/i);
    const imageUrl = enclosureMatch?.[1];

    if (title && link) {
      items.push({ guid, title, link, description, imageUrl, pubDate, category });
    }
  }

  return items;
}

/** Fetch and process one feed source */
async function processFeedSource(source: Awaited<ReturnType<typeof FeedSource.findOne>> & { _id: unknown; name: string; url: string; category: unknown; autoDraft: boolean; lastItemGuid?: string; postsCreated: number }): Promise<number> {
  let created = 0;

  try {
    // Fetch the RSS feed
    const response = await fetch(source.url, {
      headers: { 'User-Agent': 'SoroKwuGana/1.0 RSS Reader' },
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      console.warn(`Feed ${source.name}: HTTP ${response.status}`);
      return 0;
    }

    const xml = await response.text();
    const items = parseRSS(xml);

    if (items.length === 0) {
      console.warn(`Feed ${source.name}: No items found`);
      return 0;
    }

    // Find the admin user to set as author
    const admin = await User.findOne({ role: { $in: ['SUPER_ADMIN', 'ADMIN'] } }).lean();
    if (!admin) {
      console.warn('No admin user found for feed posts');
      return 0;
    }

    // Process items (most recent first, limit to 5 per run)
    const newItems = items.slice(0, 5);

    for (const item of newItems) {
      // Skip if we've already seen this item
      if (source.lastItemGuid && item.guid === source.lastItemGuid) break;

      // Check if post with this slug already exists
      const baseSlug = slugify(item.title);
      const existingPost = await Post.findOne({ slug: { $regex: `^${baseSlug}` } }).lean();
      if (existingPost) continue;

      // Create tags
      const tagNames = ['nigeria', 'news'];
      if (item.category) tagNames.push(item.category.toLowerCase().replace(/\s+/g, '-'));
      const tagIds = await Promise.all(tagNames.map(async name => {
        const s = slugify(name);
        const t = await Tag.findOneAndUpdate({ slug: s }, { $set: { name, slug: s } }, { upsert: true, new: true });
        return t!._id;
      }));

      // Build content with attribution
      const content = `
<p>${item.description}</p>

<div class="source-attribution" style="background:#f9fafb;border-left:4px solid #6C63FF;padding:16px;margin:24px 0;border-radius:8px">
  <p style="margin:0;font-size:14px;color:#6b7280">
    <strong>Source:</strong> ${source.name} — 
    <a href="${item.link}" target="_blank" rel="noopener noreferrer">Read full story →</a>
  </p>
  <p style="margin:4px 0 0;font-size:12px;color:#9ca3af">Curated by SoroKwuGana — Nigeria's Entertainment Hub</p>
</div>
`.trim();

      // Create the post
      const uniqueSlug = `${baseSlug}-${Date.now()}`;
      await Post.create({
        title: item.title,
        slug: uniqueSlug,
        excerpt: item.description,
        content,
        coverImage: item.imageUrl || undefined,
        category: source.category,
        author: admin._id,
        tags: tagIds,
        published: !source.autoDraft,
        publishedAt: !source.autoDraft ? new Date() : undefined,
        createdAt: item.pubDate ? new Date(item.pubDate) : new Date(),
      });

      created++;
    }

    // Update the feed source
    await FeedSource.findByIdAndUpdate(source._id, {
      lastChecked: new Date(),
      lastItemGuid: items[0]?.guid,
      $inc: { postsCreated: created },
    });

    if (created > 0) {
      console.log(`📡 Feed "${source.name}": ${created} new post(s) created`);
    }

  } catch (err: unknown) {
    console.error(`Feed ${source.name} error:`, (err as Error).message);
  }

  return created;
}

/** Main aggregator function — called by cron job */
export async function runFeedAggregator(): Promise<void> {
  const sources = await FeedSource.find({ active: true }).lean();
  if (sources.length === 0) return;

  console.log(`📡 Running feed aggregator for ${sources.length} source(s)…`);
  let total = 0;

  for (const source of sources) {
    const count = await processFeedSource(source as Parameters<typeof processFeedSource>[0]);
    total += count;
  }

  if (total > 0) {
    console.log(`📡 Feed aggregator complete: ${total} new post(s) created`);
  }
}
