import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getReviews } from '../lib/api';
import { formatDate } from '../lib/utils';

interface Review {
  _id: string;
  post: { _id: string; title: string; slug: string; coverImage?: string; category?: { name: string } };
  author: string;
  rating: number;
  content: string;
  createdAt: string;
}

function Stars({ n }: { n: number }) {
  return (
    <span className="text-amber-400">
      {'★'.repeat(Math.min(5, Math.max(0, n)))}
      {'☆'.repeat(Math.max(0, 5 - n))}
    </span>
  );
}

export default function Reviews() {
  const { data, isLoading } = useQuery({
    queryKey: ['reviews'],
    queryFn: () => getReviews({ limit: 30, sort: 'newest' }),
  });

  const reviews: Review[] = data?.reviews ?? data ?? [];

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
          <span>⭐</span> Reader Reviews
        </h1>
        <p className="text-gray-500 mt-1">What our community is saying about the latest stories.</p>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse space-y-3">
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-100 rounded w-1/2" />
              <div className="h-3 bg-gray-100 rounded w-full" />
              <div className="h-3 bg-gray-100 rounded w-5/6" />
            </div>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <p className="text-center text-gray-400 py-24 text-lg">No reviews yet.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {reviews.map(r => (
            <div key={r._id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 hover:shadow-md transition-shadow">
              {/* Stars */}
              <div className="flex items-center gap-2 mb-3">
                <Stars n={r.rating} />
                <span className="text-xs font-bold text-gray-500">{r.rating}/5</span>
              </div>
              {/* Content */}
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed line-clamp-3 mb-4">
                "{r.content}"
              </p>
              {/* Author + post */}
              <div className="flex items-start justify-between gap-2 mt-auto">
                <div>
                  <p className="text-xs font-black text-gray-900 dark:text-white">{r.author}</p>
                  <p className="text-xs text-gray-400">{formatDate(r.createdAt)}</p>
                </div>
                {r.post?.slug && (
                  <Link
                    to={`/article/${r.post.slug}`}
                    className="text-xs font-semibold text-[#6C63FF] hover:underline line-clamp-1 max-w-[120px] text-right"
                  >
                    {r.post.title}
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
