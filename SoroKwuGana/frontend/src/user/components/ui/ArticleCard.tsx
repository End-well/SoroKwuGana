import { Link } from 'react-router-dom';
import type { Post } from '../../types';
import { formatDate, truncate } from '../../lib/utils';

interface Props {
  post: Post;
  variant?: 'default' | 'featured' | 'compact';
}

export default function ArticleCard({ post, variant = 'default' }: Props) {
  const href = `/article/${post.slug}`;
  const cat = post.category as { name: string } | undefined;

  if (variant === 'featured') {
    return (
      <Link to={href} className="group relative block overflow-hidden rounded-2xl bg-gray-900 w-full" style={{ aspectRatio: '16/9' }}>
        <div className="absolute inset-0">
          {post.coverImage ? (
            <img src={post.coverImage} alt={post.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-80" loading="lazy" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#1a1040] to-[#2d1b69]" />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
          {cat && (
            <span className="inline-block bg-[#FF4D6D] text-white text-[10px] font-black px-2.5 py-1 rounded-full mb-2 uppercase tracking-wide">
              {cat.name}
            </span>
          )}
          {/* Title ALWAYS visible */}
          <h2 className="font-black text-white text-base sm:text-2xl leading-tight line-clamp-3">
            {post.title}
          </h2>
          <div className="flex items-center gap-3 mt-2 text-xs text-white/50">
            {post.author && <span className="text-white/70 font-semibold">{post.author.name}</span>}
            <span>{new Date(post.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
            {post.views != null && <span>{post.views.toLocaleString()} views</span>}
          </div>
        </div>
      </Link>
    );
  }

  if (variant === 'compact') {
    return (
      <Link to={href} className="group flex gap-3 items-start">
        <div className="flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden bg-gradient-to-br from-purple-100 to-pink-100">
          {post.coverImage && (
            <img src={post.coverImage} alt={post.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-gray-900 group-hover:text-[#6C63FF] transition-colors line-clamp-2 leading-snug">
            {post.title}
          </h3>
          <p className="text-xs text-gray-400 mt-1">{formatDate(post.createdAt)}</p>
        </div>
      </Link>
    );
  }

  // ── Default card ─────────────────────────────────────────────────────────
  // On mobile: image on top, title + meta always visible below
  // On desktop: image with overlay, title appears on hover too
  return (
    <Link to={href} className="group block bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5">

      {/* Image */}
      <div className="relative overflow-hidden bg-gradient-to-br from-purple-100 to-pink-100" style={{ height: '190px' }}>
        {post.coverImage ? (
          <img src={post.coverImage} alt={post.title}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-5xl opacity-20">📰</span>
          </div>
        )}

        {/* Category badge — always visible */}
        {cat && (
          <span className="absolute top-3 left-3 z-10 bg-[#6C63FF] text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
            {cat.name}
          </span>
        )}

        {/* Dark overlay on hover (desktop) */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
      </div>

      {/* Content — ALWAYS visible below image */}
      <div className="p-3.5">
        {/* Title — always shown, never hidden */}
        <h3 className="font-black text-gray-900 dark:text-white text-sm leading-snug line-clamp-2 mb-2 group-hover:text-[#6C63FF] transition-colors">
          {post.title}
        </h3>

        {/* Excerpt — hidden on mobile to save space, shown on larger screens */}
        {post.excerpt && (
          <p className="hidden sm:block text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed mb-2">
            {truncate(post.excerpt, 90)}
          </p>
        )}

        {/* Meta row */}
        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-gray-100 dark:border-gray-800">
          <span className="text-xs text-gray-400">{formatDate(post.createdAt)}</span>
          <div className="flex items-center gap-1.5">
            {post.views != null && (
              <span className="text-xs text-gray-400">{post.views.toLocaleString()} views</span>
            )}
            {/* Tap indicator on mobile */}
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#6C63FF]/10 text-[#6C63FF] sm:hidden">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
