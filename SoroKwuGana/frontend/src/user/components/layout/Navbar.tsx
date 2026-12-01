import { useState, useRef, useEffect } from 'react';
import { Link, NavLink as RNavLink, useLocation } from 'react-router-dom';
import { navLinks } from '../../data/navLinks';
import { useTheme } from '../../context/ThemeContext';
import { useClickOutside } from '../../hooks/useClickOutside';
import SearchModal from '../ui/SearchModal';

const ENT = ['movies', 'tv-shows', 'music', 'celebrity'];
const LIFE = ['fashion', 'beauty', 'health', 'travel', 'food'];

function MegaMenu({ open, group }: { open: boolean; group: 'entertainment' | 'lifestyle' }) {
  const items = group === 'entertainment'
    ? [
        { label: 'Movies', href: '/entertainment/movies', emoji: '🎬', desc: 'Nollywood & beyond' },
        { label: 'TV Shows', href: '/entertainment/tv-shows', emoji: '📺', desc: 'Series & dramas' },
        { label: 'Music', href: '/entertainment/music', emoji: '🎵', desc: 'Afrobeats & more' },
        { label: 'Celebrity', href: '/entertainment/celebrity', emoji: '⭐', desc: 'Stars & gossip' },
      ]
    : [
        { label: 'Fashion', href: '/lifestyle/fashion', emoji: '👗', desc: 'Style & trends' },
        { label: 'Beauty', href: '/lifestyle/beauty', emoji: '💄', desc: 'Skin & hair tips' },
        { label: 'Health', href: '/lifestyle/health', emoji: '💪', desc: 'Wellness & fitness' },
        { label: 'Travel', href: '/lifestyle/travel', emoji: '✈️', desc: 'Destinations' },
        { label: 'Food', href: '/lifestyle/food', emoji: '🍲', desc: 'Recipes & spots' },
      ];

  return (
    <div className={`absolute top-full left-1/2 -translate-x-1/2 mt-2 w-64 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-2xl shadow-black/10 overflow-hidden transition-all duration-200 ${
      open ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2'
    }`}>
      <div className="p-2">
        {items.map(item => (
          <Link key={item.href} to={item.href}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group">
            <span className="text-xl w-8 text-center flex-shrink-0">{item.emoji}</span>
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-white group-hover:text-[#6C63FF] transition-colors">{item.label}</p>
              <p className="text-xs text-gray-400">{item.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function Navbar() {
  const { theme, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<'entertainment' | 'lifestyle' | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => { setMenuOpen(false); setOpenGroup(null); }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useClickOutside(navRef, () => { setMenuOpen(false); setOpenGroup(null); });

  return (
    <>
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />

      <header className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 dark:bg-gray-950/95 backdrop-blur-md shadow-md shadow-black/5 border-b border-gray-100/50 dark:border-gray-800/50'
          : 'bg-white dark:bg-gray-950 border-b border-gray-100 dark:border-gray-900'
      }`}>

        {/* Breaking news ticker — hidden if no breaking news */}
        {/* Top bar */}
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="h-16 flex items-center justify-between gap-4" ref={navRef}>

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
              <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-[#6C63FF] to-[#FF4D6D] flex items-center justify-center shadow-lg shadow-purple-500/25 group-hover:shadow-purple-500/40 transition-shadow">
                <span className="text-white font-black text-sm leading-none">SK</span>
                <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-[#FF4D6D] rounded-full border-2 border-white dark:border-gray-950" />
              </div>
              <div className="hidden sm:block">
                <span className="font-black text-gray-900 dark:text-white text-lg leading-none block">
                  Soro<span className="text-[#6C63FF]">Kwu</span><span className="text-[#FF4D6D]">Gana</span>
                </span>
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-none">Nigeria's Entertainment Hub</span>
              </div>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-1">
              <RNavLink to="/"
                end
                className={({ isActive }) =>
                  `px-3.5 py-2 text-sm font-semibold rounded-xl transition-all ${isActive ? 'text-[#6C63FF] bg-[#6C63FF]/8' : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800/50'}`
                }>
                Home
              </RNavLink>

              {/* Entertainment dropdown */}
              <div className="relative"
                onMouseEnter={() => setOpenGroup('entertainment')}
                onMouseLeave={() => setOpenGroup(null)}>
                <button className={`px-3.5 py-2 text-sm font-semibold rounded-xl transition-all flex items-center gap-1.5 ${
                  openGroup === 'entertainment' ? 'text-[#6C63FF] bg-[#6C63FF]/8' : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800/50'
                }`}>
                  Entertainment
                  <svg className={`w-3 h-3 transition-transform ${openGroup === 'entertainment' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <MegaMenu open={openGroup === 'entertainment'} group="entertainment" />
              </div>

              {/* Lifestyle dropdown */}
              <div className="relative"
                onMouseEnter={() => setOpenGroup('lifestyle')}
                onMouseLeave={() => setOpenGroup(null)}>
                <button className={`px-3.5 py-2 text-sm font-semibold rounded-xl transition-all flex items-center gap-1.5 ${
                  openGroup === 'lifestyle' ? 'text-[#6C63FF] bg-[#6C63FF]/8' : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800/50'
                }`}>
                  Lifestyle
                  <svg className={`w-3 h-3 transition-transform ${openGroup === 'lifestyle' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <MegaMenu open={openGroup === 'lifestyle'} group="lifestyle" />
              </div>

              {[
                { label: '🔥 Trending', href: '/trending' },
                { label: '⭐ Reviews', href: '/reviews' },
              ].map(l => (
                <RNavLink key={l.href} to={l.href}
                  className={({ isActive }) =>
                    `px-3.5 py-2 text-sm font-semibold rounded-xl transition-all ${isActive ? 'text-[#6C63FF] bg-[#6C63FF]/8' : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800/50'}`
                  }>{l.label}</RNavLink>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-1.5">
              {/* Search */}
              <button onClick={() => setSearchOpen(true)}
                className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
                aria-label="Search">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>

              {/* Theme toggle */}
              <button onClick={toggle}
                className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
                aria-label="Toggle theme">
                {theme === 'dark' ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 7a5 5 0 110 10 5 5 0 010-10z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                )}
              </button>

              {/* Advertise CTA */}
              <Link to="/advertise"
                className="hidden sm:flex items-center gap-1.5 bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white text-xs font-bold px-4 py-2 rounded-xl hover:opacity-90 transition-opacity shadow-sm shadow-purple-500/20">
                Advertise
              </Link>

              {/* Mobile hamburger */}
              <button className="lg:hidden p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" onClick={() => setMenuOpen(v => !v)} aria-label="Menu">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  {menuOpen
                    ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                  }
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="lg:hidden border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 px-4 pb-5 pt-2">
            <Link to="/" className="block py-3 text-sm font-semibold text-gray-700 dark:text-gray-300 border-b border-gray-100 dark:border-gray-800">Home</Link>

            <div className="pt-3 pb-1">
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2 px-0.5">Entertainment</p>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { label: '🎬 Movies', href: '/entertainment/movies' },
                  { label: '📺 TV Shows', href: '/entertainment/tv-shows' },
                  { label: '🎵 Music', href: '/entertainment/music' },
                  { label: '⭐ Celebrity', href: '/entertainment/celebrity' },
                ].map(l => (
                  <Link key={l.href} to={l.href} onClick={() => setMenuOpen(false)}
                    className="text-sm font-semibold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2.5 hover:text-[#6C63FF] transition-colors">
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-3 pb-1">
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2 px-0.5">Lifestyle</p>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { label: '👗 Fashion', href: '/lifestyle/fashion' },
                  { label: '💄 Beauty', href: '/lifestyle/beauty' },
                  { label: '💪 Health', href: '/lifestyle/health' },
                  { label: '✈️ Travel', href: '/lifestyle/travel' },
                  { label: '🍲 Food', href: '/lifestyle/food' },
                ].map(l => (
                  <Link key={l.href} to={l.href} onClick={() => setMenuOpen(false)}
                    className="text-sm font-semibold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2.5 hover:text-[#6C63FF] transition-colors">
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-3 flex flex-col gap-1">
              {[
                { label: '🔥 Trending', href: '/trending' },
                { label: '⭐ Reviews', href: '/reviews' },
                { label: 'About', href: '/about' },
                { label: 'Contact', href: '/contact' },
              ].map(l => (
                <Link key={l.href} to={l.href} onClick={() => setMenuOpen(false)}
                  className="py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-[#6C63FF] transition-colors border-b border-gray-50 dark:border-gray-800 last:border-0">
                  {l.label}
                </Link>
              ))}
              <Link to="/advertise" onClick={() => setMenuOpen(false)}
                className="mt-2 btn-primary justify-center text-sm py-3">
                📢 Advertise with Us
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
