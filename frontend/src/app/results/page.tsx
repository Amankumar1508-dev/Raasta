'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  ArrowLeft, 
  ArrowRight, 
  Bus, 
  Footprints, 
  Clock, 
  Bookmark, 
  Navigation, 
  TrendingDown, 
  SlidersHorizontal,
  ChevronRight,
  Info
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SAMPLE_JOURNEYS } from '../../data/mockData';
import { JourneyResult } from '../../types';

function ResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setActiveTrip, toggleSaveRoute, isRouteSaved } = useApp();

  const fromQuery = searchParams.get('from') || 'Bhanpur Bridge';
  const toQuery = searchParams.get('to') || 'Lake View / Boat Club';
  const priorityQuery = searchParams.get('priority') || 'all';

  const [activeTab, setActiveTab] = useState<string>(priorityQuery);
  const [selectedJourneyId, setSelectedJourneyId] = useState<string>(SAMPLE_JOURNEYS[0].id);

  const filteredJourneys = SAMPLE_JOURNEYS.filter((journey) => {
    if (activeTab === 'cheapest') return journey.label === 'Cheapest';
    if (activeTab === 'fastest') return journey.label === 'Fastest';
    if (activeTab === 'easiest') return journey.label === 'Easiest';
    return true;
  });

  const selectedJourney = SAMPLE_JOURNEYS.find((j) => j.id === selectedJourneyId) || SAMPLE_JOURNEYS[0];

  const handleStartTrip = (journey: JourneyResult) => {
    setActiveTrip(journey);
    router.push('/live-trip');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
      {/* Search Query Context Header */}
      <div className="bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-[28px] p-4 sm:p-6 mb-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/plan"
              className="p-2 rounded-full hover:bg-[#f1effc] dark:hover:bg-[#26283f] text-[#4a40c1] dark:text-[#c4c0ff] transition-colors"
              title="Edit Route Search"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2 text-base sm:text-lg font-extrabold text-[#161a33] dark:text-[#dfe0fe]">
                <span>{fromQuery}</span>
                <ArrowRight className="w-4 h-4 text-[#777585] dark:text-[#918f9f]" />
                <span className="text-[#4a40c1] dark:text-[#c4c0ff]">{toQuery}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#777585] dark:text-[#918f9f] mt-0.5">
                <span>Departing Now</span>
                <span>•</span>
                <span>{SAMPLE_JOURNEYS.length} Transit Alternatives Found</span>
              </div>
            </div>
          </div>

          <Link
            href="/plan"
            className="self-start md:self-auto px-4 py-2 rounded-full border border-[#e2e0ed] dark:border-[#30334a] text-xs font-bold text-[#4a40c1] dark:text-[#c4c0ff] hover:bg-[#e6e6ff] dark:hover:bg-[#26283f] transition-colors flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Edit Search</span>
          </Link>
        </div>

        {/* Priority Filter Tabs */}
        <div className="mt-5 pt-4 border-t border-[#e2e0ed] dark:border-[#30334a] flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === 'all'
                ? 'bg-[#4a40c1] text-white shadow-xs'
                : 'bg-[#f1effc] dark:bg-[#26283f] text-[#474554] dark:text-[#c8c4d6]'
            }`}
          >
            All Alternatives ({SAMPLE_JOURNEYS.length})
          </button>
          <button
            onClick={() => setActiveTab('cheapest')}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
              activeTab === 'cheapest'
                ? 'bg-[#2fbf71] text-white shadow-xs'
                : 'bg-[#f1effc] dark:bg-[#26283f] text-[#474554] dark:text-[#c8c4d6]'
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Cheapest (₹25)</span>
          </button>
          <button
            onClick={() => setActiveTab('fastest')}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
              activeTab === 'fastest'
                ? 'bg-[#635bdb] text-white shadow-xs'
                : 'bg-[#f1effc] dark:bg-[#26283f] text-[#474554] dark:text-[#c8c4d6]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Fastest (34m)</span>
          </button>
          <button
            onClick={() => setActiveTab('easiest')}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
              activeTab === 'easiest'
                ? 'bg-[#8a63f0] text-white shadow-xs'
                : 'bg-[#f1effc] dark:bg-[#26283f] text-[#474554] dark:text-[#c8c4d6]'
            }`}
          >
            <Footprints className="w-3.5 h-3.5" />
            <span>Easiest (Less Walk)</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Itinerary Cards + Panoramic Route Map Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* =========================================================================
            LEFT COLUMN: ROUTE CARDS LIST (7 Cols on Desktop)
            ========================================================================= */}
        <div className="lg:col-span-7 space-y-5">
          {filteredJourneys.map((journey) => {
            const isSelected = journey.id === selectedJourney.id;
            const saved = isRouteSaved(journey.id);

            const badgeBg =
              journey.label === 'Cheapest'
                ? 'bg-[#2fbf71] text-white'
                : journey.label === 'Fastest'
                ? 'bg-[#635bdb] text-white'
                : 'bg-[#8a63f0] text-white';

            return (
              <div
                key={journey.id}
                onClick={() => setSelectedJourneyId(journey.id)}
                className={`cursor-pointer bg-white dark:bg-[#1b1e34] border rounded-[28px] p-5 sm:p-6 transition-all ${
                  isSelected
                    ? 'border-[#4a40c1] dark:border-[#c4c0ff] ring-2 ring-[#4a40c1]/20 dark:ring-[#c4c0ff]/20 shadow-md'
                    : 'border-[#e2e0ed] dark:border-[#30334a] hover:border-[#4a40c1]/50 shadow-xs'
                }`}
              >
                {/* Card Top Row: Label, Savings, Bookmark */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${badgeBg}`}>
                      {journey.label}
                    </span>
                    {journey.savingsAmount && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0ff] text-[11px] font-bold">
                        Save ₹{journey.savingsAmount} vs Cab
                      </span>
                    )}
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSaveRoute(journey.id);
                    }}
                    className={`p-2 rounded-full hover:bg-[#f1effc] dark:hover:bg-[#26283f] transition-colors ${
                      saved ? 'text-[#4a40c1] dark:text-[#c4c0ff]' : 'text-[#777585]'
                    }`}
                    title={saved ? 'Remove saved route' : 'Save route'}
                  >
                    <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {/* Duration & Estimated Fare Row */}
                <div className="flex items-baseline justify-between mb-4">
                  <div>
                    <span className="text-2xl sm:text-3xl font-extrabold text-[#161a33] dark:text-[#dfe0fe]">
                      {journey.totalDurationMinutes} mins
                    </span>
                    <span className="text-xs font-semibold text-[#777585] dark:text-[#918f9f] ml-2">
                      ({journey.departureTime} – {journey.arrivalTime})
                    </span>
                  </div>

                  <div className="text-right">
                    <div className="text-xl sm:text-2xl font-extrabold text-[#2fbf71]">
                      ₹{journey.totalFare}
                    </div>
                    <div className="text-[10px] font-bold text-[#777585] dark:text-[#918f9f] uppercase">
                      Estimated Fare
                    </div>
                  </div>
                </div>

                {/* Step Mode Pill Sequence */}
                <div className="p-3.5 rounded-2xl bg-[#f8f9fc] dark:bg-[#0e1126] border border-[#e2e0ed] dark:border-[#26283f] mb-4">
                  <div className="flex items-center gap-2 overflow-x-auto scrollbar-none text-xs font-semibold text-[#161a33] dark:text-[#dfe0fe]">
                    {journey.legs.map((leg, index) => (
                      <React.Fragment key={leg.id}>
                        {index > 0 && <span className="text-[#918f9f]">→</span>}
                        <div className="flex items-center gap-1.5 shrink-0 px-2.5 py-1 rounded-xl bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a]">
                          {leg.mode === 'walk' ? (
                            <>
                              <Footprints className="w-3.5 h-3.5 text-[#777585]" />
                              <span className="text-[11px] text-[#777585]">{leg.distanceMeters}m</span>
                            </>
                          ) : leg.mode === 'bus' ? (
                            <>
                              <Bus className="w-3.5 h-3.5 text-[#4a40c1] dark:text-[#c4c0ff]" />
                              <span className="text-[11px] font-bold">{leg.routeName || 'Bus'}</span>
                            </>
                          ) : (
                            <>
                              <Navigation className="w-3.5 h-3.5 text-[#f5a524]" />
                              <span className="text-[11px] font-bold">Feeder</span>
                            </>
                          )}
                        </div>
                      </React.Fragment>
                    ))}
                  </div>

                  <div className="mt-2 text-[11px] text-[#777585] dark:text-[#918f9f] flex items-center gap-3">
                    <span>{journey.transferCount === 0 ? 'Direct Route (0 transfers)' : `${journey.transferCount} Transfer`}</span>
                    <span>•</span>
                    <span>Total walk: {journey.walkingDistanceMeters}m</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3 pt-1">
                  <Link
                    href={`/route/${journey.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="flex-1 py-2.5 rounded-full bg-[#f1effc] dark:bg-[#26283f] text-[#4a40c1] dark:text-[#c4c0ff] hover:opacity-90 text-xs font-bold text-center flex items-center justify-center gap-1 transition-colors"
                  >
                    <span>View Turn-by-Turn Steps</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartTrip(journey);
                    }}
                    className="flex-1 py-2.5 rounded-full bg-gradient-to-r from-[#4a40c1] via-[#635bdb] to-[#8a63f0] hover:opacity-95 text-white text-xs font-bold text-center flex items-center justify-center gap-1.5 shadow-sm transition-opacity"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Start Live Trip</span>
                  </button>
                </div>
              </div>
            );
          })}

          {/* Attribution & Estimate Disclaimer */}
          <div className="flex items-start gap-2 p-4 rounded-2xl bg-[#f8f9fc] dark:bg-[#171a2f] border border-[#e2e0ed] dark:border-[#30334a] text-xs text-[#777585] dark:text-[#918f9f]">
            <Info className="w-4 h-4 text-[#4a40c1] dark:text-[#c4c0ff] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Fares, walking paths, and frequencies are based on Bhopal municipal transit data. Raasta recommends verifying board signs at stop shelters before departure.
            </p>
          </div>
        </div>

        {/* =========================================================================
            RIGHT COLUMN: STICKY PANORAMIC ROUTE MAP (5 Cols on Desktop)
            ========================================================================= */}
        <div className="lg:col-span-5 sticky top-24 space-y-6">
          <div className="bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-[28px] overflow-hidden shadow-lg">
            <div className="p-4 border-b border-[#e2e0ed] dark:border-[#30334a] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#161a33] dark:text-[#dfe0fe]">
                  Selected Corridor Preview
                </h3>
                <span className="text-[11px] text-[#777585] dark:text-[#918f9f]">
                  {selectedJourney.title}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#635bdb]/15 text-[#635bdb] dark:text-[#c4c0ff] text-[10px] font-bold">
                {selectedJourney.totalDurationMinutes} min Path
              </span>
            </div>

            {/* Stylized SVG Corridor Map */}
            <div className="relative h-80 sm:h-96 w-full bg-[#e8edfb] dark:bg-[#090c21] p-3 flex items-center justify-center">
              <svg className="w-full h-full" viewBox="0 0 360 300" fill="none">
                {/* Upper Lake (Bhojtal) */}
                <path
                  d="M 30 180 Q 80 140 140 170 T 200 210 Q 160 260 90 250 Z"
                  fill="#9fc2f5"
                  className="dark:fill-[#1a2d54]"
                  opacity="0.8"
                />
                <text x="65" y="210" fill="#3b5998" className="dark:fill-[#6e91d6]" fontSize="11" fontWeight="700">
                  Upper Lake
                </text>

                {/* Selected Journey Polyline */}
                <path
                  d="M 50 40 L 130 90 L 170 140 L 210 180 L 160 220"
                  stroke="#4a40c1"
                  strokeWidth="5"
                  strokeLinecap="round"
                />

                {/* Walking Segments (Dashed) */}
                <path d="M 35 30 L 50 40" stroke="#777585" strokeWidth="3" strokeDasharray="4 2" />
                <path d="M 160 220 L 150 235" stroke="#777585" strokeWidth="3" strokeDasharray="4 2" />

                {/* Origin Marker */}
                <circle cx="50" cy="40" r="7" fill="#4a40c1" stroke="#fff" strokeWidth="2" />
                <text x="62" y="44" fill="#161a33" className="dark:fill-white" fontSize="10" fontWeight="700">
                  Bhanpur Start
                </text>

                {/* Transfer Station Marker (Lalghati) */}
                <circle cx="130" cy="90" r="7" fill="#f5a524" stroke="#fff" strokeWidth="2" />
                <text x="142" y="94" fill="#f5a524" fontSize="10" fontWeight="700">
                  Transfer: Lalghati
                </text>

                {/* Destination Marker */}
                <circle cx="150" cy="235" r="8" fill="#2fbf71" stroke="#fff" strokeWidth="2" />
                <text x="100" y="260" fill="#2fbf71" fontSize="11" fontWeight="800">
                  Lake View End
                </text>
              </svg>

              {/* Floating Route Legend */}
              <div className="absolute bottom-3 left-3 bg-white/90 dark:bg-[#1b1e34]/90 backdrop-blur-md px-3 py-2 rounded-xl border border-[#e2e0ed] dark:border-[#30334a] text-[11px] space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-1 bg-[#4a40c1] rounded-full" />
                  <span className="font-semibold text-[#161a33] dark:text-[#dfe0fe]">Transit Bus 311</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-1 bg-[#f5a524] rounded-full" />
                  <span className="font-semibold text-[#161a33] dark:text-[#dfe0fe]">Lalghati Interchange</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-[#f8f9fc] dark:bg-[#171a2f] border-t border-[#e2e0ed] dark:border-[#30334a]">
              <div className="flex items-center justify-between text-xs font-bold text-[#161a33] dark:text-[#dfe0fe]">
                <span>Selected: {selectedJourney.title}</span>
                <span className="text-[#2fbf71]">₹{selectedJourney.totalFare}</span>
              </div>
              <button
                onClick={() => handleStartTrip(selectedJourney)}
                className="mt-3 w-full py-2.5 rounded-xl bg-gradient-to-r from-[#4a40c1] to-[#635bdb] text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:opacity-95 transition-opacity"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Start This Journey</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-[#4a40c1] border-t-transparent animate-spin" />
          <span className="text-sm font-bold text-[#474554] dark:text-[#c8c4d6]">Loading Bhopal Route Alternatives...</span>
        </div>
      </div>
    }>
      <ResultsContent />
    </Suspense>
  );
}
