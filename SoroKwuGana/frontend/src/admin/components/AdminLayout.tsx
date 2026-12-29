import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { hasRole, roleLabel, roleBadgeClass } from '../lib/roles';
import type { Role } from '../types';
import '../admin.css';

const qc = new QueryClient({ defaultOptions: { queries: { staleTime: 1000 * 60, retry: 1 } } });

function Icon({ d, className = 'w-5 h-5' }: { d: string; className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d={d} />
    </svg>
  );
}

const IC = {
  dashboard: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
  posts:     'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z',
  comment:   'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z',
  users:     'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
  category:  'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z',
  settings:  'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
  logout:    'M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1',
  mail:      'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  star:      'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z',
  advert:    'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z',
  chevron:   'M19 9l-7 7-7-7',
  menu:      'M4 6h16M4 12h16M4 18h16',
  close:     'M6 18L18 6M6 6l12 12',
  plus:      'M12 4v16m8-8H4',
  subscriber:'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z',
};

interface NavItem {
  label: string;
  href: string;
  icon: string;
  minRole?: Role;
  badge?: string;
}

interface NavGroup {
  group: string;
  items: NavItem[];
  minRole?: Role;
}

const navGroups: NavGroup[] = [
  {
    group: 'Overview',
    items: [
      { label: 'Dashboard', href: '/admin', icon: IC.dashboard },
    ],
  },
  {
    group: 'Content',
    items: [
      { label: 'Posts',       href: '/admin/posts',       icon: IC.posts },
      { label: 'Reviews',     href: '/admin/reviews',     icon: IC.star },
      { label: 'Comments',    href: '/admin/comments',    icon: IC.comment, minRole: 'ADMIN' },
      { label: 'Categories',  href: '/admin/categories',  icon: IC.category, minRole: 'ADMIN' },
      { label: 'Feed Sources',href: '/admin/feeds',       icon: IC.external, minRole: 'ADMIN' },
    ],
  },
  {
    group: 'Entertainment',
    minRole: 'EDITOR',
    items: [
      { label: 'Movies',   href: '/admin/posts?category=movies',    icon: IC.posts },
      { label: 'TV Shows', href: '/admin/posts?category=tv-shows',  icon: IC.posts },
      { label: 'Music',    href: '/admin/posts?category=music',     icon: IC.posts },
      { label: 'Celebrity',href: '/admin/posts?category=celebrity', icon: IC.posts },
    ],
  },
  {
    group: 'Lifestyle',
    minRole: 'EDITOR',
    items: [
      { label: 'Fashion', href: '/admin/posts?category=fashion', icon: IC.posts },
      { label: 'Beauty',  href: '/admin/posts?category=beauty',  icon: IC.posts },
      { label: 'Health',  href: '/admin/posts?category=health',  icon: IC.posts },
      { label: 'Travel',  href: '/admin/posts?category=travel',  icon: IC.posts },
      { label: 'Food',    href: '/admin/posts?category=food',    icon: IC.posts },
    ],
  },
  {
    group: 'Business',
    minRole: 'ADMIN',
    items: [
      { label: 'Adverts',          href: '/admin/adverts',          icon: IC.advert,     minRole: 'ADMIN' },
      { label: 'Advert Settings',  href: '/admin/adverts/settings', icon: IC.settings,   minRole: 'ADMIN' },
      { label: 'Subscribers',      href: '/admin/subscribers',      icon: IC.subscriber, minRole: 'ADMIN' },
    ],
  },
  {
    group: 'Admin',
    minRole: 'SUPER_ADMIN',
    items: [
      { label: 'Users', href: '/admin/users', icon: IC.users, minRole: 'SUPER_ADMIN' },
    ],
  },
  {
    group: 'Account',
    items: [
      { label: 'Settings', href: '/admin/settings', icon: IC.settings },
    ],
  },
];

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const toggle = (group: string) => setCollapsed(c => ({ ...c, [group]: !c[group] }));

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/10 flex-shrink-0">
        <Link to="/admin" className="flex items-center gap-2.5" onClick={onClose}>
          <img src="/logo-icon.svg" alt="SoroKwuGana" className="w-9 h-9 flex-shrink-0" />
          <span className="font-black text-white text-sm tracking-wide">Admin Panel</span>
        </Link>
        {onClose && (
          <button onClick={onClose} className="lg:hidden p-1 text-white/50 hover:text-white transition-colors">
            <Icon d={IC.close} className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav groups */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navGroups.map(group => {
          if (group.minRole && !hasRole(user?.role, group.minRole)) return null;
          const visibleItems = group.items.filter(item => !item.minRole || hasRole(user?.role, item.minRole));
          if (visibleItems.length === 0) return null;

          const isCollapsed = collapsed[group.group] ?? false;

          return (
            <div key={group.group}>
              <button
                onClick={() => toggle(group.group)}
                className="w-full flex items-center justify-between px-3 py-1.5 mb-1 group"
              >
                <span className="text-[10px] font-black uppercase tracking-widest text-white/30 group-hover:text-white/50 transition-colors">
                  {group.group}
                </span>
                <Icon d={IC.chevron} className={`w-3 h-3 text-white/30 group-hover:text-white/50 transition-all ${isCollapsed ? '-rotate-90' : ''}`} />
              </button>

              {!isCollapsed && (
                <div className="space-y-0.5">
                  {visibleItems.map(item => (
                    <NavLink
                      key={item.href}
                      to={item.href}
                      end={item.href === '/admin'}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
                          isActive
                            ? 'bg-white/15 text-white shadow-sm'
                            : 'text-white/60 hover:text-white hover:bg-white/8'
                        }`
                      }
                    >
                      <Icon d={item.icon} className="w-4 h-4 flex-shrink-0" />
                      <span className="flex-1 truncate">{item.label}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="px-3 pb-4 pt-2 border-t border-white/10 flex-shrink-0 space-y-1">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-white/60 hover:text-white hover:bg-white/8 transition-all"
        >
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
          View Site
        </a>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-white/60 hover:text-red-300 hover:bg-red-500/10 transition-all"
        >
          <Icon d={IC.logout} className="w-4 h-4 flex-shrink-0" />
          Logout
        </button>

        {user && (
          <div className="flex items-center gap-3 px-3 py-2 mt-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#6C63FF] to-[#FF4D6D] flex items-center justify-center flex-shrink-0">
              <span className="text-white font-black text-xs">{user.name.charAt(0)}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black text-white truncate">{user.name}</p>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${roleBadgeClass(user.role)}`}>
                {roleLabel(user.role)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <QueryClientProvider client={qc}>
      <div className="flex h-screen bg-gray-50 overflow-hidden">

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside className={`
          fixed lg:static inset-y-0 left-0 z-50
          w-60 flex-shrink-0
          bg-gradient-to-b from-[#1a1040] to-[#0d0920]
          transition-transform duration-300
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          <SidebarContent onClose={() => setSidebarOpen(false)} />
        </aside>

        {/* Main */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden admin-root">
          {/* Top bar */}
          <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-5 flex-shrink-0 shadow-sm">
            <button
              className="lg:hidden p-2 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors"
              onClick={() => setSidebarOpen(true)}
            >
              <Icon d={IC.menu} className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 ml-auto">
              <Link
                to="/admin/posts/new"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm px-4 py-2 rounded-xl hover:opacity-90 transition-opacity shadow-sm"
              >
                <Icon d={IC.plus} className="w-4 h-4" />
                <span className="hidden sm:inline">New Post</span>
              </Link>
            </div>
          </header>

          {/* Page content */}
          <main className="flex-1 overflow-y-auto p-5 lg:p-7">
            <Outlet />
          </main>
        </div>
      </div>
    </QueryClientProvider>
  );
}
