'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { 
  Luggage, 
  Bookmark, 
  History, 
  MapPin, 
  Play, 
  Trash2, 
  RotateCcw, 
  Clock, 
  Leaf 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SAMPLE_JOURNEYS, BHOPAL_PLACES, PAST_TRIPS } from '../../data/mockData';

export default function MyTripsPage() {
  const router = useRouter();
  const { 
    activeTrip, 
    setActiveTrip, 
    savedRouteIds, 
    toggleSaveRoute, 
    savedPlaceIds, 
    toggleSavePlace 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'routes' | 'places' | 'history'>('routes');

  // Filter saved data
  const savedJourneys = SAMPLE_JOURNEYS.filter(j => savedRouteIds.includes(j.id));
  const savedPlaces = BHOPAL_PLACES.filter(p => savedPlaceIds.includes(p.id));

  const handleResumeTrip = () => {
    router.push('/live-trip');
  };

  const handleEndActiveTrip = () => {
    setActiveTrip(null);
  };

  const handleRepeatTrip = (from: string, to: string) => {
    router.push(`/results?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
  };

  return (
    <main className="min-h-screen bg-[#fbf8ff] dark:bg-[#0e1126] text-[#161a33] dark:text-[#dfe0fe] transition-colors pb-24 md:pb-12">
      {/* Top Header */}
      <div className="backdrop-blur-xl bg-[#fbf8ff]/85 dark:bg-[#0e1126]/85 border-b border-[#e2e0ed] dark:border-[#26283f]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0ff] flex items-center justify-center">
              <Luggage className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">My Trips & Saved</h1>
              <p className="text-xs text-[#777585] dark:text-[#918f9f]">
                Active commutes, saved routes, and Bhopal commute history
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Active Trip Banner if available */}
        {activeTrip ? (
          <div className="p-5 rounded-[26px] bg-gradient-to-r from-[#4a40c1] via-[#635bdb] to-[#8a63f0] text-white shadow-lg relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 w-32 h-32 rounded-full bg-white/10 pointer-events-none" />

            <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2fbf71] animate-ping" />
                <span className="text-xs uppercase font-extrabold tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
                  Trip In Progress
                </span>
              </div>
            <span className="text-xs text-white/80 font-semibold">
                Step {Math.min(activeTrip.currentStepIndex + 1, activeTrip.journey.legs.length)} of {activeTrip.journey.legs.length}
              </span>
            </div>

            <h3 className="text-xl font-extrabold">{activeTrip.origin} → {activeTrip.destination}</h3>
            <p className="text-xs text-white/90 mt-1">
              {activeTrip.journey.transferCount} transfers • {activeTrip.journey.walkingDistanceMeters}m walk • Fare unavailable
            </p>

            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={handleResumeTrip}
                className="py-2.5 px-5 rounded-full bg-white text-[#4a40c1] font-bold text-xs shadow hover:bg-white/95 transition-all flex items-center gap-1.5"
              >
                <Play className="w-4 h-4 fill-current" />
                Resume Live Trip
              </button>
              <button
                onClick={handleEndActiveTrip}
                className="py-2.5 px-4 rounded-full bg-white/15 hover:bg-white/25 text-white font-semibold text-xs transition-colors"
              >
                End Trip
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-[22px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#2fbf71]/15 text-[#1e824c] dark:text-[#2fbf71] flex items-center justify-center">
                <Leaf className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#161a33] dark:text-[#dfe0fe]">
                  Eco Transit Footprint
                </p>
                <p className="text-[11px] text-[#777585] dark:text-[#918f9f]">
                  You saved ~18.4 kg of CO₂ and ₹540 using Bhopal city buses this month!
                </p>
              </div>
            </div>
            <Link
              href="/plan"
              className="text-xs font-bold text-[#4a40c1] dark:text-[#c4c0ff] hover:underline shrink-0"
            >
              Plan New Trip →
            </Link>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-[#e2e0ed] dark:border-[#30334a] pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('routes')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
              activeTab === 'routes'
                ? 'bg-[#4a40c1] text-white shadow-xs'
                : 'text-[#474554] dark:text-[#c8c4d6] hover:bg-[#e6e6ff] dark:hover:bg-[#1f2447]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved Routes ({savedJourneys.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('places')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
              activeTab === 'places'
                ? 'bg-[#4a40c1] text-white shadow-xs'
                : 'text-[#474554] dark:text-[#c8c4d6] hover:bg-[#e6e6ff] dark:hover:bg-[#1f2447]'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Saved Places ({savedPlaces.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
              activeTab === 'history'
                ? 'bg-[#4a40c1] text-white shadow-xs'
                : 'text-[#474554] dark:text-[#c8c4d6] hover:bg-[#e6e6ff] dark:hover:bg-[#1f2447]'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Past History ({PAST_TRIPS.length})</span>
          </button>
        </div>

        {/* TAB 1: SAVED ROUTES */}
        {activeTab === 'routes' && (
          <div className="space-y-4">
            {savedJourneys.length === 0 ? (
              <div className="p-12 text-center rounded-[28px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] space-y-3">
                <Bookmark className="w-10 h-10 text-[#777585] mx-auto opacity-50" />
                <h3 className="font-bold text-base">No saved routes yet</h3>
                <p className="text-xs text-[#777585] dark:text-[#918f9f] max-w-sm mx-auto">
                  When you compare routes on the Plan or Results page, tap the bookmark icon to save your regular commutes here.
                </p>
                <Link
                  href="/plan"
                  className="inline-block mt-2 px-5 py-2.5 rounded-full bg-[#4a40c1] text-white font-bold text-xs"
                >
                  Find Routes
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedJourneys.map((journey) => (
                  <div
                    key={journey.id}
                    className="p-5 rounded-[26px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm flex flex-col justify-between hover:border-[#635bdb]/50 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-[#2fbf71] bg-[#2fbf71]/15 px-2.5 py-0.5 rounded-full">
                          {journey.label}
                        </span>
                        <span className="text-base font-extrabold text-[#4a40c1] dark:text-[#c4c0ff]">
                          ₹{journey.totalFare}
                        </span>
                      </div>

                      <h4 className="font-bold text-base text-[#161a33] dark:text-[#dfe0fe]">
                        {journey.title}
                      </h4>

                      <div className="mt-2 flex items-center gap-3 text-xs text-[#777585] dark:text-[#918f9f]">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {journey.totalDurationMinutes} mins
                        </span>
                        <span>•</span>
                        <span>{journey.transferCount} transfer</span>
                        <span>•</span>
                        <span>{journey.walkingDistanceMeters}m walk</span>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-[#e2e0ed] dark:border-[#30334a] flex items-center justify-between">
                      <button
                        onClick={() => toggleSaveRoute(journey.id)}
                        className="p-2 rounded-full hover:bg-[#ffdad6]/20 text-[#ba1a1a] transition-colors"
                        title="Remove from saved"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/route/${journey.id}`}
                          className="px-3.5 py-1.5 rounded-full bg-[#f1effc] dark:bg-[#26283f] text-[#4a40c1] dark:text-[#c4c0ff] text-xs font-bold hover:bg-[#e6e6ff] transition-colors"
                        >
                          Details
                        </Link>
                        <button
                          disabled
                          title="Start a trip from current published route results instead"
                          className="px-4 py-1.5 rounded-full bg-gray-300 dark:bg-[#30334a] text-gray-600 dark:text-[#918f9f] text-xs font-bold cursor-not-allowed flex items-center gap-1"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          Demo route
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SAVED DESTINATIONS */}
        {activeTab === 'places' && (
          <div className="space-y-4">
            {savedPlaces.length === 0 ? (
              <div className="p-12 text-center rounded-[28px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] space-y-3">
                <MapPin className="w-10 h-10 text-[#777585] mx-auto opacity-50" />
                <h3 className="font-bold text-base">No saved destinations</h3>
                <p className="text-xs text-[#777585] dark:text-[#918f9f] max-w-sm mx-auto">
                  Bookmark destinations on the Explore page to have quick one-click directions ready anytime.
                </p>
                <Link
                  href="/explore"
                  className="inline-block mt-2 px-5 py-2.5 rounded-full bg-[#4a40c1] text-white font-bold text-xs"
                >
                  Explore Bhopal
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {savedPlaces.map((place) => (
                  <div
                    key={place.id}
                    className="rounded-[24px] overflow-hidden bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm flex flex-col justify-between"
                  >
                    <div className="relative h-36 w-full">
                      <Image
                        src={place.imageUrl}
                        alt={place.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                        unoptimized
                      />
                      <button
                        onClick={() => toggleSavePlace(place.id)}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-[#ba1a1a] transition-colors"
                        title="Remove bookmark"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="p-4 space-y-2">
                      <h4 className="font-bold text-sm text-[#161a33] dark:text-[#dfe0fe] leading-tight">
                        {place.name}
                      </h4>
                      <p className="text-xs text-[#777585] dark:text-[#918f9f]">
                        {place.area} • {place.entryFee}
                      </p>

                      <div className="pt-2 flex items-center gap-2">
                        <Link
                          href={`/place/${place.id}`}
                          className="flex-1 py-2 rounded-full bg-[#f1effc] dark:bg-[#26283f] text-[#4a40c1] dark:text-[#c4c0ff] text-xs font-bold text-center"
                        >
                          View
                        </Link>
                        <Link
                          href={`/plan?to=${encodeURIComponent(place.name)}`}
                          className="flex-1 py-2 rounded-full bg-[#4a40c1] text-white text-xs font-bold text-center shadow-xs"
                        >
                          Plan
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PAST COMMUTE HISTORY */}
        {activeTab === 'history' && (
          <div className="space-y-3">
            {PAST_TRIPS.map((trip) => (
              <div
                key={trip.id}
                className="p-4 sm:p-5 rounded-[22px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm flex items-center justify-between gap-4 flex-wrap"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0ff]">
                      {trip.mode}
                    </span>
                    <span className="text-xs text-[#777585] dark:text-[#918f9f] font-medium">
                      {trip.date}
                    </span>
                  </div>

                  <h4 className="font-bold text-sm text-[#161a33] dark:text-[#dfe0fe]">
                    {trip.from} → {trip.to}
                  </h4>

                  <div className="flex items-center gap-3 text-xs text-[#777585] dark:text-[#918f9f]">
                    <span>{trip.durationMinutes} mins</span>
                    <span>•</span>
                    <span className="text-[#2fbf71] font-semibold">Saved {trip.co2SavedKg}kg CO₂</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-base font-extrabold text-[#161a33] dark:text-[#dfe0fe]">
                      ₹{trip.fare}
                    </span>
                    <p className="text-[10px] text-[#2fbf71] font-bold">Paid via Transit Pass</p>
                  </div>

                  <button
                    onClick={() => handleRepeatTrip(trip.from, trip.to)}
                    className="p-2.5 rounded-full bg-[#f1effc] dark:bg-[#26283f] hover:bg-[#e6e6ff] text-[#4a40c1] dark:text-[#c4c0ff] transition-colors"
                    title="Repeat this trip"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
