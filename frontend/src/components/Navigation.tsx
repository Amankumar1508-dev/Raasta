'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Navigation as NavigationIcon, 
  Compass, 
  Mic, 
  Luggage, 
  User, 
  Sun, 
  Moon, 
  MapPin, 
  Sparkles 
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Navigation() {
  const pathname = usePathname();
  const { toggleTheme, language, setLanguage, t, isMounted } = useApp();

  const isNavActive = (path: string) => {
    if (path === '/plan' && (pathname === '/plan' || pathname === '/results' || pathname.startsWith('/route/'))) {
      return true;
    }
    if (path === '/explore' && (pathname === '/explore' || pathname.startsWith('/place/'))) {
      return true;
    }
    if (path === '/trips' && (pathname === '/trips' || pathname === '/live-trip')) {
      return true;
    }
    return pathname === path;
  };

  const navItems = [
    { label: t('plan'), href: '/plan', icon: NavigationIcon },
    { label: t('explore'), href: '/explore', icon: Compass },
    { label: t('ask'), href: '/ask', icon: Mic, isPrimaryAction: true },
    { label: t('trips'), href: '/trips', icon: Luggage },
    { label: t('me'), href: '/me', icon: User },
  ];

  return (
    <>
      {/* =========================================================================
          1. DESKTOP STICKY TOP NAVBAR (Hidden on mobile)
          ========================================================================= */}
      <header suppressHydrationWarning className="hidden md:block sticky top-0 z-50 w-full backdrop-blur-xl bg-[#fbf8ff]/85 dark:bg-[#0e1126]/85 border-b border-[#e2e0ed] dark:border-[#26283f] transition-colors">
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
          {/* Brand Logo & City Badge */}
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#4a40c1] via-[#635bdb] to-[#8a63f0] flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-extrabold tracking-tight text-[#161a33] dark:text-[#dfe0fe] leading-tight">
                  Raasta <span className="text-xs font-semibold px-1.5 py-0.5 rounded-full bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0ff]">रास्ता</span>
                </span>
                <span className="text-[11px] font-medium text-[#777585] dark:text-[#918f9f]">
                  Smart Transit & Discovery
                </span>
              </div>
            </Link>

            {/* City Selector Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f1effc] dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] text-xs font-medium text-[#4a40c1] dark:text-[#c4c0ff]">
              <MapPin className="w-3.5 h-3.5 text-[#2fbf71]" />
              <span>Bhopal, MP</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#2fbf71] animate-pulse" title="Transit Network Active" />
            </div>
          </div>

          {/* Central 5-Item Navigation */}
          <nav suppressHydrationWarning className="flex items-center gap-1 bg-[#f1effc]/80 dark:bg-[#171a2f]/80 p-1.5 rounded-full border border-[#e2e0ed] dark:border-[#26283f]">
            {navItems.map((item) => {
              const active = isNavActive(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold transition-all ${
                    active
                      ? 'bg-gradient-to-r from-[#4a40c1] to-[#635bdb] text-white shadow-sm shadow-indigo-500/25'
                      : 'text-[#474554] dark:text-[#c8c4d6] hover:text-[#161a33] dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-white' : ''}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Language, Theme, Profile */}
          <div className="flex items-center gap-2.5">
            {/* Language Toggle */}
            <button
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              suppressHydrationWarning
              className="px-3 py-1.5 rounded-full border border-[#e2e0ed] dark:border-[#30334a] text-xs font-bold text-[#161a33] dark:text-[#dfe0fe] hover:bg-[#e6e6ff] dark:hover:bg-[#26283f] transition-colors"
              title="Toggle English / Hindi"
            >
              {isMounted && language === 'hi' ? 'English' : 'हिन्दी'}
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full border border-[#e2e0ed] dark:border-[#30334a] text-[#474554] dark:text-[#c8c4d6] hover:text-[#161a33] dark:hover:text-white hover:bg-[#e6e6ff] dark:hover:bg-[#26283f] transition-colors"
              aria-label="Toggle theme"
            >
              <Sun className="hidden dark:block w-4 h-4 text-amber-400" />
              <Moon className="block dark:hidden w-4 h-4 text-[#4a40c1]" />
            </button>

            {/* Commuter Account Link */}
            <Link
              href="/login"
              className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#161a33] dark:bg-[#c4c0ff] text-white dark:text-[#120068] text-xs font-bold hover:opacity-90 transition-opacity"
            >
              <User className="w-3.5 h-3.5" />
              <span>{t('login')}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* =========================================================================
          2. MOBILE TOP HEADER (Sticky, hidden on desktop)
          ========================================================================= */}
      <header suppressHydrationWarning className="md:hidden sticky top-0 z-40 w-full backdrop-blur-xl bg-[#fbf8ff]/90 dark:bg-[#0e1126]/90 border-b border-[#e2e0ed] dark:border-[#26283f] px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#4a40c1] to-[#8a63f0] flex items-center justify-center text-white shadow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="text-base font-extrabold tracking-tight text-[#161a33] dark:text-[#dfe0fe]">
              Raasta
            </span>
            <span className="ml-1.5 text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0ff]">
              भोपाल
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
            suppressHydrationWarning
            className="px-2.5 py-1 rounded-full border border-[#e2e0ed] dark:border-[#30334a] text-[11px] font-bold text-[#161a33] dark:text-[#dfe0fe]"
          >
            {isMounted && language === 'hi' ? 'EN' : 'हिन्दी'}
          </button>
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-full border border-[#e2e0ed] dark:border-[#30334a] text-[#474554] dark:text-[#c8c4d6]"
            aria-label="Toggle theme"
          >
            <Sun className="hidden dark:block w-3.5 h-3.5 text-amber-400" />
            <Moon className="block dark:hidden w-3.5 h-3.5 text-[#4a40c1]" />
          </button>
        </div>
      </header>

      {/* =========================================================================
          3. MOBILE FLOATING BOTTOM NAVIGATION (Hidden on desktop)
          ========================================================================= */}
      <nav suppressHydrationWarning className="md:hidden fixed bottom-3 left-3 right-3 z-50 max-w-[440px] mx-auto backdrop-blur-2xl bg-white/90 dark:bg-[#1b1e34]/95 border border-[#e2e0ed]/80 dark:border-[#30334a]/80 rounded-[30px] shadow-xl shadow-black/10 dark:shadow-black/40 px-3 py-2 flex items-center justify-around">
        {navItems.map((item) => {
          const active = isNavActive(item.href);
          const Icon = item.icon;

          if (item.isPrimaryAction) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative -mt-6 group flex flex-col items-center"
              >
                <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#4a40c1] via-[#635bdb] to-[#8a63f0] text-white flex items-center justify-center shadow-lg shadow-indigo-600/35 border-4 border-[#fbf8ff] dark:border-[#0e1126] group-active:scale-95 transition-transform">
                  <Mic className="w-6 h-6 animate-pulse" />
                </div>
                <span className={`text-[11px] font-bold mt-1 ${active ? 'text-[#4a40c1] dark:text-[#c4c0ff]' : 'text-[#777585] dark:text-[#918f9f]'}`}>
                  {item.label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-colors ${
                active 
                  ? 'text-[#4a40c1] dark:text-[#c4c0ff]' 
                  : 'text-[#777585] dark:text-[#918f9f] hover:text-[#161a33] dark:hover:text-[#dfe0fe]'
              }`}
            >
              <div className={`p-1 rounded-xl transition-all ${active ? 'bg-[#e6e6ff] dark:bg-[#26283f]' : ''}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold tracking-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
