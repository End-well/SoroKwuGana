import { Link } from 'react-router-dom';
import type { Post } from '../../types';
import { formatDate, truncate } from '../../lib/utils';

interface Props {
  post: Post;
  variant?: 'default' | 'featured' | 'compact';
}

export default function ArticleCard({ post, variant = 'default' }: Props) {
  const href = `/article/${post.slug}`;

  if (variant === 'featured') {
    return (
      <Link to={href} className="group relative overflow-hidden rounded-3xl block w-full" style={{ aspectRatio: '16/9' }}>
        <div className="absolute inset-0">
          {post.coverImage ? (
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#6C63FF] to-[#FF4D6D]" />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
          {post.category && (
            <span className="inline-block bg-[#FF4D6D] text-white text-xs font-bold px-3 py-1 rounded-full mb-3 uppercase tracking-wide">
              {post.category.name}
            </span>
          )}
          <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white leading-tight group-hover:text-purple-200 transition-colors line-clamp-2 max-w-3xl">
            {post.title}
          </h2>
          {post.excerpt && (
            <p className="text-sm text-white/70 mt-2 line-clamp-2 max-w-2xl hidden sm:block">
              {post.excerpt}
            </p>
          )}
          <p className="text-xs text-white/50 mt-3">{formatDate(post.createdAt)}</p>
        </div>
      </Link>
    );
  }

  if (variant === 'compact') {
    return (
      <Link to={href} className="group flex gap-3 items-start">
        <div className="flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden bg-gradient-to-br from-purple-100 to-pink-100">
          {post.coverImage && (
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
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

  // Default card
  return (
    <Link to={href} className="group card overflow-hidden block hover:-translate-y-0.5 transition-transform duration-200">
      {/* Fixed-height image container — image always fills, never stretches */}
      <div className="relative w-full overflow-hidden bg-gradient-to-br from-purple-100 to-pink-100" style={{ height: '200px' }}>
        {post.coverImage ? (
          <img
            src={post.coverImage}
            alt={post.title}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-4xl opacity-30">📰</span>
          </div>
        )}
        {post.category && (
          <span className="absolute top-3 left-3 bg-[#6C63FF] text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider z-10">
            {post.category.name}
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-black text-gray-900 group-hover:text-[#6C63FF] transition-colors line-clamp-2 leading-snug mb-2 text-sm sm:text-base">
          {post.title}
        </h3>
        {post.excerpt && (
          <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed">
            {truncate(post.excerpt, 100)}
          </p>
        )}
        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-gray-100">
          <span className="text-xs text-gray-400">{formatDate(post.createdAt)}</span>
          {post.views != null && (
            <>
              <span className="text-gray-200">·</span>
              <span className="text-xs text-gray-400">{post.views.toLocaleString()} views</span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}
