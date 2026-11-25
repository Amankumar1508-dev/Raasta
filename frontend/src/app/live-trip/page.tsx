'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Circle, LocateFixed, MapPin, Navigation, Radio } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function LiveTripPage() {
  const router = useRouter();
  const { activeTrip, setActiveTrip } = useApp();
  const watchId = useRef<number | null>(null);
  const [tracking, setTracking] = useState(false);
  const [locationStatus, setLocationStatus] = useState<'idle' | 'requesting' | 'active' | 'error'>('idle');
  const [locationError, setLocationError] = useState('');
  const [hasLocation, setHasLocation] = useState(false);
  const [showEndDialog, setShowEndDialog] = useState(false);
  const [showReplanInfo, setShowReplanInfo] = useState(false);

  useEffect(() => () => {
    if (watchId.current !== null && navigator.geolocation) navigator.geolocation.clearWatch(watchId.current);
  }, []);

  const stopTracking = () => {
    if (watchId.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    setTracking(false);
    setLocationStatus('idle');
    setHasLocation(false);
  };

  const startTracking = () => {
    if (!navigator.geolocation) {
      setLocationError('This browser does not support location tracking.');
      setLocationStatus('error');
      return;
    }
    setLocationError('');
    setLocationStatus('requesting');
    const id = navigator.geolocation.watchPosition(
      () => {
        setHasLocation(true);
        setTracking(true);
        setLocationStatus('active');
      },
      (error) => {
        if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
        watchId.current = null;
        setTracking(false);
        setLocationStatus('error');
        setLocationError(error.code === error.PERMISSION_DENIED ? 'Location permission was denied. You can continue by marking journey steps manually.' : 'Your location is unavailable. You can continue by marking journey steps manually.');
      },
      { enableHighAccuracy: true, maximumAge: 5_000, timeout: 15_000 },
    );
    watchId.current = id;
  };

  const markStepComplete = (index: number) => {
    if (!activeTrip || activeTrip.completedStepIndexes.includes(index)) return;
    const completedStepIndexes = [...activeTrip.completedStepIndexes, index].sort((a, b) => a - b);
    setActiveTrip({
      ...activeTrip,
      completedStepIndexes,
      currentStepIndex: Math.min(index + 1, activeTrip.journey.legs.length - 1),
    });
  };

  const endTrip = () => {
    stopTracking();
    setActiveTrip(null);
    router.push('/trips');
  };

  if (!activeTrip) return <main className="min-h-screen bg-[#fbf8ff] dark:bg-[#0e1126] text-[#161a33] dark:text-[#dfe0fe] p-8"><div className="mx-auto max-w-2xl rounded-[26px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] p-8 text-center"><h1 className="text-xl font-bold">No active trip</h1><p className="mt-2 text-sm text-[#777585] dark:text-[#918f9f]">Start a trip from current published route results. Active trips stay in this browser session only.</p><button onClick={() => router.push('/plan')} className="mt-5 rounded-full bg-[#4a40c1] px-5 py-2.5 text-sm font-bold text-white">Plan a trip</button></div></main>;

  const steps = activeTrip.journey.legs;
  const currentLeg = steps[activeTrip.currentStepIndex];
  const progressPercent = Math.round((activeTrip.completedStepIndexes.length / steps.length) * 100);

  return (
    <main className="min-h-screen bg-[#fbf8ff] dark:bg-[#0e1126] text-[#161a33] dark:text-[#dfe0fe] transition-colors pb-24 md:pb-12">
      <div className="sticky top-0 z-40 backdrop-blur-xl bg-[#fbf8ff]/85 dark:bg-[#0e1126]/85 border-b border-[#e2e0ed] dark:border-[#26283f]"><div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between"><div className="flex items-center gap-3"><button onClick={() => router.back()} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#e6e6ff] dark:hover:bg-[#1f2447]" aria-label="Back"><ArrowLeft className="w-5 h-5" /></button><div><div className="flex items-center gap-2"><Radio className={`w-4 h-4 ${tracking ? 'text-[#2fbf71] animate-pulse' : 'text-[#777585]'}`} /><h1 className="text-base font-extrabold">Trip Guide</h1><span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0ff]">Step {activeTrip.currentStepIndex + 1} of {steps.length}</span></div><p className="text-xs text-[#777585] dark:text-[#918f9f] truncate max-w-[220px]">{activeTrip.origin} → {activeTrip.destination}</p></div></div><button onClick={() => setShowEndDialog(true)} className="px-3.5 py-1.5 rounded-full border border-[#e2e0ed] dark:border-[#30334a] text-xs font-semibold">End Trip</button></div></div>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4"><section className="p-5 rounded-[28px] bg-gradient-to-br from-[#4a40c1] via-[#635bdb] to-[#8a63f0] text-white shadow-lg space-y-3"><div className="flex items-center justify-between text-xs text-white/80 font-semibold"><span className="flex items-center gap-1.5"><Navigation className="w-4 h-4" />CURRENT STEP</span><span>{progressPercent}% complete</span></div><div className="w-full h-2 rounded-full bg-black/20 overflow-hidden"><div className="h-full bg-[#2fbf71] rounded-full transition-all" style={{ width: `${progressPercent}%` }} /></div>{currentLeg ? <><div className="pt-2"><span className="text-xs uppercase font-extrabold bg-white/20 px-2.5 py-0.5 rounded-full">{currentLeg.mode}{currentLeg.routeName ? ` • ${currentLeg.routeName}` : ''}</span><h2 className="text-xl font-extrabold leading-snug mt-2">{currentLeg.instructions}</h2></div><div className="pt-2 border-t border-white/20 flex items-center justify-between text-xs"><div><span className="opacity-75 block text-[10px]">NEXT WAYPOINT</span><span className="font-bold">{currentLeg.to}</span></div><div className="text-right"><span className="opacity-75 block text-[10px]">ESTIMATED STEP TIME</span><span className="font-bold">{currentLeg.durationMinutes === null ? 'Unavailable' : `~${currentLeg.durationMinutes} min`}</span></div></div><button onClick={() => markStepComplete(activeTrip.currentStepIndex)} disabled={activeTrip.completedStepIndexes.includes(activeTrip.currentStepIndex)} className="w-full mt-2 py-3 rounded-full bg-white text-[#4a40c1] font-bold text-xs disabled:opacity-60">{activeTrip.completedStepIndexes.includes(activeTrip.currentStepIndex) ? 'Step completed' : 'Mark Step as Done'}</button></> : <p>All available journey steps are complete.</p>}</section>
          <section className="rounded-[26px] overflow-hidden bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm"><div className="h-44 flex flex-col items-center justify-center gap-2 bg-[#e8edfb] dark:bg-[#090c21] p-5 text-center"><MapPin className="w-6 h-6 text-[#4a40c1]" /><p className="text-sm font-semibold">Map preview unavailable</p><p className="text-xs text-[#777585] dark:text-[#918f9f]">This route has no published geometry or configured map provider.</p></div><div className="p-4 space-y-3"><p className="text-xs text-[#474554] dark:text-[#c8c4d6]">Location tracking uses your device position only. Raasta does not receive or store your coordinates.</p>{locationStatus === 'error' && <p role="status" className="text-xs text-red-600">{locationError}</p>}{locationStatus === 'active' && <p role="status" className="text-xs text-[#1e824c] dark:text-[#2fbf71]">{hasLocation ? 'Location updates are active.' : 'Waiting for a location update…'} Off-route detection is unavailable without route geometry.</p>}<div className="flex gap-2">{tracking ? <button onClick={stopTracking} className="flex-1 rounded-full bg-[#e6e6ff] dark:bg-[#26283f] px-4 py-2.5 text-xs font-bold text-[#4a40c1] dark:text-[#c4c0ff]">Stop Location</button> : <button onClick={startTracking} disabled={locationStatus === 'requesting'} className="flex-1 rounded-full bg-[#4a40c1] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-60"><LocateFixed className="inline h-3.5 w-3.5 mr-1" />{locationStatus === 'requesting' ? 'Requesting permission…' : 'Start Location'}</button>}<button onClick={() => setShowReplanInfo(true)} className="flex-1 rounded-full border border-[#e2e0ed] dark:border-[#30334a] px-3 py-2.5 text-xs font-bold">Change Plan</button></div></div></section>
        </div>
        <section className="lg:col-span-7 space-y-4"><div className="flex items-center justify-between"><h2 className="text-base font-bold">Journey Progress</h2><span className="text-xs text-[#777585]">Mark steps manually</span></div><div className="space-y-3">{steps.map((leg, index) => { const done = activeTrip.completedStepIndexes.includes(index); const current = activeTrip.currentStepIndex === index; return <button type="button" key={leg.id} onClick={() => markStepComplete(index)} disabled={done} className={`w-full text-left p-4 sm:p-5 rounded-[24px] border transition-all shadow-sm ${current ? 'bg-white dark:bg-[#1b1e34] border-[#635bdb] ring-2 ring-[#635bdb]/20' : done ? 'bg-[#f1effc]/50 dark:bg-[#171a2f]/50 border-[#e2e0ed] dark:border-[#26283f] opacity-80' : 'bg-white dark:bg-[#1b1e34] border-[#e2e0ed] dark:border-[#30334a]'}`}><div className="flex items-start justify-between gap-3"><div className="flex items-start gap-3"><span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${done ? 'bg-[#2fbf71] text-white' : current ? 'bg-[#635bdb] text-white' : 'bg-[#e2e0ed] dark:bg-[#26283f]'}`}>{done ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}</span><div><span className="text-[11px] font-bold uppercase tracking-wider text-[#777585] dark:text-[#918f9f]">{leg.mode}{leg.routeName ? ` • ${leg.routeName}` : ''}{current ? ' • Active step' : ''}</span><h3 className="text-sm font-bold mt-1">{leg.instructions}</h3><p className="text-xs text-[#777585] dark:text-[#918f9f] mt-1">From: {leg.from} • To: {leg.to}</p></div></div><span className="text-xs font-bold text-[#4a40c1] dark:text-[#c4c0ff]">{leg.durationMinutes === null ? 'Unavailable' : `~${leg.durationMinutes} min`}</span></div></button>; })}</div></section>
      </div>
      {showEndDialog && <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"><div className="w-full max-w-sm rounded-[28px] bg-white dark:bg-[#1b1e34] p-6 text-center space-y-4"><h2 className="text-lg font-bold">End this trip?</h2><p className="text-xs text-[#777585]">Location tracking will stop. This session-only trip will be cleared and no trip history will be saved.</p><div className="flex gap-2"><button onClick={() => setShowEndDialog(false)} className="flex-1 rounded-full bg-[#f1effc] dark:bg-[#26283f] py-2.5 text-xs font-bold">Continue trip</button><button onClick={endTrip} className="flex-1 rounded-full bg-[#ba1a1a] py-2.5 text-xs font-bold text-white">End trip</button></div></div></div>}
      {showReplanInfo && <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"><div className="w-full max-w-sm rounded-[28px] bg-white dark:bg-[#1b1e34] p-6 space-y-4"><h2 className="text-lg font-bold">Route changes unavailable</h2><p className="text-xs text-[#777585]">Replanning needs route geometry and current-location search support, which are not connected yet. You can end this trip and plan another published route.</p><button onClick={() => setShowReplanInfo(false)} className="w-full rounded-full bg-[#4a40c1] py-2.5 text-xs font-bold text-white">Close</button></div></div>}
    </main>
  );
}
