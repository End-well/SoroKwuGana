import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPostBySlug, getCommentsByPost, submitComment } from '../lib/api';
import ArticleCard from '../components/ui/ArticleCard';
import CategoryBadge from '../components/ui/CategoryBadge';
import { formatDate } from '../lib/utils';
import type { Post, Comment } from '../types';

export default function Article() {
  const { slug } = useParams<{ slug: string }>();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['post', slug],
    queryFn: () => getPostBySlug(slug!),
    enabled: !!slug,
  });

  const { data: commentsData } = useQuery({
    queryKey: ['comments', post?._id],
    queryFn: () => getCommentsByPost(post!._id),
    enabled: !!post?._id,
  });

  // API returns the post directly (not wrapped in { post: ... })
  const post: Post | undefined = data?.post ?? (data?._id ? data : undefined);
  const related: Post[] = data?.related ?? [];
  const comments: Comment[] = commentsData?.comments ?? [];

  // Comment form
  const [author, setAuthor] = useState('');
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const commentMutation = useMutation({
    mutationFn: () => submitComment({ post: post!._id, author, content, rating: rating || undefined }),
    onSuccess: () => {
      setSubmitted(true);
      setAuthor(''); setContent(''); setRating(0);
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

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-10">
      <div className="max-w-3xl mx-auto">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-400 mb-6">
          <Link to="/" className="hover:text-[#6C63FF] transition-colors">Home</Link>
          <span>/</span>
          {post.category && (
            <>
              <CategoryBadge name={post.category.name} slug={post.category.slug} parent={post.category.parent} size="sm" />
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
          <span>·</span>
          <span>{formatDate(post.createdAt)}</span>
          {post.readTime && (
            <>
              <span>·</span>
              <span>{post.readTime} min read</span>
            </>
          )}
          {post.views != null && (
            <>
              <span>·</span>
              <span>{post.views.toLocaleString()} views</span>
            </>
          )}
        </div>

        {/* Cover image */}
        {post.coverImage && (
          <div className="rounded-3xl overflow-hidden aspect-[16/9] mb-8">
            <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
          </div>
        )}

        {/* TikTok embed */}
        {post.tiktokUrl && (
          <div className="mb-8 flex justify-center">
            <div className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
              <iframe
                src={post.tiktokUrl.replace('tiktok.com/@', 'tiktok.com/embed/').replace('/video/', '/')}
                width="325"
                height="740"
                allow="encrypted-media"
                allowFullScreen
                className="rounded-2xl"
              />
            </div>
          </div>
        )}

        {/* Content */}
        <article
          className="prose prose-lg max-w-none dark:prose-invert prose-headings:font-black prose-a:text-[#6C63FF] prose-img:rounded-2xl mb-12"
          dangerouslySetInnerHTML={{ __html: post.content ?? '' }}
        />

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-12 pb-8 border-b border-gray-100">
            {post.tags.map(tag => (
              <span key={tag} className="text-xs font-semibold bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Comments section */}
        <section className="mb-16">
          <h2 className="text-xl font-black text-gray-900 mb-6">
            Comments ({comments.length})
          </h2>

          {/* Comment form */}
          {submitted ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-5 py-4 mb-6">
              <p className="text-sm font-semibold text-emerald-800">✅ Comment submitted! It will appear after moderation.</p>
            </div>
          ) : (
            <form
              onSubmit={e => { e.preventDefault(); commentMutation.mutate(); }}
              className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-5 mb-8 space-y-3"
            >
              <h3 className="text-sm font-black text-gray-900 dark:text-white mb-1">Leave a comment</h3>

              {/* Star rating */}
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map(n => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className={`text-xl transition-transform hover:scale-110 ${n <= rating ? 'text-amber-400' : 'text-gray-300'}`}
                  >★</button>
                ))}
                {rating > 0 && (
                  <button type="button" onClick={() => setRating(0)} className="ml-2 text-xs text-gray-400 hover:text-red-500">clear</button>
                )}
              </div>

              <input
                value={author}
                onChange={e => setAuthor(e.target.value)}
                placeholder="Your name"
                required
                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C63FF]"
              />
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="Share your thoughts…"
                required
                rows={3}
                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C63FF] resize-none"
              />
              <button
                type="submit"
                disabled={commentMutation.isPending}
                className="btn-primary text-sm py-2.5 px-6"
              >
                {commentMutation.isPending ? 'Posting…' : 'Post Comment'}
              </button>
            </form>
          )}

          {/* Comments list */}
          <div className="space-y-4">
            {comments.map(c => (
              <div key={c._id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-black text-gray-900 dark:text-white">{c.author}</span>
                  {c.rating && (
                    <span className="text-xs text-amber-400">{'★'.repeat(c.rating)}{'☆'.repeat(5 - c.rating)}</span>
                  )}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{c.content}</p>
                <p className="text-xs text-gray-400 mt-2">{formatDate(c.createdAt)}</p>
              </div>
            ))}
            {comments.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-6">No comments yet. Be the first!</p>
            )}
          </div>
        </section>

        {/* Related articles */}
        {related.length > 0 && (
          <section>
            <h2 className="text-xl font-black text-gray-900 dark:text-white mb-6">Related Stories</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {related.map(p => <ArticleCard key={p._id} post={p} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
