import { useState, useRef, useEffect } from 'react';
import { Link, NavLink as RNavLink, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import SearchModal from '../ui/SearchModal';

const ENT_LINKS = [
  { label: 'Movies',   href: '/entertainment/movies',    emoji: '🎬' },
  { label: 'TV Shows', href: '/entertainment/tv-shows',  emoji: '📺' },
  { label: 'Music',    href: '/entertainment/music',     emoji: '🎵' },
  { label: 'Celebrity',href: '/entertainment/celebrity', emoji: '⭐' },
];

const LIFE_LINKS = [
  { label: 'Fashion', href: '/lifestyle/fashion', emoji: '👗' },
  { label: 'Beauty',  href: '/lifestyle/beauty',  emoji: '💄' },
  { label: 'Health',  href: '/lifestyle/health',  emoji: '💪' },
  { label: 'Travel',  href: '/lifestyle/travel',  emoji: '✈️' },
  { label: 'Food',    href: '/lifestyle/food',    emoji: '🍲' },
];

function DesktopDropdown({ label, links, open, onEnter, onLeave }: {
  label: string;
  links: typeof ENT_LINKS;
  open: boolean;
  onEnter: () => void;
  onLeave: () => void;
}) {
  return (
    <div className="relative" onMouseEnter={onEnter} onMouseLeave={onLeave}>
      <button className={`px-3.5 py-2 text-sm font-semibold rounded-xl transition-all flex items-center gap-1.5 ${
        open ? 'text-[#6C63FF] bg-[#6C63FF]/8' : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800/50'
      }`}>
        {label}
        <svg className={`w-3 h-3 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <div className={`absolute top-full left-0 mt-1.5 w-48 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-700 rounded-2xl shadow-xl py-2 z-50 transition-all duration-150 ${
        open ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-1'
      }`}>
        {links.map(l => (
          <Link key={l.href} to={l.href}
            className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-[#6C63FF] hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            <span className="text-base">{l.emoji}</span>
            {l.label}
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
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  // Close menu on route change
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  // Scroll shadow
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  // Lock body scroll when menu open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  return (
    <>
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />

      <header className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 dark:bg-gray-950/95 backdrop-blur-md shadow-lg shadow-black/5' : 'bg-white dark:bg-gray-950'
      } border-b border-gray-100 dark:border-gray-900`}>

        <div className="max-w-screen-xl mx-auto px-4 h-16 flex items-center justify-between gap-4">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
            <img src="/logo-icon.svg" alt="SoroKwuGana"
              className="w-9 h-9 group-hover:scale-105 transition-transform duration-200" />
            <div className="hidden sm:block">
              <span className="font-black text-lg leading-none block"
                style={{
                  background: 'linear-gradient(135deg, #E8566A, #F4886A)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  fontFamily: "'Arial Black', Arial, sans-serif",
                  letterSpacing: '1px',
                }}>SOROKWUGANA</span>
              <span className="text-[9px] font-bold text-[#F4886A]/60 uppercase tracking-widest leading-none">
                Nigeria's Entertainment Hub
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1">
            <RNavLink to="/" end className={({ isActive }) =>
              `px-3.5 py-2 text-sm font-semibold rounded-xl transition-all ${isActive ? 'text-[#6C63FF] bg-[#6C63FF]/8' : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800/50'}`
            }>Home</RNavLink>

            <DesktopDropdown label="Entertainment" links={ENT_LINKS}
              open={openDropdown === 'ent'}
              onEnter={() => setOpenDropdown('ent')}
              onLeave={() => setOpenDropdown(null)} />

            <DesktopDropdown label="Lifestyle" links={LIFE_LINKS}
              open={openDropdown === 'life'}
              onEnter={() => setOpenDropdown('life')}
              onLeave={() => setOpenDropdown(null)} />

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
          <div className="flex items-center gap-1">
            <button onClick={() => setSearchOpen(true)}
              className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
              aria-label="Search">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>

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

            <Link to="/advertise"
              className="hidden sm:flex items-center gap-1.5 text-white text-xs font-bold px-4 py-2 rounded-xl hover:opacity-90 transition-opacity shadow-sm"
              style={{ background: 'linear-gradient(135deg, #6C63FF, #FF4D6D)' }}>
              Advertise
            </Link>

            {/* Hamburger */}
            <button
              className="lg:hidden p-2 rounded-xl transition-colors"
              style={{ background: menuOpen ? 'rgba(108,99,255,0.1)' : 'transparent' }}
              onClick={() => setMenuOpen(v => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
              <svg className="w-5 h-5 text-gray-700 dark:text-gray-300" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                {menuOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                }
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile Menu — Full screen overlay ─────────────────────────────── */}
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden transition-opacity duration-300 ${
          menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setMenuOpen(false)}
      />

      {/* Drawer */}
      <div className={`fixed top-0 right-0 bottom-0 z-50 w-[85vw] max-w-sm lg:hidden
        bg-[#0d0920] flex flex-col
        transition-transform duration-300 ease-in-out
        ${menuOpen ? 'translate-x-0' : 'translate-x-full'}`}>

        {/* Drawer header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <img src="/logo-icon.svg" alt="SoroKwuGana" className="w-8 h-8" />
            <span className="font-black text-white text-sm tracking-widest"
              style={{ fontFamily: "'Arial Black', Arial, sans-serif" }}>
              SOROKWUGANA
            </span>
          </div>
          <button onClick={() => setMenuOpen(false)}
            className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto py-4 px-5 space-y-1">

          {/* Home */}
          <Link to="/" onClick={() => setMenuOpen(false)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-white font-semibold hover:bg-white/8 transition-colors">
            <span className="text-lg">🏠</span> Home
          </Link>

          {/* Entertainment section */}
          <div className="pt-3 pb-1">
            <p className="text-[10px] font-black text-white/30 uppercase tracking-widest px-4 mb-2">
              Entertainment
            </p>
            <div className="grid grid-cols-2 gap-2">
              {ENT_LINKS.map(l => (
                <Link key={l.href} to={l.href} onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 bg-white/8 hover:bg-[#6C63FF]/30 border border-white/10 rounded-xl px-3 py-3 transition-all group">
                  <span className="text-xl">{l.emoji}</span>
                  <span className="text-sm font-semibold text-white/80 group-hover:text-white">{l.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Lifestyle section */}
          <div className="pt-3 pb-1">
            <p className="text-[10px] font-black text-white/30 uppercase tracking-widest px-4 mb-2">
              Lifestyle
            </p>
            <div className="grid grid-cols-2 gap-2">
              {LIFE_LINKS.map(l => (
                <Link key={l.href} to={l.href} onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 bg-white/8 hover:bg-[#FF4D6D]/30 border border-white/10 rounded-xl px-3 py-3 transition-all group">
                  <span className="text-xl">{l.emoji}</span>
                  <span className="text-sm font-semibold text-white/80 group-hover:text-white">{l.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Other links */}
          <div className="pt-3 space-y-1">
            {[
              { label: 'Trending',  href: '/trending',  emoji: '🔥' },
              { label: 'Reviews',   href: '/reviews',   emoji: '⭐' },
              { label: 'About Us',  href: '/about',     emoji: '📖' },
              { label: 'Contact',   href: '/contact',   emoji: '✉️' },
            ].map(l => (
              <Link key={l.href} to={l.href} onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-white/80 font-semibold hover:bg-white/8 hover:text-white transition-colors">
                <span className="text-lg">{l.emoji}</span>
                {l.label}
                <svg className="w-4 h-4 ml-auto text-white/30" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="px-5 py-4 border-t border-white/10">
          <Link to="/advertise" onClick={() => setMenuOpen(false)}
            className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-black text-white text-sm shadow-lg"
            style={{ background: 'linear-gradient(135deg, #6C63FF, #FF4D6D)' }}>
            📢 Advertise with Us
          </Link>
          <p className="text-center text-white/30 text-xs mt-3">
            sorokwugana.com.ng
          </p>
        </div>
      </div>
    </>
  );
}
