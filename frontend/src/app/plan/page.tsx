'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowRight, 
  ArrowUpDown, 
  MapPin, 
  Navigation, 
  Crosshair, 
  Bus, 
  Train, 
  Footprints, 
  AlertCircle, 
  History, 
  SlidersHorizontal,
  X,
  Check
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { TransitSearchItem } from '../../types';

export default function PlanPage() {
  const router = useRouter();
  const { t, recentSearches, addRecentSearch, clearRecentSearches } = useApp();

  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [activeInput, setActiveInput] = useState<'origin' | 'destination' | null>(null);
  const [timeMode, setTimeMode] = useState<'now' | 'depart' | 'arrive'>('now');
  const [transitPreference, setTransitPreference] = useState<'all' | 'bus' | 'metro' | 'walk'>('all');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<TransitSearchItem[]>([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState<string | null>(null);
  const currentQuery = activeInput === 'origin' ? origin : activeInput === 'destination' ? destination : '';
  const visibleSuggestions = currentQuery.trim().length >= 2 ? suggestions : [];

  useEffect(() => {
    const destinationFromLink = new URLSearchParams(window.location.search).get('to');
    const timer = window.setTimeout(() => {
      if (destinationFromLink && !destination.trim()) setDestination(destinationFromLink.slice(0, 100));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [destination]);

  useEffect(() => {
    const query = currentQuery.trim();
    if (query.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSuggestionsLoading(true);
      setSuggestionsError(null);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        const payload = await response.json();
        if (!response.ok || !payload.success) throw new Error(payload.error?.message || 'Suggestions are unavailable.');
        setSuggestions(payload.data.items as TransitSearchItem[]);
      } catch (error) {
        if (!controller.signal.aborted) {
          setSuggestions([]);
          setSuggestionsError(error instanceof Error ? error.message : 'Suggestions are unavailable.');
        }
      } finally {
        if (!controller.signal.aborted) setSuggestionsLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [currentQuery]);

  const handleSwap = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
    setErrorMessage(null);
  };

  const handleUseCurrentLocation = () => {
    setErrorMessage('Current-location routing is not connected yet. Enter a published stop or place instead.');
  };

  const handleSelectSuggestion = (name: string) => {
    if (activeInput === 'origin') {
      setOrigin(name);
    } else if (activeInput === 'destination') {
      setDestination(name);
    }
    setActiveInput(null);
    setErrorMessage(null);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin.trim() || !destination.trim()) {
      setErrorMessage('Please provide both starting point and destination.');
      return;
    }
    if (origin.trim().toLowerCase() === destination.trim().toLowerCase()) {
      setErrorMessage('Starting point and destination cannot be identical.');
      return;
    }
    setErrorMessage(null);
    addRecentSearch(origin.trim(), destination.trim());
    router.push(`/results?from=${encodeURIComponent(origin.trim())}&to=${encodeURIComponent(destination.trim())}&mode=${transitPreference}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
      {/* Page Header */}
      <div className="mb-6 md:mb-8 text-center md:text-left">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0ff] text-xs font-bold mb-2">
          <Navigation className="w-3.5 h-3.5" />
          <span>Multimodal Trip Planner</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#161a33] dark:text-[#dfe0fe] tracking-tight">
          Plan Your Bhopal Journey
        </h1>
        <p className="text-sm text-[#474554] dark:text-[#c8c4d6] mt-1 max-w-xl">
          Enter any two points in Bhopal to discover synchronized bus, metro, and walking combinations.
        </p>
      </div>

      {/* Main Grid: Responsive 2-Column Desktop / Single-Column Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* =========================================================================
            LEFT COLUMN: JOURNEY INPUT FORM & PREFERENCES (7 Cols on Desktop)
            ========================================================================= */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Planning Card */}
          <div className="bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-[28px] p-5 sm:p-7 shadow-lg shadow-black/5 dark:shadow-black/25">
            <form onSubmit={handleSearch} className="space-y-5">
              {/* Error Notice */}
              {errorMessage && (
                <div className="flex items-center gap-2 p-3 rounded-2xl bg-[#ffdad6] text-[#93000a] text-xs font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Location Input Group */}
              <div className="space-y-3 relative">
                {/* Origin Input */}
                <div className="relative">
                  <div className="flex items-center justify-between text-xs font-bold text-[#777585] dark:text-[#918f9f] mb-1.5">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#4a40c1] dark:bg-[#c4c0ff]" />
                      {t('from')}
                    </span>
                    <button
                      type="button"
                      onClick={handleUseCurrentLocation}
                      className="text-[#4a40c1] dark:text-[#c4c0ff] hover:underline flex items-center gap-1 text-[11px]"
                    >
                      <Crosshair className="w-3 h-3" />
                      <span>{t('useCurrentLocation')}</span>
                    </button>
                  </div>
                  <div className="relative flex items-center">
                    <MapPin className="absolute left-3.5 w-4 h-4 text-[#4a40c1] dark:text-[#c4c0ff] pointer-events-none" />
                    <input
                      type="text"
                      value={origin}
                      onChange={(e) => setOrigin(e.target.value)}
                      onFocus={() => setActiveInput('origin')}
                      placeholder="Enter boarding stop or landmark..."
                      className="w-full pl-10 pr-9 py-3 rounded-2xl bg-[#f8f9fc] dark:bg-[#0e1126] border border-[#e2e0ed] dark:border-[#26283f] text-sm font-semibold text-[#161a33] dark:text-[#dfe0fe] placeholder-[#918f9f] focus:outline-none focus:border-[#4a40c1] dark:focus:border-[#c4c0ff] transition-colors"
                    />
                    {origin && (
                      <button
                        type="button"
                        onClick={() => setOrigin('')}
                        className="absolute right-3 text-[#777585] hover:text-[#161a33] dark:hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Swap Divider Button */}
                <div className="flex justify-center -my-1 relative z-10">
                  <button
                    type="button"
                    onClick={handleSwap}
                    className="p-2 rounded-full bg-white dark:bg-[#26283f] border border-[#e2e0ed] dark:border-[#30334a] text-[#4a40c1] dark:text-[#c4c0ff] shadow-sm hover:scale-110 active:scale-95 transition-all"
                    title={t('swap')}
                  >
                    <ArrowUpDown className="w-4 h-4" />
                  </button>
                </div>

                {/* Destination Input */}
                <div className="relative">
                  <div className="flex items-center justify-between text-xs font-bold text-[#777585] dark:text-[#918f9f] mb-1.5">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#2fbf71]" />
                      {t('to')}
                    </span>
                  </div>
                  <div className="relative flex items-center">
                    <Navigation className="absolute left-3.5 w-4 h-4 text-[#2fbf71] pointer-events-none" />
                    <input
                      type="text"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      onFocus={() => setActiveInput('destination')}
                      placeholder="Enter destination stop or landmark..."
                      className="w-full pl-10 pr-9 py-3 rounded-2xl bg-[#f8f9fc] dark:bg-[#0e1126] border border-[#e2e0ed] dark:border-[#26283f] text-sm font-semibold text-[#161a33] dark:text-[#dfe0fe] placeholder-[#918f9f] focus:outline-none focus:border-[#2fbf71] transition-colors"
                    />
                    {destination && (
                      <button
                        type="button"
                        onClick={() => setDestination('')}
                        className="absolute right-3 text-[#777585] hover:text-[#161a33] dark:hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Autocomplete Dropdown List */}
                {activeInput && (
                  <div className="absolute top-full left-0 right-0 z-30 mt-1 bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-2xl shadow-xl p-2 max-h-60 overflow-y-auto">
                    <div className="flex items-center justify-between px-3 py-1.5 text-[11px] font-bold text-[#777585] dark:text-[#918f9f] border-b border-[#e2e0ed] dark:border-[#30334a]">
                      <span>Suggestions for {activeInput === 'origin' ? 'Starting Point' : 'Destination'}</span>
                      <button
                        type="button"
                        onClick={() => setActiveInput(null)}
                        className="hover:text-red-500"
                      >
                        Close
                      </button>
                    </div>
                    {currentQuery.trim().length < 2 && <p className="px-3 py-3 text-xs text-[#777585] dark:text-[#918f9f]">Enter at least two characters to search published stops and places.</p>}
                    {suggestionsLoading && <p className="px-3 py-3 text-xs text-[#777585] dark:text-[#918f9f]">Searching published locations…</p>}
                    {suggestionsError && <p className="px-3 py-3 text-xs text-red-600">{suggestionsError}</p>}
                    {!suggestionsLoading && !suggestionsError && currentQuery.trim().length >= 2 && visibleSuggestions.length === 0 && <p className="px-3 py-3 text-xs text-[#777585] dark:text-[#918f9f]">No published matches found.</p>}
                    {visibleSuggestions.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectSuggestion(item.name)}
                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#f1effc] dark:hover:bg-[#26283f] flex items-center justify-between gap-2 text-xs transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-[#4a40c1] dark:text-[#c4c0ff] shrink-0" />
                          <div>
                            <span className="font-semibold text-[#161a33] dark:text-[#dfe0fe]">{item.name}</span>
                            <span className="text-[10px] text-[#777585] dark:text-[#918f9f] ml-1.5">{item.nameHi}</span>
                          </div>
                        </div>
                        <span className="text-[10px] text-[#777585] dark:text-[#918f9f] shrink-0">{item.hint}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Time Mode Segmented Control */}
              <div>
                <label className="block text-[11px] font-bold text-[#777585] dark:text-[#918f9f] uppercase tracking-wider mb-2">
                  Departure Time
                </label>
                <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-[#f8f9fc] dark:bg-[#0e1126] border border-[#e2e0ed] dark:border-[#26283f]">
                  <button
                    type="button"
                    onClick={() => setTimeMode('now')}
                    className={`py-2 rounded-xl text-xs font-bold transition-all ${
                      timeMode === 'now'
                        ? 'bg-white dark:bg-[#26283f] text-[#4a40c1] dark:text-[#c4c0ff] shadow-xs'
                        : 'text-[#777585] dark:text-[#918f9f]'
                    }`}
                  >
                    Depart Now
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimeMode('depart')}
                    className={`py-2 rounded-xl text-xs font-bold transition-all ${
                      timeMode === 'depart'
                        ? 'bg-white dark:bg-[#26283f] text-[#4a40c1] dark:text-[#c4c0ff] shadow-xs'
                        : 'text-[#777585] dark:text-[#918f9f]'
                    }`}
                  >
                    Depart At...
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimeMode('arrive')}
                    className={`py-2 rounded-xl text-xs font-bold transition-all ${
                      timeMode === 'arrive'
                        ? 'bg-white dark:bg-[#26283f] text-[#4a40c1] dark:text-[#c4c0ff] shadow-xs'
                        : 'text-[#777585] dark:text-[#918f9f]'
                    }`}
                  >
                    Arrive By...
                  </button>
                </div>
              </div>

              {/* Transit Mode Filters */}
              <div>
                <label className="block text-[11px] font-bold text-[#777585] dark:text-[#918f9f] uppercase tracking-wider mb-2 flex items-center justify-between">
                  <span>Routing Preferences</span>
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setTransitPreference('all')}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      transitPreference === 'all'
                        ? 'bg-[#4a40c1] text-white border-[#4a40c1]'
                        : 'bg-white dark:bg-[#1b1e34] text-[#474554] dark:text-[#c8c4d6] border-[#e2e0ed] dark:border-[#30334a]'
                    }`}
                  >
                    {transitPreference === 'all' && <Check className="w-3 h-3" />}
                    <span>All Modes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransitPreference('bus')}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      transitPreference === 'bus'
                        ? 'bg-[#4a40c1] text-white border-[#4a40c1]'
                        : 'bg-white dark:bg-[#1b1e34] text-[#474554] dark:text-[#c8c4d6] border-[#e2e0ed] dark:border-[#30334a]'
                    }`}
                  >
                    <Bus className="w-3.5 h-3.5" />
                    <span>Bus Only</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransitPreference('metro')}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      transitPreference === 'metro'
                        ? 'bg-[#4a40c1] text-white border-[#4a40c1]'
                        : 'bg-white dark:bg-[#1b1e34] text-[#474554] dark:text-[#c8c4d6] border-[#e2e0ed] dark:border-[#30334a]'
                    }`}
                  >
                    <Train className="w-3.5 h-3.5" />
                    <span>Metro Only</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransitPreference('walk')}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      transitPreference === 'walk'
                        ? 'bg-[#4a40c1] text-white border-[#4a40c1]'
                        : 'bg-white dark:bg-[#1b1e34] text-[#474554] dark:text-[#c8c4d6] border-[#e2e0ed] dark:border-[#30334a]'
                    }`}
                  >
                    <Footprints className="w-3.5 h-3.5" />
                    <span>Less Walking</span>
                  </button>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                className="w-full py-4 rounded-full bg-gradient-to-r from-[#4a40c1] via-[#635bdb] to-[#8a63f0] hover:opacity-95 text-white font-extrabold text-sm shadow-md shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <span>Find Route Alternatives</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <div className="bg-white/80 dark:bg-[#1b1e34]/80 border border-[#e2e0ed] dark:border-[#30334a] rounded-[24px] p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#777585] dark:text-[#918f9f] uppercase tracking-wider">
                  <History className="w-3.5 h-3.5" />
                  <span>Recent Searches</span>
                </div>
                <button
                  onClick={clearRecentSearches}
                  className="text-[11px] font-semibold text-[#777585] hover:text-red-500"
                >
                  Clear All
                </button>
              </div>
              <div className="space-y-2">
                {recentSearches.map((search) => (
                  <button
                    key={search.id}
                    onClick={() => {
                      setOrigin(search.origin);
                      setDestination(search.destination);
                    }}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl bg-[#f8f9fc] dark:bg-[#0e1126] hover:bg-[#e6e6ff] dark:hover:bg-[#26283f] flex items-center justify-between text-xs font-semibold transition-colors"
                  >
                    <span className="text-[#161a33] dark:text-[#dfe0fe]">
                      {search.origin} → {search.destination}
                    </span>
                    <span className="text-[10px] text-[#777585] dark:text-[#918f9f]">{search.timestamp}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* =========================================================================
            RIGHT COLUMN: STYLIZED MAP PREVIEW & LIVE ADVISORIES (5 Cols on Desktop)
            ========================================================================= */}
        <div className="lg:col-span-5 space-y-6">
          {/* Interactive Stylized Transit Map Canvas */}
          <div className="bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-[28px] overflow-hidden shadow-lg shadow-black/5 dark:shadow-black/25">
            <div className="p-4 border-b border-[#e2e0ed] dark:border-[#30334a] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#161a33] dark:text-[#dfe0fe]">
                  Route Map
                </h3>
                <span className="text-[11px] text-[#777585] dark:text-[#918f9f]">
                  Map preview is not available yet
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#2fbf71]/15 text-[#2fbf71] text-[10px] font-bold">
                Unavailable
              </span>
            </div>

            <div className="relative h-72 sm:h-80 w-full bg-[#e8edfb] dark:bg-[#090c21] flex items-center justify-center p-8 text-center">
              <p className="max-w-sm text-sm text-[#474554] dark:text-[#c8c4d6]">A map will appear when a map provider and published route geometry are available.</p>
            </div>

            <div className="p-3.5 bg-[#f8f9fc] dark:bg-[#171a2f] border-t border-[#e2e0ed] dark:border-[#30334a] flex items-center justify-between text-xs">
              <span className="text-[#777585] dark:text-[#918f9f]">Route geometry</span>
              <span className="font-semibold text-[#4a40c1] dark:text-[#c4c0ff]">Unavailable</span>
            </div>
          </div>

          {/* Active Travel Alerts */}
          <div className="bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-[28px] p-5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#f5a524] uppercase tracking-wider mb-3">
              <AlertCircle className="w-4 h-4" />
              <span>Service Advisories</span>
            </div>
            <p className="rounded-2xl bg-[#f8f9fc] dark:bg-[#0e1126] border border-[#e2e0ed] dark:border-[#26283f] p-3.5 text-[11px] text-[#474554] dark:text-[#c8c4d6]">Service alerts are not connected to this search view yet.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
