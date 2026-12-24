import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getPosts } from '../lib/api';
import ArticleCard from '../components/ui/ArticleCard';
import { SkeletonList } from '../components/ui/SkeletonCard';
import NewsletterWidget from '../components/ui/NewsletterWidget';
import PageMeta from '../../components/PageMeta';
import type { Post } from '../types';

const CATEGORIES = [
  { name: 'Movies',    href: '/entertainment/movies',    emoji: '🎬', color: 'from-violet-600 to-purple-700', light: 'from-violet-50 to-purple-50' },
  { name: 'Music',     href: '/entertainment/music',     emoji: '🎵', color: 'from-pink-600 to-rose-700',   light: 'from-pink-50 to-rose-50' },
  { name: 'Celebrity', href: '/entertainment/celebrity', emoji: '⭐', color: 'from-amber-500 to-orange-600', light: 'from-amber-50 to-orange-50' },
  { name: 'Fashion',   href: '/lifestyle/fashion',       emoji: '👗', color: 'from-fuchsia-600 to-pink-700', light: 'from-fuchsia-50 to-pink-50' },
  { name: 'Beauty',    href: '/lifestyle/beauty',        emoji: '💄', color: 'from-rose-500 to-pink-600',   light: 'from-rose-50 to-pink-50' },
  { name: 'Health',    href: '/lifestyle/health',        emoji: '💪', color: 'from-emerald-600 to-teal-700', light: 'from-emerald-50 to-teal-50' },
  { name: 'Travel',    href: '/lifestyle/travel',        emoji: '✈️', color: 'from-sky-600 to-blue-700',    light: 'from-sky-50 to-blue-50' },
  { name: 'Food',      href: '/lifestyle/food',          emoji: '🍲', color: 'from-orange-500 to-amber-600', light: 'from-orange-50 to-amber-50' },
  { name: 'TV Shows',  href: '/entertainment/tv-shows',  emoji: '📺', color: 'from-indigo-600 to-violet-700', light: 'from-indigo-50 to-violet-50' },
];

