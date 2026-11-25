'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ActiveTripSession, RecentSearch } from '../types';

type Theme = 'light' | 'dark';
type Language = 'en' | 'hi';

interface AppContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  savedPlaceIds: string[];
  toggleSavePlace: (id: string) => void;
  isPlaceSaved: (id: string) => boolean;
  savedRouteIds: string[];
  toggleSaveRoute: (id: string) => void;
  isRouteSaved: (id: string) => boolean;
  activeTrip: ActiveTripSession | null;
  setActiveTrip: (trip: ActiveTripSession | null) => void;
  recentSearches: RecentSearch[];
  addRecentSearch: (origin: string, destination: string) => void;
  clearRecentSearches: () => void;
  isMounted: boolean;
}

const DICTIONARY: Record<string, { en: string; hi: string }> = {
  // Navigation
  plan: { en: 'Plan', hi: 'योजना' },
  explore: { en: 'Explore', hi: 'खोजें' },
  ask: { en: 'Ask Raasta', hi: 'पूछें' },
  trips: { en: 'Trips', hi: 'यात्राएँ' },
  me: { en: 'Me', hi: 'मेरा' },
  login: { en: 'Sign In', hi: 'लॉग इन' },
  
  // Brand
  brandName: { en: 'Raasta', hi: 'रास्ता' },
  tagline: { en: 'Smart Travel, Simplified', hi: 'स्मार्ट यात्रा, आसान सफर' },
  cityBhopal: { en: 'Bhopal, MP', hi: 'भोपाल, म.प्र.' },
  
  // Actions
  findRoutes: { en: 'Find Routes', hi: 'रूट खोजें' },
  startTrip: { en: 'Start Trip', hi: 'यात्रा शुरू करें' },
  save: { en: 'Save', hi: 'सेव करें' },
  saved: { en: 'Saved', hi: 'सेव किया गया' },
  share: { en: 'Share', hi: 'शेयर करें' },
  details: { en: 'Details', hi: 'विवरण' },
  reportIssue: { en: 'Report Error', hi: 'गलती रिपोर्ट करें' },
  
  // Labels
  cheapest: { en: 'Cheapest', hi: 'सबसे सस्ता' },
  fastest: { en: 'Fastest', hi: 'सबसे तेज़' },
  easiest: { en: 'Easiest', hi: 'सबसे आसान' },
  estimated: { en: 'Estimated', hi: 'अनुमानित' },
  verified: { en: 'Verified Data', hi: 'सत्यापित डेटा' },
  walking: { en: 'Walk', hi: 'पैदल' },
  transfers: { en: 'Transfers', hi: 'बदलाव' },
  from: { en: 'From', hi: 'कहाँ से' },
  to: { en: 'To', hi: 'कहाँ तक' },
  swap: { en: 'Swap', hi: 'बदलें' },
  useCurrentLocation: { en: 'Use Current Location', hi: 'वर्तमान स्थान चुनें' },
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('light');
  const [language, setLanguageState] = useState<Language>('en');
  const [savedPlaceIds, setSavedPlaceIds] = useState<string[]>(['upper-lake', 'van-vihar']);
  const [savedRouteIds, setSavedRouteIds] = useState<string[]>(['journey-bhanpur-lakeview-cheapest']);
  const [activeTrip, setActiveTrip] = useState<ActiveTripSession | null>(null);
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([
    { id: '1', origin: 'Bhanpur', destination: 'Lake View', timestamp: 'Today' },
    { id: '2', origin: 'MP Nagar', destination: 'Van Vihar', timestamp: 'Yesterday' },
  ]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsMounted(true);
      try {
        const storedTheme = localStorage.getItem('raasta_theme') as Theme | null;
        if (storedTheme === 'light' || storedTheme === 'dark') {
          setThemeState(storedTheme);
          document.documentElement.classList.toggle('dark', storedTheme === 'dark');
        } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
          setThemeState('dark');
          document.documentElement.classList.add('dark');
        }

        const storedLang = localStorage.getItem('raasta_language') as Language | null;
        if (storedLang === 'en' || storedLang === 'hi') {
          setLanguageState(storedLang);
        }

        const storedPlaces = localStorage.getItem('raasta_saved_places');
        if (storedPlaces) {
          const parsed = JSON.parse(storedPlaces);
          if (Array.isArray(parsed)) setSavedPlaceIds(parsed);
        }

        const storedRoutes = localStorage.getItem('raasta_saved_routes');
        if (storedRoutes) {
          const parsed = JSON.parse(storedRoutes);
          if (Array.isArray(parsed)) setSavedRouteIds(parsed);
        }
      } catch {
        // local storage unavailable or disabled
      }
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
    try {
      localStorage.setItem('raasta_theme', newTheme);
    } catch {}
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('raasta_language', lang);
    } catch {}
  };

  const t = (key: string): string => {
    const item = DICTIONARY[key];
    if (!item) return key;
    return item[language] || item.en;
  };

  const toggleSavePlace = (id: string) => {
    setSavedPlaceIds((prev) => {
      const next = prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id];
      try {
        localStorage.setItem('raasta_saved_places', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const isPlaceSaved = (id: string) => savedPlaceIds.includes(id);

  const toggleSaveRoute = (id: string) => {
    setSavedRouteIds((prev) => {
      const next = prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id];
      try {
        localStorage.setItem('raasta_saved_routes', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const isRouteSaved = (id: string) => savedRouteIds.includes(id);

  const addRecentSearch = (origin: string, destination: string) => {
    if (!origin.trim() || !destination.trim()) return;
    const newEntry: RecentSearch = {
      id: Date.now().toString(),
      origin,
      destination,
      timestamp: 'Just now',
    };
    setRecentSearches((prev) => [newEntry, ...prev.filter((s) => s.origin !== origin || s.destination !== destination)].slice(0, 5));
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        language,
        setLanguage,
        t,
        savedPlaceIds,
        toggleSavePlace,
        isPlaceSaved,
        savedRouteIds,
        toggleSaveRoute,
        isRouteSaved,
        activeTrip,
        setActiveTrip,
        recentSearches,
        addRecentSearch,
        clearRecentSearches,
        isMounted,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
