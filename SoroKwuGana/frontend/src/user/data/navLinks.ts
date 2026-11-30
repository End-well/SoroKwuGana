export interface NavLink {
  label: string;
  href: string;
  children?: NavLink[];
}

export const navLinks: NavLink[] = [
  { label: 'Home', href: '/' },
  {
    label: 'Entertainment',
    href: '#',
    children: [
      { label: 'Movies',   href: '/entertainment/movies' },
      { label: 'TV Shows', href: '/entertainment/tv-shows' },
      { label: 'Music',    href: '/entertainment/music' },
      { label: 'Celebrity',href: '/entertainment/celebrity' },
    ],
  },
  {
    label: 'Lifestyle',
    href: '#',
    children: [
      { label: 'Fashion', href: '/lifestyle/fashion' },
      { label: 'Beauty',  href: '/lifestyle/beauty' },
      { label: 'Health',  href: '/lifestyle/health' },
      { label: 'Travel',  href: '/lifestyle/travel' },
      { label: 'Food',    href: '/lifestyle/food' },
    ],
  },
  { label: 'Trending',  href: '/trending' },
  { label: 'Reviews',   href: '/reviews' },
  { label: 'Advertise', href: '/advertise' },
  { label: 'About',     href: '/about' },
  { label: 'Contact',   href: '/contact' },
];
