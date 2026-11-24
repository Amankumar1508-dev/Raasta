'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { 
  ArrowLeft, 
  Share2, 
  Bookmark, 
  BookmarkCheck, 
  AlertTriangle, 
  Navigation as NavigationIcon, 
  MapPin, 
  Bus, 
  Footprints, 
  ChevronDown, 
  ChevronUp, 
  Maximize2, 
  LocateFixed, 
  ShieldAlert, 
  CheckCircle2, 
  X,
  Sparkles
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { getJourneyOrRoute } from '../../../data/mockData';

function RouteDetailContent() {
  const router = useRouter();
  const params = useParams();
  const routeId = typeof params?.id === 'string' ? params.id : 'journey-bhanpur-lakeview-cheapest';
  const journey = getJourneyOrRoute(routeId);

  const { isRouteSaved, toggleSaveRoute, setActiveTrip } = useApp();
  const isSaved = isRouteSaved(journey.id);

  const [expandedLegs, setExpandedLegs] = useState<Record<string, boolean>>({
    'leg-2': true,
  });
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [reportCategory, setReportCategory] = useState('bus_timing');
  const [reportDetails, setReportDetails] = useState('');
  const [shareCopied, setShareCopied] = useState(false);

  const toggleLegExpand = (legId: string) => {
    setExpandedLegs(prev => ({ ...prev, [legId]: !prev[legId] }));
  };

  const handleStartTrip = () => {
    setActiveTrip(journey);
    router.push('/live-trip');
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Raasta Route: ${journey.title}`,
          text: `Check out this multimodal transit route in Bhopal: ${journey.title} (${journey.totalDurationMinutes} min, ₹${journey.totalFare})`,
          url,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(url);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2500);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReportSubmitted(true);
    setTimeout(() => {
      setReportSubmitted(false);
      setShowReportModal(false);
      setReportDetails('');
    }, 2000);
  };

  return (
    <main className="min-h-screen bg-[#fbf8ff] dark:bg-[#0e1126] text-[#161a33] dark:text-[#dfe0fe] transition-colors pb-24 md:pb-12">
      {/* Top Focused Header */}
      <div className="sticky top-0 z-40 backdrop-blur-xl bg-[#fbf8ff]/85 dark:bg-[#0e1126]/85 border-b border-[#e2e0ed] dark:border-[#26283f]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#e6e6ff] dark:hover:bg-[#1f2447] text-[#161a33] dark:text-[#dfe0fe] transition-colors"
              aria-label="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold leading-tight">Route Detail</h1>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0ff]">
                  Raasta Verified
                </span>
              </div>
              <p className="text-xs text-[#777585] dark:text-[#918f9f] truncate max-w-[220px] sm:max-w-sm">
                {journey.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="relative p-2 rounded-full hover:bg-[#e6e6ff] dark:hover:bg-[#1f2447] text-[#474554] dark:text-[#c8c4d6] transition-colors"
              title="Share Route"
              aria-label="Share"
            >
              <Share2 className="w-4 h-4" />
              {shareCopied && (
                <span className="absolute -bottom-8 right-0 text-[10px] font-bold bg-[#161a33] text-white dark:bg-white dark:text-[#161a33] px-2 py-1 rounded shadow-md whitespace-nowrap">
                  Link copied!
                </span>
              )}
            </button>
            <button
              onClick={() => toggleSaveRoute(journey.id)}
              className="p-2 rounded-full hover:bg-[#e6e6ff] dark:hover:bg-[#1f2447] text-[#4a40c1] dark:text-[#c4c0ff] transition-colors"
              title={isSaved ? "Saved" : "Save Route"}
              aria-label="Save"
            >
              {isSaved ? <BookmarkCheck className="w-5 h-5 fill-current" /> : <Bookmark className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setShowReportModal(true)}
              className="text-xs font-semibold px-3 py-1.5 rounded-full border border-[#ba1a1a]/30 text-[#ba1a1a] hover:bg-[#ffdad6]/20 transition-colors"
            >
              Report Error
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Map Preview & Fast Stats */}
        <div className="lg:col-span-5 space-y-4">
          {/* Interactive SVG Transit Map Frame */}
          <div className="relative w-full h-64 sm:h-72 rounded-[26px] overflow-hidden bg-gradient-to-br from-[#121630] via-[#1c2242] to-[#0c0f24] shadow-md border border-[#26283f]">
            {/* Background Map Grid & Roads */}
            <svg className="absolute inset-0 w-full h-full opacity-35" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid-pattern" width="30" height="30" patternUnits="userSpaceOnUse">
                  <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#635bdb" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid-pattern)" />
              {/* Simplified Lake Outline */}
              <path d="M 40 180 Q 120 120 220 150 T 360 170" fill="none" stroke="#2563eb" strokeWidth="8" opacity="0.4" />
              <text x="230" y="190" fill="#60a5fa" fontSize="10" fontWeight="bold" opacity="0.6">Bhojtal (Upper Lake)</text>
            </svg>

            {/* Glowing Transit Polyline */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 280">
              <defs>
                <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {/* Walking Dotted Leg 1 */}
              <line x1="50" y1="210" x2="80" y2="185" stroke="#a5b4fc" strokeWidth="3" strokeDasharray="3 3" />
              {/* Bus 311 Main Line */}
              <path d="M 80 185 Q 140 130 200 115" stroke="#635bdb" strokeWidth="6" filter="url(#routeGlow)" fill="none" strokeLinecap="round" />
              <path d="M 80 185 Q 140 130 200 115" stroke="#ffffff" strokeWidth="2" fill="none" strokeLinecap="round" />
              {/* Transfer Walk */}
              <line x1="200" y1="115" x2="225" y2="110" stroke="#f5a524" strokeWidth="3" strokeDasharray="3 3" />
              {/* Bus 116 / Connecting Leg */}
              <path d="M 225 110 Q 280 85 340 70" stroke="#2fbf71" strokeWidth="6" filter="url(#routeGlow)" fill="none" strokeLinecap="round" />
              <path d="M 225 110 Q 280 85 340 70" stroke="#ffffff" strokeWidth="2" fill="none" strokeLinecap="round" />

              {/* Pins */}
              {/* Start */}
              <circle cx="50" cy="210" r="7" fill="#ffffff" stroke="#4a40c1" strokeWidth="3" />
              <circle cx="50" cy="210" r="3" fill="#4a40c1" />
              <text x="50" y="230" fill="#ffffff" fontSize="10" textAnchor="middle" fontWeight="bold">Bhanpur</text>

              {/* Transfer Station */}
              <circle cx="200" cy="115" r="8" fill="#ffffff" stroke="#f5a524" strokeWidth="3" />
              <circle cx="200" cy="115" r="3.5" fill="#f5a524" />
              <text x="200" y="98" fill="#fde68a" fontSize="10" textAnchor="middle" fontWeight="bold">Lalghati (Transfer)</text>

              {/* Destination */}
              <circle cx="340" cy="70" r="8" fill="#2fbf71" stroke="#ffffff" strokeWidth="2" />
              <circle cx="340" cy="70" r="3" fill="#ffffff" />
              <text x="340" y="55" fill="#86efac" fontSize="10" textAnchor="middle" fontWeight="bold">Lake View</text>
            </svg>

            {/* Map Floating Controls */}
            <div className="absolute top-3 right-3 flex flex-col gap-2">
              <button 
                className="w-9 h-9 rounded-full bg-[#1b1e34]/85 backdrop-blur-md text-white flex items-center justify-center hover:bg-[#635bdb] transition-colors shadow"
                title="Recenter"
              >
                <LocateFixed className="w-4 h-4" />
              </button>
              <button 
                className="w-9 h-9 rounded-full bg-[#1b1e34]/85 backdrop-blur-md text-white flex items-center justify-center hover:bg-[#635bdb] transition-colors shadow"
                title="Fullscreen"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            {/* Telemetry Badge */}
            <div className="absolute bottom-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1b1e34]/90 backdrop-blur-md border border-[#30334a] text-xs text-white">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2fbf71] animate-pulse" />
              <span className="font-semibold">Simulated GPS Live</span>
            </div>
          </div>

          {/* Quick Metrics Card */}
          <div className="p-5 rounded-[26px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs uppercase font-bold tracking-wider text-[#777585] dark:text-[#918f9f]">Estimated Duration</span>
                <div className="text-3xl font-extrabold text-[#161a33] dark:text-[#dfe0fe] flex items-baseline gap-2">
                  <span>{journey.totalDurationMinutes} min</span>
                  <span className="text-xl font-bold text-[#4a40c1] dark:text-[#c4c0ff]">₹{journey.totalFare}</span>
                </div>
              </div>
              {journey.savingsAmount && (
                <div className="text-right">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-[#2fbf71]/15 text-[#1e824c] dark:text-[#2fbf71]">
                    <Sparkles className="w-3.5 h-3.5" />
                    Saves ₹{journey.savingsAmount}
                  </span>
                  <p className="text-[11px] text-[#777585] dark:text-[#918f9f] mt-1">vs direct private cab</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#e2e0ed] dark:border-[#30334a] text-center">
              <div className="p-2 rounded-xl bg-[#fbf8ff] dark:bg-[#171a2f]">
                <span className="text-[11px] text-[#777585] dark:text-[#918f9f]">Transfers</span>
                <p className="text-sm font-bold text-[#161a33] dark:text-[#dfe0fe]">{journey.transferCount}</p>
              </div>
              <div className="p-2 rounded-xl bg-[#fbf8ff] dark:bg-[#171a2f]">
                <span className="text-[11px] text-[#777585] dark:text-[#918f9f]">Walking</span>
                <p className="text-sm font-bold text-[#161a33] dark:text-[#dfe0fe]">{journey.walkingDistanceMeters} m</p>
              </div>
              <div className="p-2 rounded-xl bg-[#fbf8ff] dark:bg-[#171a2f]">
                <span className="text-[11px] text-[#777585] dark:text-[#918f9f]">Route Type</span>
                <p className="text-sm font-bold text-[#4a40c1] dark:text-[#c4c0ff]">{journey.label}</p>
              </div>
            </div>

            {/* Travel Advisory Notice Chip */}
            <div className="p-3 rounded-2xl bg-[#fef3c7] dark:bg-[#78350f]/30 border border-[#f59e0b]/30 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[#b45309] dark:text-[#fde68a] shrink-0 mt-0.5" />
              <div className="text-xs text-[#92400e] dark:text-[#fde68a]">
                <span className="font-bold">Service Notice: </span>
                Last connecting bus departs Lalghati at approximately 9:30 PM.
              </div>
            </div>

            {/* Start Live Trip Action */}
            <button
              onClick={handleStartTrip}
              className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#4a40c1] via-[#635bdb] to-[#8a63f0] text-white font-bold text-sm shadow-md shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
            >
              <NavigationIcon className="w-4 h-4" />
              Start Live Trip Navigation
            </button>
          </div>
        </div>

        {/* Right Column: Step-by-Step Multimodal Timeline */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#161a33] dark:text-[#dfe0fe]">
              Turn-by-Turn Journey Steps
            </h2>
            <span className="text-xs text-[#777585] dark:text-[#918f9f]">
              {journey.legs.length} multimodal stages
            </span>
          </div>

          <div className="relative pl-6 sm:pl-8 space-y-4">
            {/* Continuous vertical timeline connector line */}
            <div className="absolute left-[15px] sm:left-[19px] top-4 bottom-4 w-1 bg-[#dcdcfa] dark:bg-[#30334a] rounded-full" />

            {journey.legs.map((leg, index) => {
              const isExpanded = !!expandedLegs[leg.id];
              const isBus = leg.mode === 'bus';
              const isMetro = leg.mode === 'metro';
              const isWalk = leg.mode === 'walk';
              const isFeeder = leg.mode === 'feeder';

              return (
                <div key={leg.id || index} className="relative">
                  {/* Timeline Node Icon */}
                  <div className={`absolute -left-[24px] sm:-left-[28px] top-3.5 w-8 h-8 rounded-full flex items-center justify-center text-white shadow-sm z-10 ${
                    isBus ? 'bg-[#635bdb]' : isMetro ? 'bg-[#f5a524]' : isFeeder ? 'bg-[#2fbf71]' : 'bg-[#777585]'
                  }`}>
                    {isBus && <Bus className="w-4 h-4" />}
                    {isMetro && <NavigationIcon className="w-4 h-4" />}
                    {isWalk && <Footprints className="w-4 h-4" />}
                    {isFeeder && <MapPin className="w-4 h-4" />}
                  </div>

                  {/* Step Card */}
                  <div className="p-4 sm:p-5 rounded-[22px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm hover:border-[#635bdb]/50 transition-colors">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                            isBus ? 'bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0ff]' :
                            isMetro ? 'bg-[#fef3c7] text-[#92400e]' :
                            isFeeder ? 'bg-[#2fbf71]/15 text-[#1e824c] dark:text-[#2fbf71]' :
                            'bg-[#f1effc] text-[#474554] dark:bg-[#26283f] dark:text-[#c8c4d6]'
                          }`}>
                            {leg.mode.toUpperCase()}
                          </span>
                          {leg.routeName && (
                            <span className="font-bold text-sm text-[#161a33] dark:text-[#dfe0fe]">
                              {leg.routeName}
                            </span>
                          )}
                        </div>

                        <h3 className="font-semibold text-sm text-[#161a33] dark:text-[#dfe0fe] mt-1.5">
                          {leg.instructions || `${leg.from} → ${leg.to}`}
                        </h3>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-sm font-bold text-[#4a40c1] dark:text-[#c4c0ff]">
                          {leg.durationMinutes} min
                        </span>
                        {leg.estimatedFare && (
                          <div className="text-xs font-semibold text-[#777585] dark:text-[#918f9f]">
                            ₹{leg.estimatedFare}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* From - To Stop Details */}
                    <div className="mt-3 text-xs text-[#474554] dark:text-[#c8c4d6] space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#635bdb]" />
                        <span><strong>Board:</strong> {leg.from}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#2fbf71]" />
                        <span><strong>Alight:</strong> {leg.to}</span>
                      </div>
                    </div>

                    {/* Intermediate Stops Dropdown if available */}
                    {leg.intermediateStops && leg.intermediateStops.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-[#e2e0ed] dark:border-[#30334a]">
                        <button
                          onClick={() => toggleLegExpand(leg.id)}
                          className="flex items-center justify-between w-full text-xs font-semibold text-[#4a40c1] dark:text-[#c4c0ff] hover:underline"
                        >
                          <span>{leg.intermediateStops.length} intermediate stops</span>
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>

                        {isExpanded && (
                          <ul className="mt-2 pl-4 border-l-2 border-[#e6e6ff] dark:border-[#30334a] space-y-1.5 text-xs text-[#777585] dark:text-[#918f9f]">
                            {leg.intermediateStops.map((stop, sIdx) => (
                              <li key={sIdx} className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#777585] dark:bg-[#918f9f]" />
                                <span>{stop}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Report Error Modal Dialog */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-[#1b1e34] rounded-[28px] p-6 shadow-2xl border border-[#e2e0ed] dark:border-[#30334a]">
            <div className="flex items-center justify-between pb-3 border-b border-[#e2e0ed] dark:border-[#30334a]">
              <div className="flex items-center gap-2 text-[#ba1a1a]">
                <ShieldAlert className="w-5 h-5" />
                <h3 className="font-bold text-base text-[#161a33] dark:text-[#dfe0fe]">Report Incorrect Info</h3>
              </div>
              <button 
                onClick={() => setShowReportModal(false)}
                className="p-1.5 rounded-full hover:bg-[#f1effc] dark:hover:bg-[#26283f] text-[#777585]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {reportSubmitted ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-[#2fbf71] mx-auto animate-bounce" />
                <h4 className="font-bold text-base text-[#161a33] dark:text-[#dfe0fe]">Thank you for verifying Bhopal transit!</h4>
                <p className="text-xs text-[#777585] dark:text-[#918f9f]">
                  Your report has been submitted to the community verification queue.
                </p>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#474554] dark:text-[#c8c4d6] mb-1">
                    What is inaccurate?
                  </label>
                  <select
                    value={reportCategory}
                    onChange={(e) => setReportCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#fbf8ff] dark:bg-[#121630] border border-[#e2e0ed] dark:border-[#30334a] text-sm text-[#161a33] dark:text-white"
                  >
                    <option value="bus_timing">Bus frequency or timing changed</option>
                    <option value="fare_change">Fare amount is incorrect</option>
                    <option value="stop_location">Stop location / platform wrong</option>
                    <option value="route_cancelled">Route does not operate</option>
                    <option value="other">Other transit issue</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#474554] dark:text-[#c8c4d6] mb-1">
                    Details / What is the correct info?
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="e.g. Bus 311 stops at Platform 3 instead of Platform 2 now..."
                    className="w-full px-3 py-2 rounded-xl bg-[#fbf8ff] dark:bg-[#121630] border border-[#e2e0ed] dark:border-[#30334a] text-sm text-[#161a33] dark:text-white placeholder-[#777585]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReportModal(false)}
                    className="px-4 py-2 rounded-full text-xs font-semibold hover:bg-[#f1effc] dark:hover:bg-[#26283f] text-[#474554] dark:text-[#c8c4d6]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-full bg-[#ba1a1a] text-white text-xs font-bold hover:bg-[#93000a] transition-colors shadow"
                  >
                    Submit Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default function RouteDetailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#fbf8ff] dark:bg-[#0e1126] text-[#777585]">
        Loading Route Details...
      </div>
    }>
      <RouteDetailContent />
    </Suspense>
  );
}
