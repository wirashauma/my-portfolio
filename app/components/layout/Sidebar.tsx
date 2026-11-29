'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  Home,
  Award,
  FolderOpen,
  LayoutDashboard,
  Mail,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSidebar } from '../../contexts/SidebarContext';

type NavKey = 'home' | 'achievements' | 'projects' | 'dashboard' | 'contact';

interface NavItem {
  key: NavKey;
  href: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { key: 'home', href: '/', icon: <Home className="w-5 h-5" /> },
  { key: 'achievements', href: '/achievements', icon: <Award className="w-5 h-5" /> },
  { key: 'projects', href: '/projects', icon: <FolderOpen className="w-5 h-5" /> },
  { key: 'dashboard', href: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
  { key: 'contact', href: '/contact', icon: <Mail className="w-5 h-5" /> },
];

function isRouteActive(pathname: string, href: string): boolean {
  return href === '/'
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

function LanguagePill({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center bg-(--hover-bg) rounded-full p-1">
      <button
        type="button"
        onClick={() => setLanguage('en')}
        className={`${compact ? 'px-2.5 py-1' : 'px-3 py-1'} text-xs font-semibold rounded-full transition-colors cursor-pointer ${
          language === 'en'
            ? 'bg-emerald-500 text-white shadow-xs'
            : 'text-(--text-secondary) hover:bg-(--card-bg)'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLanguage('id')}
        className={`${compact ? 'px-2.5 py-1' : 'px-3 py-1'} text-xs font-semibold rounded-full transition-colors cursor-pointer ${
          language === 'id'
            ? 'bg-emerald-500 text-white shadow-xs'
            : 'text-(--text-secondary) hover:bg-(--card-bg)'
        }`}
      >
        ID
      </button>
    </div>
  );
}

/**
 * Desktop Sidebar Content
 */
function SidebarContent({ pathname }: { pathname: string }) {
  const { t } = useLanguage();
  const { isCollapsed } = useSidebar();
  const [imgError, setImgError] = useState(false);

  return (
    <div className="flex flex-col h-full bg-(--sidebar-bg) relative">
      {/* Profile Section */}
      <div className={`text-center border-b border-(--sidebar-border) transition-[padding] duration-300 ${isCollapsed ? 'px-4 py-6' : 'p-6'}`}>
        {/* Profile Image */}
        <div
          className={`relative mx-auto mb-3 transition-[width,height] duration-300 ease-out ${
            isCollapsed ? 'w-11 h-11' : 'w-24 h-24'
          }`}
        >
          <div className="w-full h-full rounded-full bg-linear-to-br from-emerald-400 to-emerald-600 p-0.5">
            <div className="w-full h-full rounded-full bg-(--card-bg) overflow-hidden flex items-center justify-center">
              {imgError ? (
                <span className={`${isCollapsed ? 'text-sm' : 'text-3xl'} font-bold text-emerald-600`}>
                  WS
                </span>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src="/profile.webp"
                  alt="Wira Shauma Ardhana"
                  className="w-full h-full object-cover"
                  onError={() => setImgError(true)}
                />
              )}
            </div>
          </div>
        </div>

        {/* Name & Language Switcher */}
        {!isCollapsed && (
          <div className="overflow-hidden">
            <div className="flex items-center justify-center mt-2">
              <h2 className="text-lg font-bold text-(--text-primary) whitespace-nowrap">{t.sidebar.name}</h2>
            </div>

            <p className="text-sm text-(--text-muted) mt-1">@wirashauma</p>

            {/* Language Switcher */}
            <div className="flex items-center justify-center mt-4">
              <LanguagePill />
            </div>
          </div>
        )}
      </div>

      {/* Navigation Items */}
      <nav className={`flex-1 p-3 space-y-1.5 overflow-y-auto ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
        {navItems.map((item) => {
          const isActive = isRouteActive(pathname, item.href);
          return (
            <div
              key={item.key}
              className={`w-full relative group ${isCollapsed ? 'flex justify-center' : ''}`}
            >
              <Link
                href={item.href}
                className={`flex items-center ${
                  isCollapsed ? 'justify-center p-3 w-11 h-11' : 'gap-3 px-4 py-3 w-full'
                } rounded-xl font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-emerald-500/10 text-emerald-500 border-l-4 border-emerald-500'
                    : 'text-(--text-secondary) hover:bg-(--hover-bg) hover:text-emerald-500'
                }`}
              >
                <span
                  className={`transition-colors shrink-0 ${
                    isActive ? 'text-emerald-500' : 'text-(--text-muted) group-hover:text-emerald-500'
                  }`}
                >
                  {item.icon}
                </span>

                {!isCollapsed && <span>{t.nav[item.key]}</span>}

                {/* Hover Tooltip in Collapsed State */}
                {isCollapsed && (
                  <div className="absolute left-16 bg-gray-900/95 text-white text-xs font-semibold px-3 py-2 rounded-lg opacity-0 translate-x-2 group-hover:translate-x-0 group-hover:opacity-100 transition-[opacity,transform] duration-150 pointer-events-none whitespace-nowrap shadow-lg z-50">
                    {t.nav[item.key]}
                  </div>
                )}

                {isActive && !isCollapsed && (
                  <span className="ml-auto text-emerald-500">→</span>
                )}
              </Link>
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-(--sidebar-border)">
        {isCollapsed ? (
          <div className="text-center text-xs font-bold text-emerald-600 bg-emerald-500/10 rounded-lg py-2">
            WS
          </div>
        ) : (
          <>
            <p className="text-xs text-center text-(--text-muted)">
              {t.sidebar.copyright} © {new Date().getFullYear()}
            </p>
            <p className="text-xs text-center text-(--text-muted) mt-1">
              Wira Shauma. {t.sidebar.allRightsReserved}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * Responsive Navigation Component:
 * - Desktop (lg+): Fixed collapsible left sidebar
 * - Mobile (<lg): Compact top identity bar + native-style bottom navbar
 */
export function Sidebar() {
  const pathname = usePathname();
  const { isCollapsed, toggleCollapse } = useSidebar();
  const { t } = useLanguage();
  const [mobileAvatarError, setMobileAvatarError] = useState(false);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex fixed left-0 top-0 bottom-0 transition-[width] duration-300 ease-out ${
          isCollapsed ? 'w-20' : 'w-64'
        } bg-(--sidebar-bg) border-r border-(--sidebar-border) flex-col z-40`}
      >
        <SidebarContent pathname={pathname} />

        {/* Toggle Collapse Button - Desktop Only */}
        <button
          type="button"
          onClick={toggleCollapse}
          className="hidden lg:flex absolute -right-3 top-10 w-6 h-6 rounded-full bg-white border border-(--sidebar-border) shadow-md items-center justify-center cursor-pointer text-gray-500 hover:text-emerald-500 transition-[transform,color] duration-150 z-50 hover:scale-110"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight className="w-3.5 h-3.5" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5" />
          )}
        </button>
      </aside>

      {/* Mobile Compact Top Bar (Profile Identity + Language Switcher) */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 h-14 bg-(--sidebar-bg) border-b border-(--sidebar-border) px-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 shrink-0 rounded-full bg-linear-to-br from-emerald-400 to-emerald-600 p-0.5">
            <div className="w-full h-full rounded-full bg-(--card-bg) flex items-center justify-center overflow-hidden">
              {mobileAvatarError ? (
                <span className="text-xs font-bold text-emerald-600">WS</span>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src="/profile.webp"
                  alt="Wira Shauma"
                  className="w-full h-full object-cover"
                  onError={() => setMobileAvatarError(true)}
                />
              )}
            </div>
          </div>
          <span className="font-bold text-sm sm:text-base text-(--text-primary) truncate">
            Wira Shauma
          </span>
        </Link>

        <LanguagePill compact />
      </header>

      {/* Mobile Bottom Navbar */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
          {navItems.map((item) => {
            const isActive = isRouteActive(pathname, item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 px-0.5 min-w-0 touch-manipulation active:scale-95 transition-[color,transform] duration-150 ${
                  isActive ? 'text-emerald-600' : 'text-gray-500 hover:text-emerald-600'
                }`}
              >
                <span
                  className={`absolute top-0 w-6 h-0.5 rounded-full transition-colors duration-150 ${
                    isActive ? 'bg-emerald-600' : 'bg-transparent'
                  }`}
                />
                <span
                  className={`flex items-center justify-center px-2.5 py-1 rounded-full transition-colors duration-150 ${
                    isActive ? 'bg-emerald-50 text-emerald-600' : ''
                  }`}
                >
                  {item.icon}
                </span>
                <span
                  className={`text-[10px] sm:text-xs leading-tight truncate max-w-full text-center ${
                    isActive ? 'font-semibold text-emerald-600' : 'font-medium'
                  }`}
                >
                  {t.nav[item.key]}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
