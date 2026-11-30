import { useQuery } from '@tanstack/react-query';
import { getPostsByCategory } from '../../lib/api';
import ArticleCard from '../../components/ui/ArticleCard';
import { SkeletonList } from '../../components/ui/SkeletonCard';
import NewsletterWidget from '../../components/ui/NewsletterWidget';
import type { Post } from '../../types';

interface Props {
  slug: string;
  name: string;
  emoji: string;
  parent: 'entertainment' | 'lifestyle';
  description?: string;
}

const DESCRIPTIONS: Record<string, string> = {
  movies:    'The latest Nollywood blockbusters, Hollywood hits, and everything in between.',
  'tv-shows':'Your favourite Nigerian and international series, reviews and episode guides.',
  music:     'Afrobeats, Afropop, highlife and all the sounds shaping Nigerian culture.',
  celebrity: 'Celebrity news, gossip, red-carpet moments and social media buzz.',
  fashion:   'Nigerian street style, designer looks, and fashion inspiration for every occasion.',
  beauty:    'Skincare routines, makeup tutorials, and beauty tips for melanin-rich skin.',
  health:    'Wellness, fitness, nutrition and mental health advice for modern Nigerians.',
  travel:    'Dream destinations, travel tips, and hidden gems across Nigeria and beyond.',
  food:      'Recipes, restaurant reviews, and all the delicious Nigerian cuisine you love.',
};

export default function CategoryPage({ slug, name, emoji, description }: Props) {
  const desc = description ?? DESCRIPTIONS[slug] ?? `All the best ${name.toLowerCase()} content.`;

  const { data, isLoading } = useQuery({
    queryKey: ['posts', 'category', slug],
    queryFn: () => getPostsByCategory(slug, { limit: 18, status: 'published' }),
  });

  const posts: Post[] = data?.posts ?? [];

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-10">
      {/* Page header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-4xl">{emoji}</span>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white">{name}</h1>
        </div>
        <p className="text-gray-500 max-w-2xl">{desc}</p>
      </div>

      {isLoading ? (
        <SkeletonList count={9} />
      ) : posts.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-5xl mb-4">{emoji}</p>
          <p className="text-xl font-black text-gray-500">No {name} articles yet</p>
          <p className="text-gray-400 mt-2">Check back soon — fresh content is on the way!</p>
        </div>
      ) : (
        <>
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

      {/* Newsletter */}
      <div className="mt-16">
        <NewsletterWidget />
      </div>
    </div>
  );
}
