import { Link } from 'react-router-dom';

const YEAR = new Date().getFullYear();

const SOCIALS = [
  {
    label: 'Instagram',
    href: 'https://instagram.com/sorokwugana',
    icon: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z',
  },
  {
    label: 'X (Twitter)',
    href: 'https://x.com/SoroKwuGan1l',
    icon: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.747l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  },
  {
    label: 'Facebook',
    href: 'https://facebook.com/sorokwugana',
    icon: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
  },
];

export default function Footer() {
  return (
    <footer className="bg-[#0d0920] text-white mt-auto">
      <div className="max-w-screen-xl mx-auto px-4 py-12">

        {/* ── Brand block — centred on mobile, left on desktop ── */}
        <div className="flex flex-col items-center text-center sm:items-start sm:text-left mb-10">
          <div className="flex items-center gap-3 mb-3">
            <img src="/logo-icon.svg" alt="SoroKwuGana" className="w-10 h-10 flex-shrink-0" />
            <div>
              <span className="font-black text-white text-base tracking-wide"
                style={{ fontFamily: "'Arial Black', Arial, sans-serif", letterSpacing: '1px' }}>
                SOROKWUGANA
              </span>
              <p className="text-[9px] font-bold tracking-widest text-white/40 uppercase">Blog</p>
            </div>
          </div>
          <p className="text-sm text-white/50 leading-relaxed max-w-xs">
            Nigeria's freshest voice on entertainment, celebrity, fashion, beauty, and lifestyle.
          </p>
          {/* Social icons */}
          <div className="flex items-center gap-3 mt-4">
            {SOCIALS.map(s => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-white/8 hover:bg-[#6C63FF]/30 flex items-center justify-center transition-colors"
                aria-label={s.label}>
                <svg className="w-4 h-4 fill-white/70" viewBox="0 0 24 24">
                  <path d={s.icon} />
                </svg>
              </a>
            ))}
          </div>
        </div>

        {/* ── Links grid — 2 col on mobile, 3 on desktop ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 text-center sm:text-left">

          {/* Entertainment */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-white/40 mb-4">
              Entertainment
            </h4>
            <ul className="space-y-3">
              {[
                { label: 'Movies',   href: '/entertainment/movies' },
                { label: 'TV Shows', href: '/entertainment/tv-shows' },
                { label: 'Music',    href: '/entertainment/music' },
                { label: 'Celebrity',href: '/entertainment/celebrity' },
              ].map(l => (
                <li key={l.href}>
                  <Link to={l.href}
                    className="text-sm text-white/50 hover:text-white transition-colors inline-block">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Lifestyle */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-white/40 mb-4">
              Lifestyle
            </h4>
            <ul className="space-y-3">
              {[
                { label: 'Fashion',        href: '/lifestyle/fashion' },
                { label: 'Beauty',         href: '/lifestyle/beauty' },
                { label: 'Health',         href: '/lifestyle/health' },
                { label: 'Travel',         href: '/lifestyle/travel' },
                { label: 'Food',           href: '/lifestyle/food' },
              ].map(l => (
                <li key={l.href}>
                  <Link to={l.href}
                    className="text-sm text-white/50 hover:text-white transition-colors inline-block">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company — spans both columns on mobile to centre it */}
          <div className="col-span-2 sm:col-span-1">
            <h4 className="text-xs font-black uppercase tracking-widest text-white/40 mb-4">
              Company
            </h4>
            {/* On mobile: 2-col grid of links; on desktop: stacked list */}
            <ul className="grid grid-cols-2 sm:grid-cols-1 gap-x-4 gap-y-3">
              {[
                { label: 'Trending',  href: '/trending' },
                { label: 'Reviews',   href: '/reviews' },
                { label: 'About Us',  href: '/about' },
                { label: 'Contact',   href: '/contact' },
                { label: 'Advertise', href: '/advertise' },
              ].map(l => (
                <li key={l.href}>
                  <Link to={l.href}
                    className="text-sm text-white/50 hover:text-white transition-colors inline-block">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ── Bottom bar ── */}
        <div className="border-t border-white/8 mt-10 pt-6 flex flex-col items-center gap-2 sm:flex-row sm:justify-between">
          <p className="text-xs text-white/30 text-center">
            © {YEAR} SoroKwuGana. All rights reserved.
          </p>
          <p className="text-xs text-white/20">Made with ❤️ in Nigeria</p>
        </div>
      </div>
    </footer>
  );
}
