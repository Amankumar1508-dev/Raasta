'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { 
  Search, 
  X, 
  Heart, 
  Bus, 
  Clock, 
  ArrowRight, 
  SlidersHorizontal,
  Compass,
  CheckCircle2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BHOPAL_PLACES } from '../../data/mockData';

const CATEGORIES = [
  'All',
  'Popular',
  'Lakes',
  'Heritage',
  'Museums',
  'Temples',
  'Parks and Nature',
  'Family',
  'Free',
];

export default function ExplorePage() {
  const { toggleSavePlace, isPlaceSaved } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [transitFilter, setTransitFilter] = useState<'all' | 'bus' | 'metro'>('all');
  const [sortBy, setSortBy] = useState<'popularity' | 'fee' | 'duration'>('popularity');
  const [activePlaceId, setActivePlaceId] = useState<string | null>(null);

  // Filter destinations
  const filteredPlaces = useMemo(() => {
    return BHOPAL_PLACES.filter((place) => {
      // Search query
      const matchesSearch =
        !searchQuery.trim() ||
        place.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        place.nameHi.includes(searchQuery) ||
        place.area.toLowerCase().includes(searchQuery.toLowerCase()) ||
        place.description.toLowerCase().includes(searchQuery.toLowerCase());

      // Category filter
      const matchesCategory =
        selectedCategory === 'All' ||
        place.category.toLowerCase() === selectedCategory.toLowerCase() ||
        (selectedCategory === 'Free' && place.entryFee.toLowerCase().includes('free'));

      // Transit filter
      const matchesTransit =
        transitFilter === 'all' ||
        (transitFilter === 'bus' && place.transitOptions.some((opt) => opt.toLowerCase().includes('bus'))) ||
        (transitFilter === 'metro' && place.transitOptions.some((opt) => opt.toLowerCase().includes('metro')));

      return matchesSearch && matchesCategory && matchesTransit;
    }).sort((a, b) => {
      if (sortBy === 'fee') {
        const aFree = a.entryFee.toLowerCase().includes('free') ? 0 : 20;
        const bFree = b.entryFee.toLowerCase().includes('free') ? 0 : 20;
        return aFree - bFree;
      }
      if (sortBy === 'duration') {
        return a.estimatedVisitDurationMinutes - b.estimatedVisitDurationMinutes;
      }
      return 0; // Default order
    });
  }, [searchQuery, selectedCategory, transitFilter, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
      {/* Header & Status Ribbon */}
      <div className="mb-6 md:mb-8 text-center md:text-left">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0ff] text-xs font-bold mb-2">
          <Compass className="w-3.5 h-3.5" />
          <span>Bhopal City Discovery</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#161a33] dark:text-[#dfe0fe] tracking-tight">
          Explore Bhopal by Public Transit
        </h1>
        <p className="text-sm text-[#474554] dark:text-[#c8c4d6] mt-1 max-w-2xl">
          Discover historic landmarks, peaceful lakes, and culture spots with clear transport connections and estimated travel times.
        </p>

        {/* Live Network Status Ribbon */}
        <div className="mt-4 inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] text-xs font-semibold text-[#161a33] dark:text-[#dfe0fe] shadow-xs">
          <span className="w-2 h-2 rounded-full bg-[#2fbf71] animate-pulse" />
          <span>Bhopal Transit Corridors Active</span>
          <span className="text-[#777585] dark:text-[#918f9f] hidden sm:inline">• BRTS & Metro operating normal frequency</span>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-[26px] p-4 sm:p-6 mb-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 items-center">
          {/* Search Bar */}
          <div className="relative flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-[#777585] dark:text-[#918f9f] pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search places (e.g. Upper Lake, Van Vihar, Shamla Hills)..."
              className="w-full pl-10 pr-9 py-3 rounded-2xl bg-[#f8f9fc] dark:bg-[#0e1126] border border-[#e2e0ed] dark:border-[#26283f] text-sm font-semibold text-[#161a33] dark:text-[#dfe0fe] placeholder-[#918f9f] focus:outline-none focus:border-[#4a40c1] dark:focus:border-[#c4c0ff] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 text-[#777585] hover:text-[#161a33] dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick Filter Selectors */}
          <div className="flex items-center gap-3 justify-between md:justify-end">
            {/* Transit Mode Filter */}
            <div className="flex items-center gap-1 p-1 rounded-2xl bg-[#f8f9fc] dark:bg-[#0e1126] border border-[#e2e0ed] dark:border-[#26283f] text-xs font-bold">
              <button
                type="button"
                onClick={() => setTransitFilter('all')}
                className={`px-3 py-1.5 rounded-xl transition-colors ${transitFilter === 'all' ? 'bg-[#4a40c1] text-white' : 'text-[#777585]'}`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setTransitFilter('bus')}
                className={`px-3 py-1.5 rounded-xl transition-colors ${transitFilter === 'bus' ? 'bg-[#4a40c1] text-white' : 'text-[#777585]'}`}
              >
                Bus
              </button>
              <button
                type="button"
                onClick={() => setTransitFilter('metro')}
                className={`px-3 py-1.5 rounded-xl transition-colors ${transitFilter === 'metro' ? 'bg-[#4a40c1] text-white' : 'text-[#777585]'}`}
              >
                Metro
              </button>
            </div>

            {/* Sort Selector */}
            <div className="flex items-center gap-1.5 text-xs text-[#777585] dark:text-[#918f9f]">
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'popularity' | 'fee' | 'duration')}
                className="bg-transparent text-xs font-semibold text-[#161a33] dark:text-[#dfe0fe] focus:outline-none cursor-pointer"
              >
                <option value="popularity">Popular</option>
                <option value="fee">Lowest Entry Fee</option>
                <option value="duration">Visit Duration</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Chips Bar */}
        <div className="mt-4 pt-4 border-t border-[#e2e0ed] dark:border-[#30334a] flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-[#4a40c1] to-[#635bdb] text-white shadow-xs'
                  : 'bg-[#f1effc] dark:bg-[#26283f] text-[#474554] dark:text-[#c8c4d6] hover:bg-[#e6e6ff] dark:hover:bg-[#30334a]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Layout: Grid + Panoramic Map (Desktop Split) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* =========================================================================
            DESTINATION CARDS GRID (7 Cols on Desktop)
            ========================================================================= */}
        <div className="lg:col-span-8">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-[#777585] dark:text-[#918f9f] uppercase tracking-wider">
              Showing {filteredPlaces.length} Destinations
            </span>
            {(searchQuery || selectedCategory !== 'All' || transitFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setTransitFilter('all');
                }}
                className="text-xs font-semibold text-[#4a40c1] dark:text-[#c4c0ff] hover:underline"
              >
                Reset Filters
              </button>
            )}
          </div>

          {filteredPlaces.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-[28px] p-8">
              <Compass className="w-12 h-12 text-[#918f9f] mx-auto mb-3" />
              <h3 className="text-base font-bold text-[#161a33] dark:text-[#dfe0fe]">
                No destinations found
              </h3>
              <p className="text-xs text-[#777585] dark:text-[#918f9f] mt-1">
                Try searching for another location or reset your category filters.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setTransitFilter('all');
                }}
                className="mt-4 px-5 py-2 rounded-full bg-[#4a40c1] text-white text-xs font-bold hover:opacity-90"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {filteredPlaces.map((place) => {
                const saved = isPlaceSaved(place.id);
                return (
                  <div
                    key={place.id}
                    onMouseEnter={() => setActivePlaceId(place.id)}
                    className="group bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-[26px] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
                  >
                    {/* Destination Photo Banner */}
                    <div className="relative h-48 w-full overflow-hidden bg-[#e6e6ff] dark:bg-[#26283f]">
                      <div
                        className="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-300"
                        style={{ backgroundImage: `url(${place.imageUrl})` }}
                      />
                      {/* Category Tag */}
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[11px] font-bold text-white">
                        {place.category}
                      </div>

                      {/* Entry Fee Badge */}
                      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#2fbf71] text-[11px] font-bold text-white shadow-xs">
                        {place.entryFee.includes('Free') ? 'Free' : place.entryFee}
                      </div>

                      {/* Save / Bookmark Button */}
                      <button
                        onClick={() => toggleSavePlace(place.id)}
                        className={`absolute bottom-3 right-3 p-2 rounded-full backdrop-blur-md transition-all ${
                          saved
                            ? 'bg-red-500 text-white'
                            : 'bg-white/80 dark:bg-black/60 text-[#161a33] dark:text-white hover:scale-110'
                        }`}
                        title={saved ? 'Remove Bookmark' : 'Save Destination'}
                      >
                        <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    {/* Card Content */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-base font-bold text-[#161a33] dark:text-[#dfe0fe] group-hover:text-[#4a40c1] dark:group-hover:text-[#c4c0ff] transition-colors">
                            {place.name}
                          </h3>
                        </div>
                        <div className="text-[11px] font-semibold text-[#777585] dark:text-[#918f9f] mt-0.5">
                          {place.nameHi} • {place.area}
                        </div>
                        <p className="text-xs text-[#474554] dark:text-[#c8c4d6] mt-2 line-clamp-2 leading-relaxed">
                          {place.shortDescription}
                        </p>
                      </div>

                      {/* Transit Details & Action Footer */}
                      <div className="mt-4 pt-3 border-t border-[#e2e0ed] dark:border-[#30334a] space-y-2.5">
                        <div className="flex items-center justify-between text-xs text-[#777585] dark:text-[#918f9f]">
                          <div className="flex items-center gap-1.5 truncate max-w-[180px]">
                            <Bus className="w-3.5 h-3.5 text-[#4a40c1] dark:text-[#c4c0ff] shrink-0" />
                            <span className="truncate">{place.nearestStop}</span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Clock className="w-3 h-3 text-[#f5a524]" />
                            <span>{place.estimatedVisitDurationMinutes}m</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <Link
                            href={`/place/${place.id}`}
                            className="flex-1 py-2 rounded-xl bg-[#f1effc] dark:bg-[#26283f] text-[#4a40c1] dark:text-[#c4c0ff] hover:opacity-90 text-xs font-bold text-center transition-colors"
                          >
                            Details
                          </Link>
                          <Link
                            href={`/plan?to=${encodeURIComponent(place.name)}`}
                            className="flex-1 py-2 rounded-xl bg-gradient-to-r from-[#4a40c1] to-[#635bdb] text-white hover:opacity-95 text-xs font-bold text-center flex items-center justify-center gap-1 transition-opacity"
                          >
                            <span>Plan Route</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* =========================================================================
            PANORAMIC CITY MAP PREVIEW (4 Cols on Desktop)
            ========================================================================= */}
        <div className="lg:col-span-4 sticky top-24 space-y-6 hidden lg:block">
          <div className="bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-[28px] overflow-hidden shadow-lg">
            <div className="p-4 border-b border-[#e2e0ed] dark:border-[#30334a]">
              <h3 className="text-sm font-bold text-[#161a33] dark:text-[#dfe0fe]">
                Bhopal Tourist Corridor Map
              </h3>
              <p className="text-[11px] text-[#777585] dark:text-[#918f9f]">
                Landmark clusters across Bhopal
              </p>
            </div>

            {/* Stylized SVG Map */}
            <div className="relative h-80 w-full bg-[#e8edfb] dark:bg-[#090c21] p-2 flex items-center justify-center">
              <svg className="w-full h-full" viewBox="0 0 320 280" fill="none">
                {/* Upper Lake (Bhojtal) */}
                <path
                  d="M 30 160 Q 70 120 120 150 T 170 190 Q 140 230 80 220 Z"
                  fill="#9fc2f5"
                  className="dark:fill-[#1a2d54]"
                  opacity="0.8"
                />
                <text x="55" y="190" fill="#3b5998" className="dark:fill-[#6e91d6]" fontSize="10" fontWeight="700">
                  Upper Lake
                </text>

                {/* Lower Lake */}
                <path
                  d="M 180 170 Q 210 150 240 170 T 220 200 Z"
                  fill="#9fc2f5"
                  className="dark:fill-[#1a2d54]"
                  opacity="0.6"
                />

                {/* Road / Bus Corridor Lines */}
                <path d="M 40 40 L 100 80 L 130 130 L 175 160 L 140 190" stroke="#635bdb" strokeWidth="3" strokeDasharray="4 2" />
                <path d="M 230 70 L 240 120 L 260 170 L 270 230" stroke="#f5a524" strokeWidth="4" />

                {/* Pinned Destinations */}
                {/* Upper Lake Boat Club */}
                <circle cx="140" cy="190" r={activePlaceId === 'upper-lake' ? '8' : '5'} fill="#4a40c1" stroke="#fff" strokeWidth="2" />
                <text x="100" y="215" fill="#161a33" className="dark:fill-white" fontSize="9" fontWeight="700">Upper Lake</text>

                {/* Van Vihar */}
                <circle cx="80" cy="220" r={activePlaceId === 'van-vihar' ? '8' : '5'} fill="#2fbf71" stroke="#fff" strokeWidth="2" />
                <text x="50" y="240" fill="#2fbf71" fontSize="9" fontWeight="700">Van Vihar</text>

                {/* Taj-ul-Masajid */}
                <circle cx="100" cy="80" r={activePlaceId === 'taj-ul-masajid' ? '8' : '5'} fill="#8a63f0" stroke="#fff" strokeWidth="2" />
                <text x="112" y="84" fill="#161a33" className="dark:fill-white" fontSize="9" fontWeight="700">Taj-ul-Masajid</text>

                {/* Bharat Bhavan */}
                <circle cx="160" cy="155" r={activePlaceId === 'bharat-bhavan' ? '8' : '5'} fill="#f5a524" stroke="#fff" strokeWidth="2" />
                <text x="170" y="152" fill="#161a33" className="dark:fill-white" fontSize="9" fontWeight="600">Bharat Bhavan</text>

                {/* Birla Mandir */}
                <circle cx="230" cy="140" r={activePlaceId === 'birla-mandir' ? '8' : '5'} fill="#e5484d" stroke="#fff" strokeWidth="2" />
                <text x="240" y="144" fill="#161a33" className="dark:fill-white" fontSize="9" fontWeight="600">Birla Mandir</text>
              </svg>
            </div>

            <div className="p-4 bg-[#f8f9fc] dark:bg-[#171a2f] border-t border-[#e2e0ed] dark:border-[#30334a] text-xs">
              <div className="flex items-center gap-2 font-bold text-[#161a33] dark:text-[#dfe0fe]">
                <CheckCircle2 className="w-4 h-4 text-[#2fbf71]" />
                <span>All places accessible via City Bus</span>
              </div>
              <p className="text-[11px] text-[#777585] dark:text-[#918f9f] mt-1">
                Select any destination card to highlight its corridor on the map.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
