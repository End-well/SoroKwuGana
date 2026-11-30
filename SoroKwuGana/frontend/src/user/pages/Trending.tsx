import { useQuery } from '@tanstack/react-query';
import { getTrendingPosts } from '../lib/api';
import ArticleCard from '../components/ui/ArticleCard';
import { SkeletonList } from '../components/ui/SkeletonCard';
import type { Post } from '../types';

export default function Trending() {
  const { data, isLoading } = useQuery({
    queryKey: ['posts', 'trending'],
    queryFn: getTrendingPosts,
  });

  const posts: Post[] = data?.posts ?? data ?? [];

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-10">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-4xl">🔥</span>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white">Trending</h1>
        </div>
        <p className="text-gray-500">The stories everyone's talking about right now.</p>
      </div>

      {isLoading ? (
        <SkeletonList count={9} />
      ) : posts.length === 0 ? (
        <p className="text-center text-gray-400 py-24 text-lg">No trending stories yet.</p>
      ) : (
        <>
          {/* Featured first */}
          {posts[0] && (
            <div className="mb-8">
              <ArticleCard post={posts[0]} variant="featured" />
            </div>
          )}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.slice(1).map(p => <ArticleCard key={p._id} post={p} />)}
          </div>
        </>
      )}
    </div>
  );
}
