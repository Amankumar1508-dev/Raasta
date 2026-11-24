'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useParams } from 'next/navigation';
import { 
  ArrowLeft, 
  Share2, 
  Bookmark, 
  BookmarkCheck, 
  MapPin, 
  Clock, 
  Ticket, 
  Calendar, 
  Sun, 
  CheckCircle2, 
  Navigation as NavigationIcon, 
  MessageSquare, 
  Bus, 
  Footprints, 
  ShieldAlert, 
  X, 
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { getPlaceById } from '../../../data/mockData';

function PlaceDetailContent() {
  const router = useRouter();
  const params = useParams();
  const placeId = typeof params?.id === 'string' ? params.id : 'upper-lake';
  const place = getPlaceById(placeId) || getPlaceById('upper-lake')!;

  const { isPlaceSaved, toggleSavePlace } = useApp();
  const isSaved = isPlaceSaved(place.id);

  const [shareCopied, setShareCopied] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [reportField, setReportField] = useState('timings');
  const [reportNote, setReportNote] = useState('');

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${place.name} — Raasta Bhopal Guide`,
          text: `Explore ${place.name} in Bhopal. Find public transit routes, visiting hours, and entry details on Raasta.`,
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
      setReportNote('');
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
              <h1 className="text-lg font-bold leading-tight">{place.name}</h1>
              <p className="text-xs text-[#777585] dark:text-[#918f9f]">{place.area}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="relative p-2 rounded-full hover:bg-[#e6e6ff] dark:hover:bg-[#1f2447] text-[#474554] dark:text-[#c8c4d6] transition-colors"
              title="Share Place"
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
              onClick={() => toggleSavePlace(place.id)}
              className="p-2 rounded-full hover:bg-[#e6e6ff] dark:hover:bg-[#1f2447] text-[#4a40c1] dark:text-[#c4c0ff] transition-colors"
              title={isSaved ? "Saved" : "Save Place"}
              aria-label="Save"
            >
              {isSaved ? <BookmarkCheck className="w-5 h-5 fill-current" /> : <Bookmark className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setShowReportModal(true)}
              className="text-xs font-semibold px-3 py-1.5 rounded-full border border-[#ba1a1a]/30 text-[#ba1a1a] hover:bg-[#ffdad6]/20 transition-colors"
            >
              Report Info
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Media & Primary Details */}
        <div className="lg:col-span-7 space-y-5">
          {/* Panoramic Landmark Photo Banner */}
          <div className="relative w-full h-72 sm:h-96 rounded-[28px] overflow-hidden shadow-lg border border-[#e2e0ed] dark:border-[#26283f]">
            <Image
              src={place.imageUrl}
              alt={place.name}
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover"
              priority
              unoptimized
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#4a40c1] text-white backdrop-blur-md shadow">
                {place.category}
              </span>
              {place.isVerified && (
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#2fbf71] text-white flex items-center gap-1 shadow">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verified {place.lastVerifiedDate}
                </span>
              )}
            </div>

            <div className="absolute bottom-4 left-4 right-4 text-white">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight drop-shadow-md">
                {place.name}
              </h2>
              <p className="text-sm font-semibold text-white/90 drop-shadow flex items-center gap-2 mt-0.5">
                <span>{place.nameHi}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {place.area}
                </span>
              </p>
            </div>
          </div>

          {/* Quick Visiting Information Bento Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-[#777585] dark:text-[#918f9f] mb-1">
                <Ticket className="w-4 h-4 text-[#4a40c1] dark:text-[#c4c0ff]" />
                <span>Entry Fee</span>
              </div>
              <p className="text-sm font-bold text-[#161a33] dark:text-[#dfe0fe] truncate">
                {place.entryFee}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-[#777585] dark:text-[#918f9f] mb-1">
                <Clock className="w-4 h-4 text-[#4a40c1] dark:text-[#c4c0ff]" />
                <span>Hours</span>
              </div>
              <p className="text-sm font-bold text-[#161a33] dark:text-[#dfe0fe] truncate" title={place.timings}>
                {place.timings}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-[#777585] dark:text-[#918f9f] mb-1">
                <Sun className="w-4 h-4 text-[#f5a524]" />
                <span>Best Time</span>
              </div>
              <p className="text-sm font-bold text-[#161a33] dark:text-[#dfe0fe] truncate">
                {place.bestTime}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-[#777585] dark:text-[#918f9f] mb-1">
                <Calendar className="w-4 h-4 text-[#2fbf71]" />
                <span>Visit Time</span>
              </div>
              <p className="text-sm font-bold text-[#161a33] dark:text-[#dfe0fe]">
                ~{place.estimatedVisitDurationMinutes} mins
              </p>
            </div>
          </div>

          {/* Description Section */}
          <div className="p-5 rounded-[26px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm space-y-3">
            <h3 className="text-base font-bold text-[#161a33] dark:text-[#dfe0fe]">
              About {place.name}
            </h3>
            <p className="text-sm leading-relaxed text-[#474554] dark:text-[#c8c4d6]">
              {place.description}
            </p>
            {place.closedDay && (
              <div className="p-3 rounded-xl bg-[#ffdad6]/30 border border-[#ba1a1a]/20 text-xs text-[#ba1a1a] font-semibold flex items-center gap-2">
                <span>⚠️ Note: Closed on every {place.closedDay}.</span>
              </div>
            )}
          </div>

          {/* Highlights & Visitor Tips */}
          <div className="p-5 rounded-[26px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm space-y-3">
            <h3 className="text-base font-bold text-[#161a33] dark:text-[#dfe0fe]">
              Key Highlights & Attractions
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {place.highlights.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2.5 rounded-xl bg-[#fbf8ff] dark:bg-[#171a2f] border border-[#e2e0ed]/60 dark:border-[#26283f] text-xs font-semibold text-[#161a33] dark:text-[#dfe0fe]">
                  <Sparkles className="w-3.5 h-3.5 text-[#4a40c1] dark:text-[#c4c0ff] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Public Transit & Wayfinding */}
        <div className="lg:col-span-5 space-y-5">
          {/* Public Transit Connection Card */}
          <div className="p-5 rounded-[26px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bus className="w-5 h-5 text-[#4a40c1] dark:text-[#c4c0ff]" />
                <h3 className="text-base font-bold text-[#161a33] dark:text-[#dfe0fe]">
                  Public Transit Guide
                </h3>
              </div>
              <span className="text-[11px] font-bold text-[#2fbf71] bg-[#2fbf71]/15 px-2.5 py-0.5 rounded-full">
                Eco Choice
              </span>
            </div>

            {/* Nearest Stop Information */}
            <div className="p-3.5 rounded-2xl bg-[#f1effc] dark:bg-[#171a2f] border border-[#e2e0ed] dark:border-[#26283f] space-y-1.5">
              <span className="text-xs text-[#777585] dark:text-[#918f9f] font-semibold">Nearest Stop / Hub</span>
              <p className="text-sm font-bold text-[#161a33] dark:text-[#dfe0fe]">
                {place.nearestStop}
              </p>
              <div className="flex items-center gap-1.5 text-xs text-[#4a40c1] dark:text-[#c4c0ff] font-semibold">
                <Footprints className="w-3.5 h-3.5" />
                <span>{place.nearestStopDistanceMeters}m walk to entrance</span>
              </div>
            </div>

            {/* Recommended Transit Lines */}
            <div>
              <span className="text-xs text-[#777585] dark:text-[#918f9f] font-semibold block mb-2">
                Connecting Routes & Options:
              </span>
              <div className="flex flex-wrap gap-2">
                {place.transitOptions.map((opt, i) => (
                  <span
                    key={i}
                    className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0ff] border border-[#dcdcfa] dark:border-[#30334a]"
                  >
                    {opt}
                  </span>
                ))}
              </div>
            </div>

            {/* Primary Action: Plan Route Here */}
            <Link
              href={`/plan?to=${encodeURIComponent(place.name)}`}
              className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#4a40c1] via-[#635bdb] to-[#8a63f0] text-white font-bold text-sm shadow-md shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
            >
              <NavigationIcon className="w-4 h-4" />
              Plan Route to {place.name}
            </Link>

            {/* Secondary Action: Ask Raasta */}
            <Link
              href={`/ask?q=${encodeURIComponent(`How to reach ${place.name} cheaply?`)}`}
              className="w-full py-3 px-6 rounded-full bg-[#f1effc] dark:bg-[#26283f] hover:bg-[#e6e6ff] dark:hover:bg-[#30334a] text-[#4a40c1] dark:text-[#c4c0ff] font-bold text-xs transition-colors flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Ask Raasta about timings & secret tips
            </Link>
          </div>

          {/* External Map Link Box */}
          <div className="p-4 rounded-[22px] bg-[#fbf8ff] dark:bg-[#171a2f] border border-[#e2e0ed] dark:border-[#26283f] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-5 h-5 text-[#2fbf71]" />
              <div>
                <p className="text-xs font-bold text-[#161a33] dark:text-[#dfe0fe]">Bhopal Geographic Coordinates</p>
                <p className="text-[11px] text-[#777585] dark:text-[#918f9f]">{place.latitude.toFixed(4)}° N, {place.longitude.toFixed(4)}° E</p>
              </div>
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full hover:bg-white dark:hover:bg-[#26283f] text-[#777585] dark:text-[#918f9f] transition-colors"
              title="Open Google Maps"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Report Info Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-[#1b1e34] rounded-[28px] p-6 shadow-2xl border border-[#e2e0ed] dark:border-[#30334a]">
            <div className="flex items-center justify-between pb-3 border-b border-[#e2e0ed] dark:border-[#30334a]">
              <div className="flex items-center gap-2 text-[#ba1a1a]">
                <ShieldAlert className="w-5 h-5" />
                <h3 className="font-bold text-base text-[#161a33] dark:text-[#dfe0fe]">Suggest Place Correction</h3>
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
                <h4 className="font-bold text-base text-[#161a33] dark:text-[#dfe0fe]">Feedback Logged!</h4>
                <p className="text-xs text-[#777585] dark:text-[#918f9f]">
                  Thank you! Our Bhopal field-check team will verify this update.
                </p>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#474554] dark:text-[#c8c4d6] mb-1">
                    What needs updating?
                  </label>
                  <select
                    value={reportField}
                    onChange={(e) => setReportField(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#fbf8ff] dark:bg-[#121630] border border-[#e2e0ed] dark:border-[#30334a] text-sm text-[#161a33] dark:text-white"
                  >
                    <option value="timings">Opening hours or weekly off day</option>
                    <option value="entry_fee">Ticket or entry pricing</option>
                    <option value="transit_stop">Nearest stop or walking guidance</option>
                    <option value="details">General description or highlights</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#474554] dark:text-[#c8c4d6] mb-1">
                    Your Correction Notes
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={reportNote}
                    onChange={(e) => setReportNote(e.target.value)}
                    placeholder="e.g. Entry fee increased to ₹30 or closed on Mondays..."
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
                    Submit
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

export default function PlaceDetailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#fbf8ff] dark:bg-[#0e1126] text-[#777585]">
        Loading Place Details...
      </div>
    }>
      <PlaceDetailContent />
    </Suspense>
  );
}
