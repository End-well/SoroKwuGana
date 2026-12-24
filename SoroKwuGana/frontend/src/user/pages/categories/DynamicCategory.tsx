/**
 * DynamicCategory — renders any category page by slug.
 * Handles routes like /entertainment/:slug, /lifestyle/:slug, /:parent/:slug
 * This means any category the admin creates instantly gets a working page.
 */
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getPostsByCategory, getCategories } from '../../lib/api';
import ArticleCard from '../../components/ui/ArticleCard';
import { SkeletonList } from '../../components/ui/SkeletonCard';
import NewsletterWidget from '../../components/ui/NewsletterWidget';
import PageMeta from '../../../components/PageMeta';
import type { Post } from '../../types';

interface Props {
  parent?: string; // optional override from hardcoded route
}

interface Category {
  _id: string;
  name: string;
  slug: string;
  parent?: string;
  icon?: string;
  description?: string;
}

// Emoji fallback map
const EMOJI_MAP: Record<string, string> = {
  movies: '🎬', 'tv-shows': '📺', music: '🎵', celebrity: '⭐',
  fashion: '👗', beauty: '💄', health: '💪', travel: '✈️', food: '🍲',
  'social-media': '📱', sports: '⚽', politics: '🏛️', tech: '💻',
  business: '💼', education: '🎓', gaming: '🎮', lifestyle: '✨',
  news: '📰', reviews: '⭐',
};

export default function DynamicCategory({ parent: parentProp }: Props) {
  const { slug, parent: parentParam } = useParams<{ slug?: string; parent?: string }>();
  const categorySlug = slug ?? '';
  const parentGroup = parentProp ?? parentParam ?? '';

  // Load all categories to find the current one's details
  const { data: catData } = useQuery({
    queryKey: ['nav-categories'],
    queryFn: () => getCategories(),
    staleTime: 1000 * 60 * 10,
  });

  const allCats: Category[] = Array.isArray(catData) ? catData : (catData?.categories ?? []);
  const currentCat = allCats.find(c => c.slug === categorySlug);

  const categoryName = currentCat?.name ?? categorySlug
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  const emoji = currentCat?.icon ?? EMOJI_MAP[categorySlug] ?? '📂';
  const description = currentCat?.description ??
    `All the latest ${categoryName.toLowerCase()} stories, news and updates from Nigeria.`;

  // Load posts for this category
  const { data, isLoading } = useQuery({
    queryKey: ['posts', 'category', categorySlug],
    queryFn: () => getPostsByCategory(categorySlug, { limit: 18 }),
    enabled: !!categorySlug,
  });

  const posts: Post[] = data?.posts ?? [];

  // 404 if category doesn't exist in DB and no posts found (after loading)
  if (!isLoading && posts.length === 0 && !currentCat) {
    return (
      <div className="max-w-screen-md mx-auto px-4 py-24 text-center">
        <p className="text-5xl mb-4">📂</p>
        <h2 className="text-2xl font-black text-gray-900 mb-2">Category Not Found</h2>
        <p className="text-gray-500 mb-6">
          The category <strong>"{categorySlug}"</strong> doesn't exist yet or has no published articles.
        </p>
        <Link to="/" className="btn-primary inline-flex">← Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-10">
      <PageMeta
        title={categoryName}
        description={description}
        url={`/${parentGroup}/${categorySlug}`}
      />

      {/* Page header */}
      <div className="mb-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-400 mb-3 flex-wrap">
          <Link to="/" className="hover:text-[#6C63FF] transition-colors">Home</Link>
          <span>/</span>
          {parentGroup && (
            <>
              <span className="capitalize text-gray-500">{parentGroup}</span>
              <span>/</span>
            </>
          )}
          <span className="text-gray-700 font-semibold">{categoryName}</span>
        </nav>

        <div className="flex items-center gap-3 mb-2">
          <span className="text-4xl">{emoji}</span>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white">{categoryName}</h1>
        </div>
        <p className="text-gray-500 max-w-2xl">{description}</p>
      </div>

      {isLoading ? (
        <SkeletonList count={9} />
      ) : posts.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-5xl mb-4">{emoji}</p>
          <p className="text-xl font-black text-gray-500">No {categoryName} articles yet</p>
          <p className="text-gray-400 mt-2">Check back soon — fresh content is on the way!</p>
          <Link to="/" className="mt-6 inline-flex btn-primary text-sm">← Browse other stories</Link>
        </div>
      ) : (
        <>
          {/* Featured first article */}
          {posts[0] && (
            <div className="mb-8">
              <ArticleCard post={posts[0]} variant="featured" />
            </div>
          )}
          {/* Rest in grid */}
          {posts.length > 1 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.slice(1).map(p => <ArticleCard key={p._id} post={p} />)}
            </div>
          )}
        </>
      )}

      <div className="mt-16">
        <NewsletterWidget />
      </div>
    </div>
  );
}
