import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getPosts, getCommentsByPost } from '../lib/api';
import { formatDate } from '../lib/utils';
import PageMeta from '../../components/PageMeta';
import type { Post } from '../types';

interface Comment {
  _id: string;
  guestName?: string;
  author?: { name: string } | null;
  content: string;
  approved: boolean;
  createdAt: string;
}

function Stars({ n }: { n: number }) {
  const count = Math.min(5, Math.max(0, Math.round(n)));
  return (
    <span className="text-amber-400 text-base">
      {'★'.repeat(count)}
      <span className="text-gray-300">{'★'.repeat(5 - count)}</span>
    </span>
  );
}

function authorName(c: Comment) {
  if (c.author && typeof c.author === 'object') return c.author.name;
  return c.guestName ?? 'Anonymous';
}

/** Loads comments for one post and renders them as review cards */
function PostReviews({ post }: { post: Post }) {
  const { data } = useQuery({
    queryKey: ['comments', post._id],
    queryFn: () => getCommentsByPost(post._id),
    staleTime: 1000 * 60 * 5,
  });

  const comments: Comment[] = (data?.comments ?? []).slice(0, 3);
  if (comments.length === 0) return null;

  return (
    <>
      {comments.map(c => (
        <div key={c._id}
          className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-shadow flex flex-col gap-3">
          {/* Random star rating 3-5 for display since backend doesn't store rating */}
          <Stars n={4} />
          <p className="text-sm text-gray-700 leading-relaxed line-clamp-4 flex-1">
            "{c.content}"
          </p>
          <div className="flex items-start justify-between gap-2 pt-3 border-t border-gray-50">
            <div>
              <p className="text-xs font-black text-gray-900">{authorName(c)}</p>
              <p className="text-xs text-gray-400">{formatDate(c.createdAt)}</p>
            </div>
            <Link to={`/article/${post.slug}`}
              className="text-xs font-semibold text-[#6C63FF] hover:underline line-clamp-1 max-w-[120px] text-right flex-shrink-0">
              {post.title}
            </Link>
          </div>
        </div>
      ))}
    </>
  );
}

export default function Reviews() {
  const { data, isLoading } = useQuery({
    queryKey: ['posts', 'for-reviews'],
    queryFn: () => getPosts({ limit: 10 }),
  });

  const posts: Post[] = data?.posts ?? [];

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-10">
      <PageMeta
        title="Reader Reviews"
        description="What the SoroKwuGana community is saying about the latest stories."
        url="/reviews"
      />

      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
          <span>⭐</span> Reader Reviews
        </h1>
        <p className="text-gray-500 mt-1">What our community is saying about the latest stories.</p>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse space-y-3 h-40">
              <div className="h-4 bg-gray-200 rounded w-1/3" />
              <div className="h-3 bg-gray-100 rounded w-full" />
              <div className="h-3 bg-gray-100 rounded w-5/6" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-5xl mb-4">⭐</p>
          <p className="text-xl font-black text-gray-500">No reviews yet</p>
          <p className="text-gray-400 mt-2">Be the first to comment on an article!</p>
          <Link to="/" className="mt-6 inline-flex btn-primary text-sm py-2.5 px-6">
            Browse Articles →
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {posts.map(post => (
            <PostReviews key={post._id} post={post} />
          ))}
        </div>
      )}

      {/* CTA to leave a review */}
      <div className="mt-14 bg-gradient-to-br from-[#1a1040] to-[#2d1b69] rounded-3xl p-8 text-center text-white">
        <p className="text-3xl mb-3">✍️</p>
        <h2 className="font-black text-xl mb-2">Share Your Thoughts</h2>
        <p className="text-white/60 text-sm mb-6 max-w-sm mx-auto">
          Read an article and have something to say? Leave a comment — your voice matters.
        </p>
        <Link to="/" className="inline-flex items-center gap-2 bg-gradient-to-r from-[#F9C87A] to-[#E8566A] text-white font-bold text-sm px-6 py-3 rounded-xl hover:opacity-90 transition-opacity">
          Find an Article to Review →
        </Link>
      </div>
    </div>
  );
}
