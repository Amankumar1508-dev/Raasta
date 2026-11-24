'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ArrowRight, 
  ArrowUpDown, 
  Bus, 
  MapPin, 
  Sparkles, 
  Navigation, 
  Clock, 
  CheckCircle2 
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BHOPAL_PLACES } from '../data/mockData';

export default function HomePage() {
  const router = useRouter();
  const { t } = useApp();
  const [origin, setOrigin] = useState('Bhanpur Bridge');
  const [destination, setDestination] = useState('Lake View / Boat Club');

  const handleSwap = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/results?from=${encodeURIComponent(origin)}&to=${encodeURIComponent(destination)}`);
  };

  const setShortcut = (from: string, to: string) => {
    setOrigin(from);
    setDestination(to);
  };

  const trendingDestinations = BHOPAL_PLACES.slice(0, 4);

  return (
    <div className="w-full">
      {/* =========================================================================
          HERO & QUICK PLAN SECTION
          ========================================================================= */}
      <section className="relative overflow-hidden pt-6 pb-12 md:py-16 bg-gradient-to-b from-[#f1effc]/50 via-transparent to-transparent dark:from-[#171a2f]/40 dark:via-transparent dark:to-transparent">
        {/* Subtle background glow effect */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-gradient-to-tr from-[#635bdb]/15 via-[#8a63f0]/10 to-transparent blur-3xl pointer-events-none rounded-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
            {/* Live Telemetry Pulse Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-xs mb-6">
              <span className="w-2 h-2 rounded-full bg-[#2fbf71] animate-ping" />
              <span className="text-xs font-bold text-[#161a33] dark:text-[#dfe0fe]">
                Bhopal Smart Transit Active
              </span>
              <span className="text-xs text-[#777585] dark:text-[#918f9f] hidden sm:inline">
                • 42 Bus Routes • Orange Metro Line
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-[#161a33] dark:text-[#dfe0fe] leading-[1.15]">
              Bhopal ghoomo, <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-[#4a40c1] via-[#635bdb] to-[#8a63f0] bg-clip-text text-transparent">
                smartly aur aasaani se.
              </span>
            </h1>

            {/* Subheading */}
            <p className="mt-4 text-base sm:text-lg text-[#474554] dark:text-[#c8c4d6] max-w-2xl">
              Discover convenient, lower-cost journeys combining city buses, metro, walking, and short feeder rides. Never pay expensive single rides again.
            </p>
          </div>

          {/* Quick Route Search Bento Card */}
          <div className="mt-8 max-w-2xl mx-auto bg-white/90 dark:bg-[#1b1e34]/95 backdrop-blur-xl border border-[#e2e0ed] dark:border-[#30334a] rounded-[28px] p-5 sm:p-7 shadow-xl shadow-black/5 dark:shadow-black/20">
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3">
                {/* Origin Field */}
                <div className="relative">
                  <label className="block text-[11px] font-bold text-[#777585] dark:text-[#918f9f] uppercase tracking-wider mb-1">
                    {t('from')}
                  </label>
                  <div className="flex items-center gap-2.5 px-3.5 py-3 rounded-2xl bg-[#f8f9fc] dark:bg-[#0e1126] border border-[#e2e0ed] dark:border-[#26283f] focus-within:border-[#4a40c1] dark:focus-within:border-[#c4c0ff] transition-colors">
                    <MapPin className="w-4 h-4 text-[#4a40c1] dark:text-[#c4c0ff] shrink-0" />
                    <input
                      type="text"
                      value={origin}
                      onChange={(e) => setOrigin(e.target.value)}
                      placeholder="Enter starting location..."
                      className="w-full bg-transparent text-sm font-semibold text-[#161a33] dark:text-[#dfe0fe] placeholder-[#918f9f] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Swap Button */}
                <div className="flex justify-center -my-1 sm:my-0 sm:pt-5">
                  <button
                    type="button"
                    onClick={handleSwap}
                    className="p-2.5 rounded-full bg-[#e6e6ff] dark:bg-[#26283f] text-[#4a40c1] dark:text-[#c4c0ff] hover:scale-105 active:scale-95 transition-transform"
                    title={t('swap')}
                  >
                    <ArrowUpDown className="w-4 h-4" />
                  </button>
                </div>

                {/* Destination Field */}
                <div className="relative">
                  <label className="block text-[11px] font-bold text-[#777585] dark:text-[#918f9f] uppercase tracking-wider mb-1">
                    {t('to')}
                  </label>
                  <div className="flex items-center gap-2.5 px-3.5 py-3 rounded-2xl bg-[#f8f9fc] dark:bg-[#0e1126] border border-[#e2e0ed] dark:border-[#26283f] focus-within:border-[#4a40c1] dark:focus-within:border-[#c4c0ff] transition-colors">
                    <Navigation className="w-4 h-4 text-[#2fbf71] shrink-0" />
                    <input
                      type="text"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="Enter destination..."
                      className="w-full bg-transparent text-sm font-semibold text-[#161a33] dark:text-[#dfe0fe] placeholder-[#918f9f] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Action & Shortcuts Row */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                {/* Popular Route Shortcuts */}
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <span className="text-[#777585] dark:text-[#918f9f] font-medium text-[11px]">Popular:</span>
                  <button
                    type="button"
                    onClick={() => setShortcut('Bhanpur', 'Lake View')}
                    className="px-2.5 py-1 rounded-full bg-[#f1effc] dark:bg-[#26283f] text-[#4a40c1] dark:text-[#c4c0ff] text-[11px] font-semibold hover:opacity-80 transition-opacity"
                  >
                    Bhanpur → Lake View
                  </button>
                  <button
                    type="button"
                    onClick={() => setShortcut('MP Nagar', 'Van Vihar')}
                    className="px-2.5 py-1 rounded-full bg-[#f1effc] dark:bg-[#26283f] text-[#4a40c1] dark:text-[#c4c0ff] text-[11px] font-semibold hover:opacity-80 transition-opacity"
                  >
                    MP Nagar → Van Vihar
                  </button>
                </div>

                {/* Submit Search Button */}
                <button
                  type="submit"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-gradient-to-r from-[#4a40c1] via-[#635bdb] to-[#8a63f0] hover:opacity-95 text-white font-bold text-sm shadow-md shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>{t('findRoutes')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* =========================================================================
          BHOPAL TRANSIT NETWORK STATS BANNER
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/80 dark:bg-[#1b1e34]/80 border border-[#e2e0ed] dark:border-[#26283f] rounded-[24px] p-5 text-center">
            <div className="text-3xl font-extrabold text-[#4a40c1] dark:text-[#c4c0ff]">42+</div>
            <div className="text-xs font-semibold text-[#474554] dark:text-[#c8c4d6] mt-1">City Bus Corridors</div>
          </div>
          <div className="bg-white/80 dark:bg-[#1b1e34]/80 border border-[#e2e0ed] dark:border-[#26283f] rounded-[24px] p-5 text-center">
            <div className="text-3xl font-extrabold text-[#2fbf71]">380+</div>
            <div className="text-xs font-semibold text-[#474554] dark:text-[#c8c4d6] mt-1">Verified Bus Stops</div>
          </div>
          <div className="bg-white/80 dark:bg-[#1b1e34]/80 border border-[#e2e0ed] dark:border-[#26283f] rounded-[24px] p-5 text-center">
            <div className="text-3xl font-extrabold text-[#8a63f0]">Priority</div>
            <div className="text-xs font-semibold text-[#474554] dark:text-[#c8c4d6] mt-1">Bhopal Metro Line</div>
          </div>
          <div className="bg-white/80 dark:bg-[#1b1e34]/80 border border-[#e2e0ed] dark:border-[#26283f] rounded-[24px] p-5 text-center">
            <div className="text-3xl font-extrabold text-[#f5a524]">₹140+</div>
            <div className="text-xs font-semibold text-[#474554] dark:text-[#c8c4d6] mt-1">Avg. Commute Savings</div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SMART TRANSIT FEATURES (BENTO GRID)
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8">
          <div>
            <div className="text-xs font-bold text-[#4a40c1] dark:text-[#c4c0ff] uppercase tracking-wider">
              Transit Features
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#161a33] dark:text-[#dfe0fe] mt-1">
              Why use Raasta in Bhopal?
            </h2>
          </div>
          <Link
            href="/plan"
            className="text-xs font-bold text-[#4a40c1] dark:text-[#c4c0ff] hover:underline flex items-center gap-1 mt-2 sm:mt-0"
          >
            <span>Explore all features</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Multimodal Intelligence */}
          <div className="bg-gradient-to-br from-white to-[#f1effc] dark:from-[#1b1e34] dark:to-[#171a2f] border border-[#e2e0ed] dark:border-[#30334a] rounded-[28px] p-7 flex flex-col justify-between shadow-xs">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#e6e6ff] dark:bg-[#26283f] text-[#4a40c1] dark:text-[#c4c0ff] flex items-center justify-center mb-5">
                <Bus className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#161a33] dark:text-[#dfe0fe]">
                Multimodal Combinations
              </h3>
              <p className="text-sm text-[#474554] dark:text-[#c8c4d6] mt-2 leading-relaxed">
                We combine city buses, the new Bhopal Metro, walking connections, and short feeder e-rickshaws into one affordable trip.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#e2e0ed] dark:border-[#30334a] flex items-center gap-2 text-xs font-semibold text-[#4a40c1] dark:text-[#c4c0ff]">
              <CheckCircle2 className="w-4 h-4 text-[#2fbf71]" />
              <span>Saves up to 70% compared to direct cabs</span>
            </div>
          </div>

          {/* Card 2: Direction-Aware Routing */}
          <div className="bg-gradient-to-br from-white to-[#f1effc] dark:from-[#1b1e34] dark:to-[#171a2f] border border-[#e2e0ed] dark:border-[#30334a] rounded-[28px] p-7 flex flex-col justify-between shadow-xs">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#e6e6ff] dark:bg-[#26283f] text-[#635bdb] dark:text-[#c4c0ff] flex items-center justify-center mb-5">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#161a33] dark:text-[#dfe0fe]">
                Clear Step-by-Step Guidance
              </h3>
              <p className="text-sm text-[#474554] dark:text-[#c8c4d6] mt-2 leading-relaxed">
                Know exactly where to board, where to get down, and which platform to change at (like Lalghati or Polytechnic Square).
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#e2e0ed] dark:border-[#30334a] flex items-center gap-2 text-xs font-semibold text-[#4a40c1] dark:text-[#c4c0ff]">
              <CheckCircle2 className="w-4 h-4 text-[#2fbf71]" />
              <span>Landmark hints at every stop</span>
            </div>
          </div>

          {/* Card 3: Ask Raasta Assistant */}
          <div className="bg-gradient-to-br from-white to-[#f1effc] dark:from-[#1b1e34] dark:to-[#171a2f] border border-[#e2e0ed] dark:border-[#30334a] rounded-[28px] p-7 flex flex-col justify-between shadow-xs">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#e6e6ff] dark:bg-[#26283f] text-[#8a63f0] dark:text-[#c4c0ff] flex items-center justify-center mb-5">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#161a33] dark:text-[#dfe0fe]">
                Ask Raasta in Hindi & English
              </h3>
              <p className="text-sm text-[#474554] dark:text-[#c8c4d6] mt-2 leading-relaxed">
                Ask questions like &ldquo;Van Vihar kaise jaun?&rdquo; or &ldquo;Cheap places for students?&rdquo; and get grounded transit answers.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#e2e0ed] dark:border-[#30334a] flex items-center gap-2 text-xs font-semibold text-[#4a40c1] dark:text-[#c4c0ff]">
              <CheckCircle2 className="w-4 h-4 text-[#2fbf71]" />
              <span>Voice & text enabled</span>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          POPULAR BHOPAL DESTINATIONS PREVIEW
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8">
          <div>
            <div className="text-xs font-bold text-[#4a40c1] dark:text-[#c4c0ff] uppercase tracking-wider">
              Explore Bhopal
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#161a33] dark:text-[#dfe0fe] mt-1">
              Popular places you can reach cheaply
            </h2>
          </div>
          <Link
            href="/explore"
            className="text-xs font-bold text-[#4a40c1] dark:text-[#c4c0ff] hover:underline flex items-center gap-1 mt-2 sm:mt-0"
          >
            <span>See all destinations ({BHOPAL_PLACES.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trendingDestinations.map((place) => (
            <div
              key={place.id}
              className="group bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-[26px] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
            >
              {/* Destination Image */}
              <div className="relative h-44 w-full overflow-hidden bg-[#e6e6ff] dark:bg-[#26283f]">
                {/* Image Placeholder with gradient overlay */}
                <div 
                  className="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-300"
                  style={{ backgroundImage: `url(${place.imageUrl})` }}
                />
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[11px] font-bold text-white">
                  {place.category}
                </div>
                <div className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-full bg-[#2fbf71] text-[11px] font-bold text-white shadow-xs">
                  {place.entryFee.includes('Free') ? 'Free' : place.entryFee}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#161a33] dark:text-[#dfe0fe] group-hover:text-[#4a40c1] dark:group-hover:text-[#c4c0ff] transition-colors">
                    {place.name}
                  </h3>
                  <div className="text-[11px] font-semibold text-[#777585] dark:text-[#918f9f] mt-0.5">
                    {place.nameHi}
                  </div>
                  <p className="text-xs text-[#474554] dark:text-[#c8c4d6] mt-2 line-clamp-2">
                    {place.shortDescription}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#e2e0ed] dark:border-[#30334a] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-[#777585] dark:text-[#918f9f]">
                    <Bus className="w-3.5 h-3.5 text-[#4a40c1] dark:text-[#c4c0ff]" />
                    <span className="truncate max-w-[130px]">{place.nearestStop}</span>
                  </div>

                  <Link
                    href={`/place/${place.id}`}
                    className="font-bold text-[#4a40c1] dark:text-[#c4c0ff] hover:underline shrink-0"
                  >
                    View →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          PWA & HOW IT WORKS BANNER
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-gradient-to-r from-[#171b35] via-[#1f2447] to-[#171b35] text-white rounded-[32px] p-8 sm:p-12 relative overflow-hidden shadow-xl">
          <div className="max-w-xl relative z-10">
            <span className="px-3 py-1 rounded-full bg-[#635bdb]/30 border border-[#8a63f0]/40 text-xs font-bold text-[#c4c0ff]">
              College Project Prototype
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold mt-3 tracking-tight">
              Smart Transit for Bhopal Commuters
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#dfe0fe]/80 leading-relaxed">
              Raasta is built to show real transit possibilities across Bhopal. Fares and frequencies are estimated to empower your daily decisions.
            </p>

            <div className="mt-6 flex flex-wrap gap-4">
              <Link
                href="/plan"
                className="px-6 py-3 rounded-full bg-[#635bdb] hover:bg-[#4a40c1] text-white font-bold text-sm shadow-md transition-colors flex items-center gap-2"
              >
                <Navigation className="w-4 h-4" />
                <span>Start Planning Now</span>
              </Link>
              <Link
                href="/ask"
                className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm transition-colors flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Ask Raasta</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
