'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Share2, Bookmark, BookmarkCheck, AlertTriangle, Navigation as NavigationIcon, MapPin, Bus, Footprints, Train, CheckCircle2, ShieldAlert, X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type { TransitPlanJourney, TransitPlanResponse } from '../../../types';

function RouteDetailContent() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const routeId = typeof params?.id === 'string' ? params.id : '';
  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';
  const mode = searchParams.get('mode') || 'all';
  const { isRouteSaved, toggleSaveRoute, setActiveTrip } = useApp();
  const [journey, setJourney] = useState<TransitPlanJourney | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [shareCopied, setShareCopied] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [reportCategory, setReportCategory] = useState('bus_timing');
  const [reportDetails, setReportDetails] = useState('');
  const isSaved = journey ? isRouteSaved(journey.id) : false;

  useEffect(() => {
    if (!routeId || !from || !to) return;
    const controller = new AbortController();
    const query = new URLSearchParams({ from, to, mode, journeyId: routeId });
    fetch(`/api/plan?${query}`, { signal: controller.signal }).then(async (response) => {
      const payload = await response.json();
      if (!response.ok || !payload.success) throw new Error(payload.error?.message || 'Route details are unavailable.');
      const data = payload.data as TransitPlanResponse;
      setJourney(data.journeys[0] ?? null);
      setStatus(data.journeys[0] ? 'ready' : 'error');
      if (!data.journeys[0]) setError('This route is no longer available. Search again for current published options.');
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) {
        setError(cause instanceof Error ? cause.message : 'Route details are unavailable.');
        setStatus('error');
      }
    });
    return () => controller.abort();
  }, [routeId, from, to, mode]);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share && journey) {
      try {
        await navigator.share({ title: `Raasta Route: ${journey.title}`, text: `Route estimate: ${journey.title}. Fare and schedule data are unavailable.`, url });
        return;
      } catch { /* Clipboard is the supported fallback. */ }
    }
    await navigator.clipboard.writeText(url);
    setShareCopied(true);
    window.setTimeout(() => setShareCopied(false), 2500);
  };

  const handleReportSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setReportSubmitted(true);
    window.setTimeout(() => {
      setReportSubmitted(false);
      setShowReportModal(false);
      setReportDetails('');
    }, 2000);
  };

  const handleStartTrip = () => {
    if (!journey || !['all', 'bus', 'metro', 'walk'].includes(mode)) return;
    setActiveTrip({ journey, origin: from, destination: to, mode: mode as 'all' | 'bus' | 'metro' | 'walk', currentStepIndex: 0, completedStepIndexes: [] });
    router.push('/live-trip');
  };

  if (status !== 'ready' || !journey) return <main className="min-h-screen bg-[#fbf8ff] dark:bg-[#0e1126] text-[#161a33] dark:text-[#dfe0fe] p-8"><button onClick={() => router.back()} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#4a40c1]"><ArrowLeft className="h-4 w-4" />Back to results</button><div role="status" className="mx-auto max-w-2xl rounded-[26px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] p-8 text-center">{!routeId || !from || !to ? 'Route context is missing. Return to search and open a route from the results.' : status === 'loading' ? 'Loading published route details…' : error}</div></main>;

  return (
    <main className="min-h-screen bg-[#fbf8ff] dark:bg-[#0e1126] text-[#161a33] dark:text-[#dfe0fe] transition-colors pb-24 md:pb-12">
      <div className="sticky top-0 z-40 backdrop-blur-xl bg-[#fbf8ff]/85 dark:bg-[#0e1126]/85 border-b border-[#e2e0ed] dark:border-[#26283f]"><div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between"><div className="flex items-center gap-3"><button onClick={() => router.back()} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#e6e6ff] dark:hover:bg-[#1f2447]" aria-label="Back"><ArrowLeft className="w-5 h-5" /></button><div><div className="flex items-center gap-2"><h1 className="text-lg font-bold">Route Detail</h1><span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0ff]">Published estimate</span></div><p className="text-xs text-[#777585] dark:text-[#918f9f] truncate max-w-[220px] sm:max-w-sm">{journey.title}</p></div></div><div className="flex items-center gap-2"><button onClick={handleShare} className="relative p-2 rounded-full hover:bg-[#e6e6ff] dark:hover:bg-[#1f2447]" title="Share Route" aria-label="Share"><Share2 className="w-4 h-4" />{shareCopied && <span className="absolute -bottom-8 right-0 text-[10px] font-bold bg-[#161a33] text-white px-2 py-1 rounded shadow-md whitespace-nowrap">Link copied!</span>}</button><button onClick={() => toggleSaveRoute(journey.id)} className="p-2 rounded-full text-[#4a40c1]" title={isSaved ? 'Saved' : 'Save Route'} aria-label="Save">{isSaved ? <BookmarkCheck className="w-5 h-5 fill-current" /> : <Bookmark className="w-5 h-5" />}</button><button onClick={() => setShowReportModal(true)} className="text-xs font-semibold px-3 py-1.5 rounded-full border border-[#ba1a1a]/30 text-[#ba1a1a]">Report Error</button></div></div></div>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4"><div className="relative w-full h-64 sm:h-72 rounded-[26px] overflow-hidden bg-[#e8edfb] dark:bg-[#090c21] shadow-md border border-[#e2e0ed] dark:border-[#26283f] flex items-center justify-center p-8 text-center"><p className="max-w-sm text-sm text-[#474554] dark:text-[#c8c4d6]">Map preview is unavailable until route geometry and a map provider are configured.</p></div>
          <div className="p-5 rounded-[26px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm space-y-4"><div><span className="text-xs uppercase font-bold tracking-wider text-[#777585] dark:text-[#918f9f]">Estimated Duration</span><div className="text-3xl font-extrabold flex items-baseline gap-2"><span>{journey.totalDurationMinutes === null ? 'Unavailable' : `~${journey.totalDurationMinutes} min`}</span><span className="text-sm font-bold text-[#777585]">Fare unavailable</span></div></div><div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#e2e0ed] dark:border-[#30334a] text-center"><div className="p-2 rounded-xl bg-[#fbf8ff] dark:bg-[#171a2f]"><span className="text-[11px] text-[#777585]">Transfers</span><p className="text-sm font-bold">{journey.transferCount}</p></div><div className="p-2 rounded-xl bg-[#fbf8ff] dark:bg-[#171a2f]"><span className="text-[11px] text-[#777585]">Walking</span><p className="text-sm font-bold">{journey.walkingDistanceMeters} m</p></div><div className="p-2 rounded-xl bg-[#fbf8ff] dark:bg-[#171a2f]"><span className="text-[11px] text-[#777585]">Route Type</span><p className="text-sm font-bold text-[#4a40c1]">{journey.label}</p></div></div><div className="p-3 rounded-2xl bg-[#fef3c7] dark:bg-[#78350f]/30 border border-[#f59e0b]/30 flex items-start gap-2.5"><AlertTriangle className="w-4 h-4 text-[#b45309] shrink-0 mt-0.5" /><div className="text-xs text-[#92400e] dark:text-[#fde68a]">Published path estimates may differ from actual travel conditions. Timetable and alert data are unavailable.</div></div><button onClick={handleStartTrip} className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#4a40c1] via-[#635bdb] to-[#8a63f0] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2"><NavigationIcon className="w-4 h-4" />Start Trip</button></div>
        </div>
        <div className="lg:col-span-7 space-y-4"><div className="flex items-center justify-between"><h2 className="text-lg font-bold">Turn-by-Turn Journey Steps</h2><span className="text-xs text-[#777585]">{journey.legs.length} stages</span></div><div className="relative pl-6 sm:pl-8 space-y-4"><div className="absolute left-[15px] sm:left-[19px] top-4 bottom-4 w-1 bg-[#dcdcfa] dark:bg-[#30334a] rounded-full" />{journey.legs.map((leg, index) => <JourneyLegCard key={leg.id || index} leg={leg} />)}</div></div>
      </div>
      {showReportModal && <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"><div className="w-full max-w-md bg-white dark:bg-[#1b1e34] rounded-[28px] p-6 shadow-2xl border border-[#e2e0ed] dark:border-[#30334a]"><div className="flex items-center justify-between pb-3 border-b border-[#e2e0ed] dark:border-[#30334a]"><div className="flex items-center gap-2 text-[#ba1a1a]"><ShieldAlert className="w-5 h-5" /><h3 className="font-bold text-base text-[#161a33] dark:text-[#dfe0fe]">Report Incorrect Info</h3></div><button onClick={() => setShowReportModal(false)} className="p-1.5 rounded-full"><X className="w-4 h-4" /></button></div>{reportSubmitted ? <div className="py-8 text-center space-y-3"><CheckCircle2 className="w-12 h-12 text-[#2fbf71] mx-auto" /><h4 className="font-bold">Thank you</h4><p className="text-xs text-[#777585]">This demo report has not been sent to a review queue.</p></div> : <form onSubmit={handleReportSubmit} className="mt-4 space-y-4"><label className="block text-xs font-semibold">What is inaccurate?<select value={reportCategory} onChange={(event) => setReportCategory(event.target.value)} className="mt-1 w-full px-3 py-2 rounded-xl bg-[#fbf8ff] dark:bg-[#121630] border border-[#e2e0ed] dark:border-[#30334a] text-sm"><option value="bus_timing">Bus frequency or timing changed</option><option value="fare_change">Fare amount is incorrect</option><option value="stop_location">Stop location / platform wrong</option><option value="route_cancelled">Route does not operate</option><option value="other">Other transit issue</option></select></label><label className="block text-xs font-semibold">Details<textarea rows={3} required value={reportDetails} onChange={(event) => setReportDetails(event.target.value)} className="mt-1 w-full px-3 py-2 rounded-xl bg-[#fbf8ff] dark:bg-[#121630] border border-[#e2e0ed] dark:border-[#30334a] text-sm" /></label><div className="flex justify-end gap-2"><button type="button" onClick={() => setShowReportModal(false)} className="px-4 py-2 rounded-full text-xs font-semibold">Cancel</button><button type="submit" className="px-5 py-2 rounded-full bg-[#ba1a1a] text-white text-xs font-bold">Submit Report</button></div></form>}</div></div>}
    </main>
  );
}

function JourneyLegCard({ leg }: { leg: TransitPlanJourney['legs'][number] }) {
  const modeIcon = leg.mode === 'walk' ? <Footprints className="w-4 h-4" /> : leg.mode === 'bus' ? <Bus className="w-4 h-4" /> : leg.mode === 'metro' ? <Train className="w-4 h-4" /> : <MapPin className="w-4 h-4" />;
  return <article className="relative p-4 sm:p-5 rounded-[22px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm"><div className="absolute -left-[24px] sm:-left-[28px] top-3.5 w-8 h-8 rounded-full bg-[#635bdb] flex items-center justify-center text-white shadow-sm z-10">{modeIcon}</div><div className="flex items-start justify-between gap-3"><div><div className="flex items-center gap-2 flex-wrap"><span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0d6]">{leg.mode}</span>{leg.routeName && <span className="font-bold text-sm">{leg.routeName}</span>}</div><h3 className="font-semibold text-sm mt-1.5">{leg.instructions}</h3></div><div className="text-right shrink-0"><span className="text-sm font-bold text-[#4a40c1]">{leg.durationMinutes === null ? 'Unavailable' : `~${leg.durationMinutes} min`}</span><div className="text-xs text-[#777585]">Fare unavailable</div></div></div><div className="mt-3 text-xs text-[#474554] dark:text-[#c8c4d6] space-y-1"><div><strong>Board:</strong> {leg.from}</div><div><strong>Alight:</strong> {leg.to}</div>{leg.headsign && <div><strong>Direction:</strong> {leg.headsign}</div>}</div></article>;
}

export default function RouteDetailPage() {
  return <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#fbf8ff] dark:bg-[#0e1126] text-[#777585]">Loading Route Details…</div>}><RouteDetailContent /></Suspense>;
}
