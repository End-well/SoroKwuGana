/**
 * Feed Aggregator — fetches RSS feeds and creates draft/published posts
 * Runs on a cron schedule (every hour by default)
 * Always extracts images from multiple RSS tag formats
 */
import { FeedSource } from '../models/FeedSource.js';
import { Post } from '../models/Post.js';
import { User } from '../models/User.js';
import { Tag } from '../models/Tag.js';

interface FeedItem {
  guid: string;
  title: string;
  link: string;
  description: string;      // cleaned plain text excerpt
  rawDescription: string;   // original HTML description
  fullContent?: string;     // content:encoded if available
  imageUrl?: string;
  pubDate?: string;
  category?: string;
  author?: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

/** Strip HTML tags and clean up whitespace */
function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')   // remove tags
    .replace(/\s+/g, ' ')        // collapse whitespace
    .trim();
}

/** Build a rich excerpt from RSS description + title context */
function buildExcerpt(title: string, rawDescription: string, sourceName: string, maxLength = 300): string {
  // Clean the description
  const cleaned = stripHtml(escapeHtml(rawDescription))
    .replace(/Read (more|full story|article)\.?\.?\./gi, '')
    .replace(/Click here.*/gi, '')
    .replace(/\[…\]|\[\.\.\.]/g, '…')
    .trim();

  if (cleaned.length >= 80) {
    // Use description as excerpt, truncate at sentence boundary if possible
    if (cleaned.length <= maxLength) return cleaned;

    // Try to cut at a sentence boundary
    const truncated = cleaned.slice(0, maxLength);
    const lastPeriod = truncated.lastIndexOf('.');
    const lastQuestion = truncated.lastIndexOf('?');
    const lastExclaim = truncated.lastIndexOf('!');
    const cutPoint = Math.max(lastPeriod, lastQuestion, lastExclaim);

    if (cutPoint > maxLength * 0.6) {
      return cleaned.slice(0, cutPoint + 1);
    }
    return truncated.trim() + '…';
  }

  // Description too short — use title + source as fallback
  return `${cleaned ? cleaned + ' ' : ''}— ${sourceName}`;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80);
}

/**
 * Extract image URL from an RSS item XML string
 * Tries multiple common image tag formats
 */
