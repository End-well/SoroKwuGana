import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPostBySlug, getCommentsByPost, submitComment, getPostsByCategory } from '../lib/api';
import ArticleCard from '../components/ui/ArticleCard';
import CategoryBadge from '../components/ui/CategoryBadge';
import { formatDate } from '../lib/utils';
import PageMeta from '../../components/PageMeta';
import type { Post } from '../types';

// ── Video helpers ─────────────────────────────────────────────────────────────
function getYouTubeId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s?#]+)/);
  return m?.[1] ?? null;
}

function getTikTokId(url: string): string | null {
  const m = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/);
  return m?.[1] ?? null;
}

/** Extract video URLs from content HTML */
function extractVideoUrls(html: string): string[] {
  const urls: string[] = [];
  // Match YouTube
  const ytMatches = html.matchAll(/https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s"'<]+)/g);
  for (const m of ytMatches) urls.push(m[0]);
  // Match TikTok
  const ttMatches = html.matchAll(/https?:\/\/(?:www\.)?tiktok\.com\/@[^/]+\/video\/\d+/g);
  for (const m of ttMatches) urls.push(m[0]);
  return [...new Set(urls)];
}

/** Remove raw video URLs from content so they don't show as plain text */
function cleanContent(html: string): string {
  return html
    .replace(/https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)[^\s"'<&]*/g, '')
    .replace(/https?:\/\/(?:www\.)?tiktok\.com\/@[^/]+\/video\/\d+/g, '')
    .replace(/<div class="video-embed">.*?<\/div>/gs, '')
    .replace(/<div class="tiktok-embed">.*?<\/div>/gs, '');
}

/**
 * Format content for display:
 * - If content has no HTML tags (plain text from feeds), wrap in proper <p> tags
 * - Ensure paragraphs are properly spaced
 * - Clean up "The post X appeared first on Y" boilerplate from RSS feeds
 */
function formatContent(html: string): string {
  if (!html.trim()) return '';

  // Remove common RSS boilerplate at the end
  let cleaned = html
    .replace(/The post .+? appeared first on .+?\./gi, '')
    .replace(/This article first appeared on .+?\./gi, '')
    .replace(/Originally published at .+?\./gi, '')
    .trim();

  // Check if content has HTML tags
  const hasHtml = /<[a-z][\s\S]*>/i.test(cleaned);

  if (!hasHtml) {
    // Plain text — split by double newlines and wrap each in <p>
    const paragraphs = cleaned
      .split(/\n\n+/)
      .map(p => p.trim())
      .filter(p => p.length > 0)
      .map(p => `<p>${p.replace(/\n/g, '<br/>')}</p>`)
      .join('\n');
    return paragraphs || `<p>${cleaned}</p>`;
  }

  return cleaned;
}

/** Renders YouTube or TikTok embeds found in content */
function VideoEmbed({ content }: { content: string }) {
  const videoUrls = extractVideoUrls(content);
  if (videoUrls.length === 0) return null;

  return (
    <div className="space-y-5 mb-8">
      {videoUrls.map((url, i) => {
        const ytId = getYouTubeId(url);
        const ttId = getTikTokId(url);

        if (ytId) {
          return (
            <div key={i} className="relative w-full rounded-2xl overflow-hidden bg-black shadow-xl"
              style={{ aspectRatio: '16/9' }}>
              <iframe
                src={`https://www.youtube.com/embed/${ytId}?rel=0&modestbranding=1`}
                className="absolute inset-0 w-full h-full"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                title="YouTube video"
              />
            </div>
          );
        }

        if (ttId) {
          return (
            <div key={i} className="flex justify-center">
              <div className="w-full max-w-sm rounded-2xl overflow-hidden border border-gray-200 shadow-lg">
                <iframe
                  src={`https://www.tiktok.com/embed/v2/${ttId}`}
                  className="w-full"
                  style={{ height: '580px', border: 'none' }}
                  allowFullScreen
                  allow="encrypted-media"
                  title="TikTok video"
                />
              </div>
            </div>
          );
        }

        // Fallback — link
        return (
          <a key={i} href={url} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 hover:bg-gray-100 transition-colors">
            <span className="text-2xl">▶️</span>
            <div>
              <p className="text-sm font-bold text-gray-900">Watch Video</p>
              <p className="text-xs text-gray-400 truncate max-w-xs">{url}</p>
            </div>
          </a>
        );
      })}
    </div>
  );
}

interface Comment {
  _id: string;
  guestName?: string;
  author?: { name: string } | null;
  content: string;
  approved: boolean;
  createdAt: string;
}

function authorName(c: Comment) {
  if (c.author && typeof c.author === 'object') return c.author.name;
  return c.guestName ?? 'Anonymous';
}

export default function Article() {
  const { slug } = useParams<{ slug: string }>();
  const qc = useQueryClient();

  // API returns post directly — no { post: ... } wrapper
  const { data: post, isLoading } = useQuery<Post>({
    queryKey: ['post', slug],
    queryFn: () => getPostBySlug(slug!),
    enabled: !!slug,
  });

  const { data: commentsData } = useQuery({
    queryKey: ['comments', post?._id],
    queryFn: () => getCommentsByPost(post!._id),  // GET /comments/post/:postId
    enabled: !!post?._id,
  });

  // Related posts from same category
  const { data: relatedData } = useQuery({
    queryKey: ['related', post?.category?.slug],
    queryFn: () => getPostsByCategory((post!.category as { slug: string }).slug, { limit: 3 }),
    enabled: !!(post?.category as { slug?: string })?.slug,
  });

  const comments: Comment[] = commentsData?.comments ?? [];
  const related: Post[] = (relatedData?.posts ?? []).filter((p: Post) => p._id !== post?._id).slice(0, 3);

  // Comment form — no rating (backend doesn't support it)
  const [guestName, setGuestName] = useState('');
  const [content, setContent] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const commentMutation = useMutation({
    mutationFn: () => submitComment({ post: post!._id, author: guestName, content }),
    onSuccess: () => {
      setSubmitted(true);
      setGuestName(''); setContent('');
      qc.invalidateQueries({ queryKey: ['comments', post?._id] });
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-screen-md mx-auto px-4 py-16 space-y-4 animate-pulse">
        <div className="h-8 bg-gray-200 rounded-xl w-3/4" />
        <div className="h-5 bg-gray-100 rounded-xl w-1/2" />
        <div className="aspect-[16/9] bg-gray-200 rounded-3xl mt-6" />
        <div className="space-y-3 mt-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-4 bg-gray-100 rounded-lg" style={{ width: `${70 + Math.random() * 30}%` }} />
          ))}
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-screen-md mx-auto px-4 py-24 text-center">
        <p className="text-5xl mb-4">📰</p>
        <h2 className="text-2xl font-black text-gray-900 mb-2">Article Not Found</h2>
        <p className="text-gray-500 mb-6">This article may have been moved or deleted.</p>
        <Link to="/" className="btn-primary">← Back to Home</Link>
      </div>
    );
  }

  const category = post.category as { name: string; slug: string; parent?: string } | undefined;

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-10">
      <div className="max-w-3xl mx-auto">

        {/* Dynamic OG / Twitter meta for social sharing */}
        <PageMeta
          title={post.title}
          description={post.excerpt}
          image={post.coverImage}
          url={`/article/${post.slug}`}
          type="article"
        />

        {/* Article Schema — Google rich results */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'NewsArticle',
              headline: post.title,
              description: post.excerpt ?? '',
              image: post.coverImage ? [post.coverImage] : [],
              datePublished: post.createdAt,
              dateModified: post.updatedAt ?? post.createdAt,
              author: {
                '@type': 'Person',
                name: post.author?.name ?? 'SoroKwuGana',
              },
              publisher: {
                '@type': 'Organization',
                name: 'SoroKwuGana',
                logo: {
                  '@type': 'ImageObject',
                  url: 'https://sorokwugana.com.ng/logo-icon.svg',
                },
              },
              mainEntityOfPage: {
                '@type': 'WebPage',
                '@id': `https://sorokwugana.com.ng/article/${post.slug}`,
              },
            }),
          }}
        />

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-400 mb-6 flex-wrap">
          <Link to="/" className="hover:text-[#6C63FF] transition-colors">Home</Link>
          <span>/</span>
          {category && (
            <>
              <CategoryBadge name={category.name} slug={category.slug} parent={category.parent} size="sm" />
              <span>/</span>
            </>
          )}
          <span className="text-gray-600 line-clamp-1">{post.title}</span>
        </nav>

        {/* Title */}
        <h1 className="font-display font-black text-3xl sm:text-4xl text-gray-900 dark:text-white leading-tight mb-4">
          {post.title}
        </h1>

        {/* Meta */}
        <div className="flex items-center flex-wrap gap-3 mb-8 text-sm text-gray-500">
          {post.author && (
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#6C63FF] to-[#FF4D6D] flex items-center justify-center">
                <span className="text-white font-black text-xs">{post.author.name.charAt(0)}</span>
              </div>
              <span className="font-semibold text-gray-700">{post.author.name}</span>
            </div>
          )}
          <span className="text-gray-300">·</span>
          <span>{formatDate(post.createdAt)}</span>
          {post.readTime && (
            <>
              <span className="text-gray-300">·</span>
              <span>{post.readTime} min read</span>
            </>
          )}
          {post.views != null && (
            <>
              <span className="text-gray-300">·</span>
              <span>{post.views.toLocaleString()} views</span>
            </>
          )}
        </div>

        {/* Cover image */}
        {post.coverImage && (
          <div className="rounded-2xl overflow-hidden mb-8" style={{ aspectRatio: '16/9' }}>
            <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
          </div>
        )}

        {/* Video embed — extracted from content or videoUrl field */}
        <VideoEmbed content={post.content ?? ''} />

        {/* Content */}
        <article
          className="prose prose-xl max-w-none dark:prose-invert
            prose-headings:font-black prose-headings:text-gray-900 dark:prose-headings:text-white
            prose-p:text-gray-800 dark:prose-p:text-gray-200
            prose-p:leading-relaxed prose-p:text-lg
            prose-a:text-[#6C63FF] prose-a:no-underline hover:prose-a:underline
            prose-img:rounded-2xl prose-img:shadow-lg
            prose-strong:text-gray-900 dark:prose-strong:text-white
            prose-li:text-gray-800 dark:prose-li:text-gray-200
            prose-li:text-lg
            mb-12"
          dangerouslySetInnerHTML={{ __html: formatContent(cleanContent(post.content ?? '')) }}
        />

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-12 pb-8 border-b border-gray-100">
            {(post.tags as Array<{ name?: string } | string>).map((tag, i) => (
              <span key={i} className="text-xs font-semibold bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full">
                #{typeof tag === 'string' ? tag : tag.name}
              </span>
            ))}
          </div>
        )}

        {/* Comments */}
        <section className="mb-16">
          <h2 className="text-xl font-black text-gray-900 mb-6">Comments ({comments.length})</h2>

          {submitted ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-5 py-4 mb-6">
              <p className="text-sm font-semibold text-emerald-800">✅ Comment submitted! It will appear after moderation.</p>
            </div>
          ) : (
            <form onSubmit={e => { e.preventDefault(); commentMutation.mutate(); }}
              className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-5 mb-8 space-y-3">
              <h3 className="text-sm font-black text-gray-900 dark:text-white">Leave a comment</h3>
              <input value={guestName} onChange={e => setGuestName(e.target.value)} placeholder="Your name" required
                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C63FF]" />
              <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Share your thoughts…" required rows={3}
                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C63FF] resize-none" />
              {commentMutation.isError && (
                <p className="text-xs text-red-500">Failed to post. Please try again.</p>
              )}
              <button type="submit" disabled={commentMutation.isPending} className="btn-primary text-sm py-2.5 px-6">
                {commentMutation.isPending ? 'Posting…' : 'Post Comment'}
              </button>
            </form>
          )}

          <div className="space-y-4">
            {comments.map(c => (
              <div key={c._id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-black text-gray-900 dark:text-white">{authorName(c)}</span>
                  <span className="text-xs text-gray-400">{formatDate(c.createdAt)}</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{c.content}</p>
              </div>
            ))}
            {comments.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-6">No comments yet. Be the first!</p>
            )}
          </div>
        </section>

        {/* Related */}
        {related.length > 0 && (
          <section>
            <h2 className="text-xl font-black text-gray-900 dark:text-white mb-6">Related Stories</h2>
            <div className="grid sm:grid-cols-3 gap-5">
              {related.map(p => <ArticleCard key={p._id} post={p} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
