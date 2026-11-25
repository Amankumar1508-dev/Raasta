'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Bus, Footprints, Clock, Bookmark, Navigation, SlidersHorizontal, ChevronRight, Info, Train } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { TransitPlanJourney, TransitPlanResponse } from '../../types';

function ResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toggleSaveRoute, isRouteSaved, setActiveTrip } = useApp();
  const fromQuery = searchParams.get('from') || '';
  const toQuery = searchParams.get('to') || '';
  const mode = searchParams.get('mode') || 'all';
  const [plan, setPlan] = useState<TransitPlanResponse | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'fastest' | 'easiest'>('all');
  const [selectedJourneyId, setSelectedJourneyId] = useState('');

  useEffect(() => {
    if (!fromQuery || !toQuery) return;
    const controller = new AbortController();
    fetch('/api/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ origin: fromQuery, destination: toQuery, mode }),
      signal: controller.signal,
    }).then(async (response) => {
      const payload = await response.json();
      if (!response.ok || !payload.success) throw new Error(payload.error?.message || 'Route search is unavailable.');
      setPlan(payload.data as TransitPlanResponse);
      setSelectedJourneyId(payload.data.journeys[0]?.id || '');
      setStatus('ready');
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) {
        setError(cause instanceof Error ? cause.message : 'Route search is unavailable.');
        setStatus('error');
      }
    });
    return () => controller.abort();
  }, [fromQuery, toQuery, mode]);

  const filteredJourneys = useMemo(() => (plan?.journeys ?? []).filter((journey) => {
    if (activeTab === 'fastest') return journey.label === 'Fastest';
    if (activeTab === 'easiest') return journey.label === 'Easiest';
    return true;
  }), [plan, activeTab]);
  const selectedJourney = filteredJourneys.find((journey) => journey.id === selectedJourneyId) ?? filteredJourneys[0];
  const routeHref = (journey: TransitPlanJourney) => `/route/${journey.id}?from=${encodeURIComponent(fromQuery)}&to=${encodeURIComponent(toQuery)}&mode=${encodeURIComponent(mode)}`;
  const startTrip = (journey: TransitPlanJourney) => {
    if (!['all', 'bus', 'metro', 'walk'].includes(mode)) return;
    setActiveTrip({ journey, origin: fromQuery, destination: toQuery, mode: mode as 'all' | 'bus' | 'metro' | 'walk', currentStepIndex: 0, completedStepIndexes: [] });
    router.push('/live-trip');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
      <div className="bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-[28px] p-4 sm:p-6 mb-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/plan" className="p-2 rounded-full hover:bg-[#f1effc] dark:hover:bg-[#26283f] text-[#4a40c1] dark:text-[#c4c0ff]" title="Edit Route Search"><ArrowLeft className="w-5 h-5" /></Link>
            <div>
              <div className="flex items-center gap-2 text-base sm:text-lg font-extrabold text-[#161a33] dark:text-[#dfe0fe]"><span>{fromQuery || 'Origin'}</span><ArrowRight className="w-4 h-4 text-[#777585]" /><span className="text-[#4a40c1] dark:text-[#c4c0ff]">{toQuery || 'Destination'}</span></div>
              <div className="text-xs text-[#777585] dark:text-[#918f9f] mt-0.5">{status === 'loading' ? 'Searching published route data…' : status === 'error' ? 'Route search unavailable' : `${plan?.journeys.length ?? 0} route alternatives`}</div>
            </div>
          </div>
          <Link href="/plan" className="self-start md:self-auto px-4 py-2 rounded-full border border-[#e2e0ed] dark:border-[#30334a] text-xs font-bold text-[#4a40c1] dark:text-[#c4c0ff] flex items-center gap-1.5"><SlidersHorizontal className="w-3.5 h-3.5" /><span>Edit Search</span></Link>
        </div>
        {status === 'ready' && plan && plan.journeys.length > 0 && <div className="mt-5 pt-4 border-t border-[#e2e0ed] dark:border-[#30334a] flex items-center gap-2 overflow-x-auto pb-1">
          {(['all', 'fastest', 'easiest'] as const).map((tab) => <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap ${activeTab === tab ? 'bg-[#4a40c1] text-white' : 'bg-[#f1effc] dark:bg-[#26283f] text-[#474554] dark:text-[#c8c4d6]'}`}>{tab === 'all' ? `All Alternatives (${plan.journeys.length})` : tab === 'fastest' ? `Fastest (${plan.journeys.filter((journey) => journey.label === 'Fastest').length})` : `Easiest (${plan.journeys.filter((journey) => journey.label === 'Easiest').length})`}</button>)}
        </div>}
      </div>

      {(!fromQuery || !toQuery || status !== 'ready') ? <div role="status" className="rounded-[28px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] p-8 text-center text-sm text-[#474554] dark:text-[#c8c4d6]">{!fromQuery || !toQuery ? 'Return to the planner and enter an origin and destination.' : status === 'loading' ? 'Loading published route alternatives…' : error}</div> : filteredJourneys.length === 0 ? <div className="rounded-[28px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] p-8 text-center text-sm text-[#474554] dark:text-[#c8c4d6]">No published route alternatives match this search. Try a different published stop or place.</div> : <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5">
          {filteredJourneys.map((journey) => {
            const isSelected = journey.id === selectedJourney?.id;
            const saved = isRouteSaved(journey.id);
            return <div key={journey.id} onClick={() => setSelectedJourneyId(journey.id)} className={`cursor-pointer bg-white dark:bg-[#1b1e34] border rounded-[28px] p-5 sm:p-6 transition-all ${isSelected ? 'border-[#4a40c1] dark:border-[#c4c0ff] ring-2 ring-[#4a40c1]/20 shadow-md' : 'border-[#e2e0ed] dark:border-[#30334a] hover:border-[#4a40c1]/50 shadow-xs'}`}>
              <div className="flex items-center justify-between gap-2 mb-3"><span className="px-3 py-1 rounded-full text-xs font-bold bg-[#635bdb] text-white">{journey.label}</span><button onClick={(event) => { event.stopPropagation(); toggleSaveRoute(journey.id); }} className={`p-2 rounded-full hover:bg-[#f1effc] dark:hover:bg-[#26283f] ${saved ? 'text-[#4a40c1]' : 'text-[#777585]'}`} title={saved ? 'Remove saved route' : 'Save route'}><Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} /></button></div>
              <div className="flex items-baseline justify-between mb-4"><span className="text-2xl sm:text-3xl font-extrabold text-[#161a33] dark:text-[#dfe0fe]">{journey.totalDurationMinutes === null ? 'Unavailable' : `~${journey.totalDurationMinutes} mins`}</span><div className="text-right"><div className="text-base font-bold text-[#777585] dark:text-[#918f9f]">Fare unavailable</div><div className="text-[10px] font-bold text-[#777585] uppercase">Not published</div></div></div>
              <div className="p-3.5 rounded-2xl bg-[#f8f9fc] dark:bg-[#0e1126] border border-[#e2e0ed] dark:border-[#26283f] mb-4"><div className="flex items-center gap-2 overflow-x-auto text-xs font-semibold text-[#161a33] dark:text-[#dfe0fe]">{journey.legs.map((leg, index) => <React.Fragment key={leg.id}>{index > 0 && <span className="text-[#918f9f]">→</span>}<div className="flex items-center gap-1.5 shrink-0 px-2.5 py-1 rounded-xl bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a]">{leg.mode === 'walk' ? <><Footprints className="w-3.5 h-3.5 text-[#777585]" /><span>{leg.distanceMeters}m</span></> : leg.mode === 'bus' ? <><Bus className="w-3.5 h-3.5 text-[#4a40c1]" /><span className="font-bold">{leg.routeName || 'Bus'}</span></> : leg.mode === 'metro' ? <><Train className="w-3.5 h-3.5 text-[#f5a524]" /><span className="font-bold">{leg.routeName || 'Metro'}</span></> : <><Navigation className="w-3.5 h-3.5 text-[#f5a524]" /><span className="font-bold">Feeder</span></>}</div></React.Fragment>)}</div><div className="mt-2 text-[11px] text-[#777585] dark:text-[#918f9f] flex items-center gap-3"><span>{journey.transferCount === 0 ? 'Direct route' : `${journey.transferCount} transfers`}</span><span>•</span><span>Total walk: {journey.walkingDistanceMeters}m</span></div></div>
              <div className="flex items-center gap-3 pt-1"><Link href={routeHref(journey)} onClick={(event) => event.stopPropagation()} className="flex-1 py-2.5 rounded-full bg-[#f1effc] dark:bg-[#26283f] text-[#4a40c1] dark:text-[#c4c0ff] text-xs font-bold text-center flex items-center justify-center gap-1"><span>View Turn-by-Turn Steps</span><ChevronRight className="w-3.5 h-3.5" /></Link><button onClick={(event) => { event.stopPropagation(); startTrip(journey); }} className="flex-1 py-2.5 rounded-full bg-gradient-to-r from-[#4a40c1] via-[#635bdb] to-[#8a63f0] text-white text-xs font-bold flex items-center justify-center gap-1.5"><Navigation className="w-3.5 h-3.5" /><span>Start Trip</span></button></div>
            </div>;
          })}
          <div className="flex items-start gap-2 p-4 rounded-2xl bg-[#f8f9fc] dark:bg-[#171a2f] border border-[#e2e0ed] dark:border-[#30334a] text-xs text-[#777585] dark:text-[#918f9f]"><Info className="w-4 h-4 text-[#4a40c1] shrink-0 mt-0.5" /><p className="leading-relaxed">Published network paths are estimates. Fare and schedule data are not currently available.</p></div>
        </div>
        <div className="lg:col-span-5 sticky top-24"><div className="bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-[28px] overflow-hidden shadow-lg"><div className="p-4 border-b border-[#e2e0ed] dark:border-[#30334a]"><h3 className="text-sm font-bold text-[#161a33] dark:text-[#dfe0fe]">Selected Route Preview</h3><span className="text-[11px] text-[#777585] dark:text-[#918f9f]">{selectedJourney?.title}</span></div><div className="relative h-80 sm:h-96 w-full bg-[#e8edfb] dark:bg-[#090c21] flex items-center justify-center p-8 text-center"><p className="max-w-sm text-sm text-[#474554] dark:text-[#c8c4d6]">Map preview is unavailable until route geometry and a map provider are configured.</p></div><div className="p-4 bg-[#f8f9fc] dark:bg-[#171a2f] border-t border-[#e2e0ed] dark:border-[#30334a]"><div className="flex items-center justify-between text-xs font-bold text-[#161a33] dark:text-[#dfe0fe]"><span>{selectedJourney?.title}</span><span className="text-[#777585]">Fare unavailable</span></div></div></div></div>
      </div>}
    </div>
  );
}

export default function ResultsPage() {
  return <Suspense fallback={<div className="min-h-screen flex items-center justify-center p-8 text-sm font-bold text-[#474554] dark:text-[#c8c4d6]"><Clock className="mr-2 h-4 w-4 animate-pulse" />Loading published route alternatives…</div>}><ResultsContent /></Suspense>;
}