function FeaturedHero({ post }: { post: Post }) {
  const cat = post.category as { name: string; slug: string; parent?: string } | undefined;
  return (
    <Link to={`/article/${post.slug}`} className="group relative block overflow-hidden rounded-3xl bg-gray-900">
      <div className="aspect-[21/9] sm:aspect-[21/9] md:aspect-[21/8]">
        {post.coverImage ? (
          <img src={post.coverImage} alt={post.title}
            className="w-full h-full object-cover opacity-80 group-hover:opacity-70 group-hover:scale-105 transition-all duration-700" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#1a1040] to-[#2d1b69]" />
        )}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10">
        {cat && (
          <span className="inline-flex self-start items-center gap-1.5 bg-[#FF4D6D] text-white text-xs font-black px-3 py-1.5 rounded-full mb-4 uppercase tracking-wide shadow-lg">
            {cat.name}
          </span>
        )}
        <h1 className="font-display font-black text-2xl sm:text-4xl md:text-5xl text-white leading-tight mb-3 group-hover:text-purple-200 transition-colors max-w-4xl">
          {post.title}
        </h1>
        {post.excerpt && (
          <p className="text-sm sm:text-base text-white/70 max-w-2xl line-clamp-2 mb-4 hidden sm:block">
            {post.excerpt}
          </p>
        )}
        <div className="flex items-center gap-4 text-xs text-white/50">
          {post.author && <span className="font-semibold text-white/70">{post.author.name}</span>}
          <span>{new Date(post.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</span>
          {post.views != null && <span>{post.views.toLocaleString()} views</span>}
        </div>
      </div>
      {/* Read more pill */}
      <div className="absolute top-6 right-6 bg-white/15 backdrop-blur-sm border border-white/20 text-white text-xs font-bold px-4 py-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-1 group-hover:translate-y-0">
        Read Story →
      </div>
    </Link>
  );
}

function SectionHeader({ title, emoji, href, linkLabel = 'See all' }: { title: string; emoji: string; href: string; linkLabel?: string }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-2.5">
        <span className="text-2xl">{emoji}</span>
        <h2 className="text-xl font-black text-gray-900 dark:text-white">{title}</h2>
      </div>
      <Link to={href} className="text-sm font-semibold text-[#6C63FF] hover:text-[#FF4D6D] transition-colors flex items-center gap-1">
        {linkLabel}
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
        </svg>
      </Link>
    </div>
  );
}

export default function Home() {
  const { data: latestData, isLoading: latestLoading } = useQuery({
    queryKey: ['posts', 'latest'],
    queryFn: () => getPosts({ limit: 10 }),
  });

  const { data: entertainmentData, isLoading: entLoading } = useQuery({
    queryKey: ['posts', 'category', 'movies'],
    queryFn: () => getPosts({ category: 'movies', limit: 4 }),
  });

  const { data: lifestyleData, isLoading: lifeLoading } = useQuery({
    queryKey: ['posts', 'category', 'fashion'],
    queryFn: () => getPosts({ category: 'fashion', limit: 4 }),
  });

  const posts: Post[] = latestData?.posts ?? [];
  const entPosts: Post[] = entertainmentData?.posts ?? [];
  const lifePosts: Post[] = lifestyleData?.posts ?? [];

  const featured = posts[0];
  const secondary = posts.slice(1, 4);
  const latest = posts.slice(4, 10);

  return (
    <div className="bg-white dark:bg-gray-950 min-h-screen">
      <PageMeta />

      {/* Organization schema for Google */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'NewsMediaOrganization',
        name: 'SoroKwuGana',
        url: 'https://sorokwugana.com.ng',
        logo: 'https://sorokwugana.com.ng/logo-icon.svg',
        description: "Nigeria's freshest voice for entertainment, celebrity news, Nollywood, Afrobeats, fashion, beauty, and lifestyle.",
        sameAs: [
          'https://x.com/SoroKwuGan1l',
          'https://instagram.com/sorokwugana',
        ],
        address: { '@type': 'PostalAddress', addressCountry: 'NG' },
      })}} />

      {/* ── Hero Banner ── */}
      <div className="bg-gradient-to-br from-[#1a1040] via-[#2d1b69] to-[#1a1040] px-4 pt-8 pb-10 text-center relative overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-[#F9C87A]/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -right-10 w-40 h-40 rounded-full bg-[#E8566A]/10 blur-3xl pointer-events-none" />

        <div className="relative">
          {/* Logo */}
          <div className="flex justify-center mb-3">
            <img src="/logo-icon.svg" alt="SoroKwuGana" className="w-14 h-14 drop-shadow-xl" />
          </div>

          {/* Brand name */}
          <h1 className="font-black text-2xl sm:text-3xl text-white mb-2 tracking-wide"
            style={{ fontFamily: "'Arial Black', Arial, sans-serif", letterSpacing: '2px' }}>
            SORO<span style={{ color: '#F9C87A' }}>KWU</span><span style={{ color: '#E8566A' }}>GANA</span>
          </h1>

          {/* Tagline */}
          <p className="text-white/60 text-sm sm:text-base max-w-xs mx-auto leading-relaxed">
            Entertainment &amp; lifestyle news — everything Nigerian, all in one place.
          </p>

          {/* Stats pills */}
          <div className="flex items-center justify-center gap-3 mt-5 flex-wrap">
            {[
              { emoji: '🎬', label: 'Entertainment' },
              { emoji: '⭐', label: 'Celebrity' },
              { emoji: '🎵', label: 'Music' },
              { emoji: '👗', label: 'Lifestyle' },
            ].map(item => (
              <span key={item.label}
                className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 text-white/80 text-xs font-semibold px-3 py-1.5 rounded-full">
                <span>{item.emoji}</span>
                <span>{item.label}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Hero Section ── */}
      <section className="max-w-screen-xl mx-auto px-4 pt-6 pb-10">
        {latestLoading ? (
          <div className="animate-pulse aspect-[21/9] bg-gray-200 dark:bg-gray-800 rounded-3xl" />
        ) : featured ? (
          <FeaturedHero post={featured} />
        ) : null}

        {/* Secondary grid below hero */}
        {!latestLoading && secondary.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            {secondary.map(p => <ArticleCard key={p._id} post={p} />)}
          </div>
        )}
      </section>

      {/* ── Category Quick Nav ── */}
      <section className="bg-gray-50 dark:bg-gray-900 py-8 border-y border-gray-100 dark:border-gray-800">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {CATEGORIES.map(cat => (
              <Link key={cat.href} to={cat.href}
                className={`flex-shrink-0 flex items-center gap-2 bg-gradient-to-r ${cat.color} text-white text-sm font-bold px-5 py-2.5 rounded-full hover:opacity-90 hover:scale-105 transition-all duration-200 shadow-sm`}>
                <span>{cat.emoji}</span>
                <span>{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Latest Stories ── */}
      <section className="max-w-screen-xl mx-auto px-4 py-12">
        <SectionHeader title="Latest Stories" emoji="📰" href="/trending" />
        {latestLoading ? (
          <SkeletonList count={6} />
        ) : latest.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {latest.map(p => <ArticleCard key={p._id} post={p} />)}
          </div>
        ) : (
          <p className="text-gray-400 text-center py-12">No stories yet — check back soon!</p>
        )}
      </section>

      {/* ── Entertainment strip ── */}
      {(entLoading || entPosts.length > 0) && (
        <section className="bg-gradient-to-br from-[#1a1040]/5 to-[#6C63FF]/5 dark:from-[#1a1040] dark:to-[#1a1040] py-12 border-y border-purple-100 dark:border-gray-800">
          <div className="max-w-screen-xl mx-auto px-4">
            <SectionHeader title="Entertainment" emoji="🎬" href="/entertainment/movies" linkLabel="More Movies" />
            {entLoading ? (
              <SkeletonList count={4} />
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {entPosts.map(p => <ArticleCard key={p._id} post={p} />)}
              </div>
            )}
            {/* Sub-category links */}
            <div className="flex flex-wrap gap-2 mt-6">
              {[
                { label: 'TV Shows', href: '/entertainment/tv-shows' },
                { label: 'Music', href: '/entertainment/music' },
                { label: 'Celebrity', href: '/entertainment/celebrity' },
              ].map(c => (
                <Link key={c.href} to={c.href}
                  className="text-sm font-semibold text-[#6C63FF] bg-[#6C63FF]/8 hover:bg-[#6C63FF]/15 px-4 py-2 rounded-full transition-colors">
                  {c.label} →
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Lifestyle strip ── */}
      {(lifeLoading || lifePosts.length > 0) && (
        <section className="max-w-screen-xl mx-auto px-4 py-12">
          <SectionHeader title="Lifestyle" emoji="✨" href="/lifestyle/fashion" linkLabel="More Fashion" />
          {lifeLoading ? (
            <SkeletonList count={4} />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {lifePosts.map(p => <ArticleCard key={p._id} post={p} />)}
            </div>
          )}
          <div className="flex flex-wrap gap-2 mt-6">
            {[
              { label: 'Beauty', href: '/lifestyle/beauty' },
              { label: 'Health', href: '/lifestyle/health' },
              { label: 'Travel', href: '/lifestyle/travel' },
              { label: 'Food', href: '/lifestyle/food' },
            ].map(c => (
              <Link key={c.href} to={c.href}
                className="text-sm font-semibold text-[#FF4D6D] bg-[#FF4D6D]/8 hover:bg-[#FF4D6D]/15 px-4 py-2 rounded-full transition-colors">
                {c.label} →
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Newsletter ── */}
      <section className="max-w-screen-xl mx-auto px-4 pb-16">
        <NewsletterWidget />
      </section>
    </div>
  );
}
