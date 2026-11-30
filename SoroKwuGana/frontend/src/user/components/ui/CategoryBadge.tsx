import { Link } from 'react-router-dom';

interface Props {
  name: string;
  slug?: string;
  parent?: string;
  size?: 'sm' | 'md';
}

const ENT_CATEGORIES = new Set(['movies', 'tv-shows', 'music', 'celebrity']);

function getHref(slug: string, parent?: string) {
  if (parent === 'entertainment' || ENT_CATEGORIES.has(slug)) {
    return `/entertainment/${slug}`;
  }
  return `/lifestyle/${slug}`;
}

export default function CategoryBadge({ name, slug, parent, size = 'md' }: Props) {
  const isEnt = parent === 'entertainment' || ENT_CATEGORIES.has(slug ?? '');
  const cls = [
    'inline-block font-bold rounded-full uppercase tracking-wider transition-opacity hover:opacity-80',
    size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-3 py-1',
    isEnt ? 'bg-[#6C63FF]/10 text-[#6C63FF]' : 'bg-[#FF4D6D]/10 text-[#FF4D6D]',
  ].join(' ');

  if (!slug) return <span className={cls}>{name}</span>;

  return (
    <Link to={getHref(slug, parent)} className={cls}>
      {name}
    </Link>
  );
}
