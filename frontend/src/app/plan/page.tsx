'use client';

import React, { useState, useMemo } from 'react';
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
import { BHOPAL_STOPS, BHOPAL_PLACES, TRAVEL_ALERTS } from '../../data/mockData';

export default function PlanPage() {
  const router = useRouter();
  const { t, recentSearches, addRecentSearch, clearRecentSearches } = useApp();

  const [origin, setOrigin] = useState('Bhanpur Bridge');
  const [destination, setDestination] = useState('Lake View / Boat Club');
  const [activeInput, setActiveInput] = useState<'origin' | 'destination' | null>(null);
  const [timeMode, setTimeMode] = useState<'now' | 'depart' | 'arrive'>('now');
  const [transitPreference, setTransitPreference] = useState<'all' | 'bus' | 'metro' | 'walk'>('all');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Suggestions pool based on stops and places
  const allSuggestions = useMemo(() => {
    const stops = BHOPAL_STOPS.map((s) => ({
      id: s.id,
      name: s.name,
      nameHi: s.nameHi,
      type: s.type,
      hint: s.landmarkHint || 'Transit Stop',
    }));
    const places = BHOPAL_PLACES.map((p) => ({
      id: p.id,
      name: p.name,
      nameHi: p.nameHi,
      type: 'place',
      hint: p.area,
    }));
    return [...stops, ...places];
  }, []);

  const filteredSuggestions = useMemo(() => {
    const query = activeInput === 'origin' ? origin : activeInput === 'destination' ? destination : '';
    if (!query.trim()) return allSuggestions.slice(0, 6);
    return allSuggestions.filter((item) =>
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.nameHi.includes(query) ||
      item.hint.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 6);
  }, [activeInput, origin, destination, allSuggestions]);

  const handleSwap = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
    setErrorMessage(null);
  };

  const handleUseCurrentLocation = () => {
    setOrigin('Current Location (Bhopal)');
    setActiveInput(null);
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

  const handlePreset = (dest: string) => {
    setDestination(dest);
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
    router.push(`/results?from=${encodeURIComponent(origin.trim())}&to=${encodeURIComponent(destination.trim())}&priority=${transitPreference}`);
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
                    {filteredSuggestions.map((item) => (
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
                    <span>Metro Preferred</span>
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

          {/* Quick Preset Destinations */}
          <div className="bg-white/80 dark:bg-[#1b1e34]/80 border border-[#e2e0ed] dark:border-[#30334a] rounded-[24px] p-5">
            <div className="text-xs font-bold text-[#777585] dark:text-[#918f9f] uppercase tracking-wider mb-3">
              Frequent Bhopal Hubs
            </div>
            <div className="flex flex-wrap gap-2">
              {['Bhopal Junction Railway Station', 'Lalghati Square', 'MP Nagar Zone 1', 'Van Vihar National Park', 'Taj-ul-Masajid'].map((hub) => (
                <button
                  key={hub}
                  type="button"
                  onClick={() => handlePreset(hub)}
                  className="px-3 py-1.5 rounded-full bg-[#f1effc] dark:bg-[#26283f] text-[#4a40c1] dark:text-[#c4c0ff] text-xs font-semibold hover:opacity-85 transition-opacity"
                >
                  {hub}
                </button>
              ))}
            </div>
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
                  Bhopal Transit Corridor Map
                </h3>
                <span className="text-[11px] text-[#777585] dark:text-[#918f9f]">
                  Interactive preview of central transit lines
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#2fbf71]/15 text-[#2fbf71] text-[10px] font-bold">
                Live Grid
              </span>
            </div>

            {/* Stylized SVG Map */}
            <div className="relative h-72 sm:h-80 w-full bg-[#e8edfb] dark:bg-[#090c21] overflow-hidden flex items-center justify-center">
              <svg className="w-full h-full" viewBox="0 0 400 300" fill="none">
                {/* Upper Lake (Bhojtal) shape */}
                <path
                  d="M 40 180 Q 90 140 150 170 T 210 210 Q 170 260 100 250 Z"
                  fill="#9fc2f5"
                  className="dark:fill-[#1a2d54]"
                  opacity="0.75"
                />
                <text x="75" y="210" fill="#3b5998" className="dark:fill-[#6e91d6]" fontSize="11" fontWeight="700">
                  Upper Lake
                </text>

                {/* Lower Lake */}
                <path
                  d="M 230 190 Q 260 170 290 195 T 270 230 Z"
                  fill="#9fc2f5"
                  className="dark:fill-[#1a2d54]"
                  opacity="0.6"
                />

                {/* Transit Route Polylines */}
                {/* Bus Route 311 (Purple Line) */}
                <path
                  d="M 60 40 L 130 90 L 170 140 L 220 180 L 160 210"
                  stroke="#635bdb"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray="6 3"
                />

                {/* Metro Orange Line */}
                <path
                  d="M 280 80 L 290 140 L 310 200 L 320 260"
                  stroke="#f5a524"
                  strokeWidth="5"
                  strokeLinecap="round"
                />

                {/* Key Stop Nodes */}
                {/* Bhanpur */}
                <circle cx="60" cy="40" r="6" fill="#4a40c1" stroke="#fff" strokeWidth="2" />
                <text x="70" y="44" fill="#161a33" className="dark:fill-white" fontSize="10" fontWeight="600">
                  Bhanpur
                </text>

                {/* Lalghati */}
                <circle cx="130" cy="90" r="7" fill="#635bdb" stroke="#fff" strokeWidth="2" />
                <text x="142" y="94" fill="#161a33" className="dark:fill-white" fontSize="10" fontWeight="700">
                  Lalghati Hub
                </text>

                {/* Kamla Park */}
                <circle cx="220" cy="180" r="6" fill="#2fbf71" stroke="#fff" strokeWidth="2" />
                <text x="230" y="184" fill="#161a33" className="dark:fill-white" fontSize="10" fontWeight="600">
                  Kamla Park
                </text>

                {/* Lake View Destination */}
                <circle cx="160" cy="210" r="7" fill="#e5484d" stroke="#fff" strokeWidth="2" />
                <text x="110" y="235" fill="#e5484d" fontSize="10" fontWeight="700">
                  Lake View / Boat Club
                </text>

                {/* MP Nagar */}
                <circle cx="290" cy="140" r="6" fill="#8a63f0" stroke="#fff" strokeWidth="2" />
                <text x="302" y="144" fill="#161a33" className="dark:fill-white" fontSize="10" fontWeight="600">
                  MP Nagar
                </text>
              </svg>

              {/* Map Legend Floating Tag */}
              <div className="absolute bottom-2 left-2 bg-white/85 dark:bg-[#1b1e34]/90 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-[#e2e0ed] dark:border-[#30334a] text-[10px] space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-1 bg-[#635bdb] rounded-full" />
                  <span className="text-[#474554] dark:text-[#c8c4d6]">Bus 311 (Lake View)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-1 bg-[#f5a524] rounded-full" />
                  <span className="text-[#474554] dark:text-[#c8c4d6]">Metro Orange Line</span>
                </div>
              </div>
            </div>

            <div className="p-3.5 bg-[#f8f9fc] dark:bg-[#171a2f] border-t border-[#e2e0ed] dark:border-[#30334a] flex items-center justify-between text-xs">
              <span className="text-[#777585] dark:text-[#918f9f]">Preview route on map</span>
              <span className="font-semibold text-[#4a40c1] dark:text-[#c4c0ff]">Bhopal Central Corridor</span>
            </div>
          </div>

          {/* Active Travel Alerts */}
          <div className="bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-[28px] p-5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#f5a524] uppercase tracking-wider mb-3">
              <AlertCircle className="w-4 h-4" />
              <span>Verified Travel Advisories</span>
            </div>
            <div className="space-y-3">
              {TRAVEL_ALERTS.map((alert) => (
                <div
                  key={alert.id}
                  className="p-3.5 rounded-2xl bg-[#f8f9fc] dark:bg-[#0e1126] border border-[#e2e0ed] dark:border-[#26283f]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-bold text-[#161a33] dark:text-[#dfe0fe]">
                      {alert.title}
                    </h4>
                    <span className="text-[10px] text-[#777585] dark:text-[#918f9f] shrink-0">{alert.postedAt}</span>
                  </div>
                  <p className="text-[11px] text-[#474554] dark:text-[#c8c4d6] mt-1 leading-relaxed">
                    {alert.description}
                  </p>
                  {alert.affectedRoute && (
                    <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0ff] text-[10px] font-bold">
                      Affects: {alert.affectedRoute}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
