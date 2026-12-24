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
    <Link to={`/article/${post.slug}`} className="group relative block overflow-hidden rounded-2xl bg-gray-900 w-full">
      {/* Responsive height — taller on mobile, cinematic on desktop */}
      <div className="relative w-full" style={{ height: 'clamp(280px, 56vw, 500px)' }}>
        {post.coverImage ? (
          <img src={post.coverImage} alt={post.title}
            className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
            loading="eager" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#1a1040] to-[#2d1b69]" />
        )}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/10" />
      <div className="absolute inset-0 flex flex-col justify-end p-4 sm:p-8">
        {cat && (
          <span className="inline-flex self-start items-center bg-[#FF4D6D] text-white text-[10px] font-black px-2.5 py-1 rounded-full mb-2.5 uppercase tracking-widest shadow-lg">
            {cat.name}
          </span>
        )}
        <h2 className="font-black text-white leading-tight mb-2"
          style={{ fontSize: 'clamp(18px, 4.5vw, 36px)', lineHeight: 1.2 }}>
          {post.title}
        </h2>
        {post.excerpt && (
          <p className="hidden sm:block text-white/70 text-sm line-clamp-2 max-w-2xl mb-3">
            {post.excerpt}
          </p>
        )}
        <div className="flex items-center gap-3 text-xs text-white/50">
          {post.author && <span className="font-semibold text-white/70">{post.author.name}</span>}
          <span>{new Date(post.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          {post.views != null && <span>{post.views.toLocaleString()} views</span>}
        </div>
      </div>
      {/* Read more pill */}
      <div className="absolute top-3 right-3 bg-white/20 backdrop-blur-sm border border-white/30 text-white text-xs font-bold px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300">
        Read →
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

      {/* ── Hero Banner — mobile first, before all content ── */}
      <div className="bg-gradient-to-br from-[#1a1040] via-[#2d1b69] to-[#1a1040] px-4 py-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #F9C87A 0%, transparent 50%), radial-gradient(circle at 80% 50%, #E8566A 0%, transparent 50%)' }} />

        <div className="relative flex flex-col items-center gap-2">
          {/* Logo + name inline */}
          <div className="flex items-center gap-2.5">
            <img src="/logo-icon.svg" alt="SoroKwuGana" className="w-10 h-10" />
            <span className="font-black text-xl text-white tracking-widest"
              style={{ fontFamily: "'Arial Black', Arial, sans-serif" }}>
              SORO<span style={{ color: '#F9C87A' }}>KWU</span><span style={{ color: '#E8566A' }}>GANA</span>
            </span>
          </div>

          {/* Tagline */}
          <p className="text-white/70 text-sm max-w-[280px] leading-relaxed">
            Entertainment &amp; lifestyle news — everything Nigerian, one place.
          </p>

          {/* Category pills */}
          <div className="flex items-center gap-2 mt-1 flex-wrap justify-center">
            {['🎬 Movies', '⭐ Celebrity', '🎵 Music', '👗 Fashion', '💄 Beauty'].map(item => (
              <span key={item}
                className="text-[11px] font-semibold bg-white/10 text-white/80 px-2.5 py-1 rounded-full border border-white/10">
                {item}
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
