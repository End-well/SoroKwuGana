import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getPosts, getTrendingPosts } from '../lib/api';
import ArticleCard from '../components/ui/ArticleCard';
import SkeletonCard, { SkeletonList } from '../components/ui/SkeletonCard';
import NewsletterWidget from '../components/ui/NewsletterWidget';
import type { Post } from '../types';

export default function Home() {
  const { data: latest, isLoading: latestLoading } = useQuery({
    queryKey: ['posts', 'latest'],
    queryFn: () => getPosts({ limit: 9, sort: 'newest', status: 'published' }),
  });

  const { data: trendingData, isLoading: trendingLoading } = useQuery({
    queryKey: ['posts', 'trending'],
    queryFn: getTrendingPosts,
  });

  const posts: Post[] = latest?.posts ?? [];
  const trending: Post[] = trendingData?.posts ?? trendingData ?? [];
  const featured = posts[0];
  const rest = posts.slice(1, 7);

  return (
    <div>
      {/* ── Hero ── */}
      <section className="max-w-screen-xl mx-auto px-4 pt-8 pb-6">
        {latestLoading ? (
          <div className="animate-pulse aspect-[16/8] bg-gray-200 rounded-3xl" />
        ) : featured ? (
          <ArticleCard post={featured} variant="featured" />
        ) : null}
      </section>

      {/* ── Latest articles ── */}
      <section className="max-w-screen-xl mx-auto px-4 pb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-black text-gray-900">Latest Stories</h2>
          <Link to="/trending" className="text-sm font-semibold text-[#6C63FF] hover:underline">See all →</Link>
        </div>
        {latestLoading ? (
          <SkeletonList count={6} />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {rest.map(p => <ArticleCard key={p._id} post={p} />)}
          </div>
        )}
      </section>

      {/* ── Trending sidebar strip ── */}
      {(trendingLoading || trending.length > 0) && (
        <section className="bg-gray-50 dark:bg-gray-900 py-12">
          <div className="max-w-screen-xl mx-auto px-4">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl">🔥</span>
              <h2 className="text-xl font-black text-gray-900 dark:text-white">Trending Now</h2>
            </div>
            {trendingLoading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {trending.slice(0, 4).map((p: Post) => (
                  <ArticleCard key={p._id} post={p} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Category quick links ── */}
      <section className="max-w-screen-xl mx-auto px-4 py-12">
        <h2 className="text-xl font-black text-gray-900 dark:text-white mb-6">Browse by Category</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { name: 'Movies',    href: '/entertainment/movies',    emoji: '🎬', color: 'from-violet-500 to-purple-600' },
            { name: 'Music',     href: '/entertainment/music',     emoji: '🎵', color: 'from-pink-500 to-rose-600' },
            { name: 'Celebrity', href: '/entertainment/celebrity', emoji: '⭐', color: 'from-amber-400 to-orange-500' },
            { name: 'Fashion',   href: '/lifestyle/fashion',       emoji: '👗', color: 'from-fuchsia-500 to-pink-600' },
            { name: 'Beauty',    href: '/lifestyle/beauty',        emoji: '💄', color: 'from-rose-400 to-pink-500' },
            { name: 'Health',    href: '/lifestyle/health',        emoji: '💪', color: 'from-emerald-500 to-teal-600' },
            { name: 'Travel',    href: '/lifestyle/travel',        emoji: '✈️', color: 'from-sky-500 to-blue-600' },
            { name: 'Food',      href: '/lifestyle/food',          emoji: '🍲', color: 'from-orange-400 to-amber-500' },
            { name: 'TV Shows',  href: '/entertainment/tv-shows',  emoji: '📺', color: 'from-indigo-500 to-violet-600' },
            { name: 'Trending',  href: '/trending',                emoji: '🔥', color: 'from-red-500 to-orange-500' },
          ].map(cat => (
            <Link
              key={cat.href}
              to={cat.href}
              className={`bg-gradient-to-br ${cat.color} rounded-2xl p-4 flex flex-col items-center gap-2 text-white hover:scale-105 hover:shadow-lg transition-all duration-200`}
            >
              <span className="text-2xl">{cat.emoji}</span>
              <span className="text-sm font-black">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Newsletter ── */}
      <section className="max-w-screen-xl mx-auto px-4 pb-16">
        <NewsletterWidget />
      </section>
    </div>
  );
}