function extractImageFromItem(itemXml: string): string | undefined {
  // 1. <enclosure url="..." type="image/..."/>
  const enclosure = itemXml.match(/<enclosure[^>]+url=["']([^"']+)["'][^>]*type=["']image[^"']*["']/i)
    ?? itemXml.match(/<enclosure[^>]+type=["']image[^"']*["'][^>]*url=["']([^"']+)["']/i)
    ?? itemXml.match(/<enclosure[^>]+url=["']([^"']+\.(jpg|jpeg|png|webp|gif))["']/i);
  if (enclosure?.[1]) return enclosure[1];

  // 2. <media:content url="..." medium="image"/>
  const mediaContent = itemXml.match(/<media:content[^>]+url=["']([^"']+)["'][^>]*medium=["']image["']/i)
    ?? itemXml.match(/<media:content[^>]+url=["']([^"']+\.(jpg|jpeg|png|webp))["']/i);
  if (mediaContent?.[1]) return mediaContent[1];

  // 3. <media:thumbnail url="..."/>
  const mediaThumbnail = itemXml.match(/<media:thumbnail[^>]+url=["']([^"']+)["']/i);
  if (mediaThumbnail?.[1]) return mediaThumbnail[1];

  // 4. <image><url>...</url></image>
  const imageTag = itemXml.match(/<image>\s*<url>([^<]+)<\/url>/i);
  if (imageTag?.[1]) return imageTag[1].trim();

  // 5. og:image meta tag in content
  const ogImage = itemXml.match(/property=["']og:image["'][^>]*content=["']([^"']+)["']/i)
    ?? itemXml.match(/content=["']([^"']+)["'][^>]*property=["']og:image["']/i);
  if (ogImage?.[1]) return ogImage[1];

  // 6. <img src="..."> inside description/content
  const imgTag = itemXml.match(/<img[^>]+src=["']([^"']+\.(jpg|jpeg|png|webp))["']/i);
  if (imgTag?.[1]) return imgTag[1];

  // 7. Any URL that looks like an image in the content
  const urlMatch = itemXml.match(/https?:\/\/[^\s"'<>]+\.(jpg|jpeg|png|webp)(\?[^\s"'<>]*)?/i);
  if (urlMatch?.[0]) return urlMatch[0];

  return undefined;
}

/** Parse RSS XML string into feed items */
function parseRSS(xml: string): FeedItem[] {
  const items: FeedItem[] = [];
  const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/gi);

  for (const match of itemMatches) {
    const itemXml = match[1];

    const getTag = (tag: string): string => {
      // Try CDATA first
      const cdata = itemXml.match(new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>`, 'i'));
      if (cdata) return escapeHtml(cdata[1].trim());
      // Then plain text
      const plain = itemXml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'));
      if (plain) return escapeHtml(plain[1].trim());
      return '';
    };

    const guid        = getTag('guid') || getTag('link');
    const title       = getTag('title');
    const link        = getTag('link').trim() || guid;
    const rawDesc     = getTag('description') || getTag('summary');
    const fullContent = getTag('content:encoded') || getTag('content');
    // Strip HTML tags from description for plain text
    const description = rawDesc.replace(/<[^>]+>/g, '').trim().slice(0, 500);
    const pubDate     = getTag('pubDate') || getTag('dc:date');
    const category    = getTag('category');
    const author      = getTag('dc:creator') || getTag('author');

    // Extract image — try full content first (more images), then item XML
    const imageUrl = extractImageFromItem(fullContent || itemXml) || extractImageFromItem(itemXml);

    if (title && link) {
      items.push({ guid, title, link, description, rawDescription: rawDesc, fullContent, imageUrl, pubDate, category, author });
    }
  }

  return items;
}

/** Fetch and process one feed source */
async function processFeedSource(source: {
  _id: unknown; name: string; url: string;
  category: unknown; autoDraft: boolean;
  lastItemGuid?: string; postsCreated: number;
}): Promise<number> {
  let created = 0;

  try {
    const response = await fetch(source.url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 SoroKwuGana/1.0 RSS Reader',
        'Accept': 'application/rss+xml, application/xml, text/xml, */*',
      },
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

    const admin = await User.findOne({ role: { $in: ['SUPER_ADMIN', 'ADMIN'] } }).lean();
    if (!admin) return 0;

    const newItems = items.slice(0, 5);

    for (const item of newItems) {
      if (source.lastItemGuid && item.guid === source.lastItemGuid) break;

      const baseSlug = slugify(item.title);
      if (!baseSlug) continue;

      const existingPost = await Post.findOne({ slug: { $regex: `^${baseSlug}` } }).lean();
      if (existingPost) continue;

      // Create tags
      const tagNames = ['nigeria'];
      if (item.category) tagNames.push(slugify(item.category));
      const tagIds = await Promise.all(tagNames.map(async name => {
        const s = slugify(name);
        if (!s) return null;
        const t = await Tag.findOneAndUpdate({ slug: s }, { $set: { name, slug: s } }, { upsert: true, new: true });
        return t!._id;
      }));
      const validTagIds = tagIds.filter(Boolean);

      // Build rich excerpt
      const excerpt = buildExcerpt(item.title, item.rawDescription || item.description, source.name);

      // Build content — use full content if available, else description
      const bodyContent = item.fullContent
        ? item.fullContent  // use full article content from feed
        : item.description
          ? `<p>${item.description}</p>`
          : '';

      const sourceCredit = `
<div style="background:#f9fafb;border-left:4px solid #6C63FF;padding:12px 16px;margin:20px 0;border-radius:0 8px 8px 0">
  <p style="margin:0;font-size:13px;color:#6b7280">
    <strong>Source:</strong> <a href="${item.link}" target="_blank" rel="noopener noreferrer">${source.name} — Read full story →</a>
  </p>
  <p style="margin:4px 0 0;font-size:11px;color:#9ca3af">Curated by SoroKwuGana — Nigeria's Entertainment Hub</p>
</div>`;

      const content = bodyContent
        ? `${bodyContent}\n${sourceCredit}`
        : sourceCredit;

      const uniqueSlug = `${baseSlug}-${Date.now()}`;

      await Post.create({
        title:      item.title,
        slug:       uniqueSlug,
        excerpt,
        content,
        coverImage: item.imageUrl || undefined,
        category:   source.category,
        author:     admin._id,
        tags:       validTagIds,
        published:  !source.autoDraft,
        publishedAt: !source.autoDraft ? new Date() : undefined,
        createdAt:  item.pubDate ? new Date(item.pubDate) : new Date(),
      });

      created++;
      console.log(`  ✓ "${item.title.slice(0, 50)}" ${item.imageUrl ? '📷' : '🚫 no image'}`);
    }

    await FeedSource.findByIdAndUpdate(source._id, {
      lastChecked: new Date(),
      lastItemGuid: items[0]?.guid,
      $inc: { postsCreated: created },
    });

    if (created > 0) {
      console.log(`📡 Feed "${source.name}": ${created} new post(s)`);
    }

  } catch (err: unknown) {
    console.error(`Feed ${source.name} error:`, (err as Error).message);
  }

  return created;
}

/** Main aggregator — called by cron job */
export async function runFeedAggregator(): Promise<void> {
  const sources = await FeedSource.find({ active: true }).lean();
  if (sources.length === 0) return;

  console.log(`📡 Feed aggregator: checking ${sources.length} source(s)…`);
  let total = 0;

  for (const source of sources) {
    const count = await processFeedSource(source as Parameters<typeof processFeedSource>[0]);
    total += count;
  }

  console.log(`📡 Done: ${total} new post(s) created`);
}
