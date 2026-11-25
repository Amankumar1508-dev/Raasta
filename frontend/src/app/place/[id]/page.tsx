'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Bookmark, BookmarkCheck, Calendar, CheckCircle2, Clock, ImageOff, MapPin, Navigation, Share2, Sun, Ticket } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type { PublishedPlace } from '../../../types';

const categoryLabel: Record<PublishedPlace['category'], string> = {
  heritage: 'Heritage', lake: 'Lake', nature: 'Nature', museum: 'Museum', temple: 'Temple', market: 'Market', food: 'Food', other: 'Other',
};
const unavailable = 'Unavailable';
const timeLabel = (value: string | null) => value ? value.slice(0, 5) : unavailable;

export default function PlaceDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const placeId = typeof params?.id === 'string' ? params.id : '';
  const { isPlaceSaved, toggleSavePlace } = useApp();
  const [place, setPlace] = useState<PublishedPlace | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  useEffect(() => {
    if (!placeId) return;
    const controller = new AbortController();
    fetch(`/api/places/${encodeURIComponent(placeId)}`, { signal: controller.signal }).then(async (response) => {
      const payload = await response.json();
      if (!response.ok || !payload.success) throw new Error('Unavailable');
      setPlace(payload.data as PublishedPlace);
    }).catch(() => { if (!controller.signal.aborted) setError(true); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [placeId]);

  const handleShare = async () => {
    if (!place) return;
    const url = window.location.href;
    try {
      if (navigator.share) { await navigator.share({ title: `${place.name} — Raasta`, url }); return; }
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2500);
    } catch { /* Sharing can be dismissed by the user. */ }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-[#fbf8ff] dark:bg-[#0e1126] text-[#777585]">Loading place details…</div>;
  if (error || !place) return <main className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#fbf8ff] dark:bg-[#0e1126] text-[#161a33] dark:text-[#dfe0fe]"><h1 className="text-xl font-bold">{error ? 'Place details are temporarily unavailable' : 'Published place not found'}</h1><Link href="/explore" className="text-sm font-semibold text-[#4a40c1]">Back to Explore</Link></main>;

  const photo = place.photos?.[0];
  const saved = isPlaceSaved(place.id);
  const fee = place.entryFeeAdult == null ? unavailable : `₹${place.entryFeeAdult}`;
  const verifiedAt = place.lastVerifiedAt ? new Date(place.lastVerifiedAt).toLocaleDateString() : null;

  return <main className="min-h-screen bg-[#fbf8ff] dark:bg-[#0e1126] text-[#161a33] dark:text-[#dfe0fe] transition-colors pb-24 md:pb-12">
    <div className="sticky top-0 z-40 backdrop-blur-xl bg-[#fbf8ff]/85 dark:bg-[#0e1126]/85 border-b border-[#e2e0ed] dark:border-[#26283f]"><div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between"><div className="flex items-center gap-3"><button onClick={() => router.back()} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#e6e6ff] dark:hover:bg-[#1f2447]" aria-label="Back"><ArrowLeft className="w-5 h-5" /></button><div><h1 className="text-lg font-bold leading-tight">{place.name}</h1><p className="text-xs text-[#777585]">{categoryLabel[place.category]}</p></div></div><div className="flex items-center gap-2"><button onClick={handleShare} className="relative p-2 rounded-full hover:bg-[#e6e6ff] dark:hover:bg-[#1f2447]" aria-label="Share place"><Share2 className="w-4 h-4" />{shareCopied && <span className="absolute -bottom-8 right-0 text-[10px] font-bold bg-[#161a33] text-white px-2 py-1 rounded">Link copied</span>}</button><button onClick={() => toggleSavePlace(place.id)} className="p-2 rounded-full text-[#4a40c1]" title={saved ? 'Saved' : 'Save place'} aria-label="Save place">{saved ? <BookmarkCheck className="w-5 h-5 fill-current" /> : <Bookmark className="w-5 h-5" />}</button></div></div></div>
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 space-y-5">
        <div className="relative w-full h-72 sm:h-96 rounded-[28px] overflow-hidden shadow-lg border border-[#e2e0ed] dark:border-[#26283f] bg-[#e6e6ff] dark:bg-[#26283f]">{photo ? <Image src={photo.publicUrl} alt={place.name} fill sizes="(max-width: 1024px) 100vw, 60vw" unoptimized className="object-cover" /> : <div className="h-full flex flex-col items-center justify-center gap-2 text-[#777585]"><ImageOff className="w-10 h-10" /><span className="text-sm">Photo unavailable</span></div>}<div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" /><div className="absolute top-4 left-4 flex items-center gap-2"><span className="px-3 py-1 rounded-full text-xs font-bold bg-[#4a40c1] text-white">{categoryLabel[place.category]}</span>{place.verificationStatus === 'verified' && <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#2fbf71] text-white flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" />Verified{verifiedAt ? ` ${verifiedAt}` : ''}</span>}</div><div className="absolute bottom-4 left-4 right-4 text-white"><h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{place.name}</h2>{place.nameHi && <p className="text-sm font-semibold text-white/90 mt-0.5">{place.nameHi}</p>}</div></div>
        {photo && (photo.credit || photo.license) && <p className="text-[11px] text-[#777585]">{[photo.credit, photo.license].filter(Boolean).join(' · ')}</p>}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[{ icon: <Ticket className="w-4 h-4" />, label: 'Adult entry', value: fee }, { icon: <Clock className="w-4 h-4" />, label: 'Hours', value: `${timeLabel(place.openingTime)} – ${timeLabel(place.closingTime)}` }, { icon: <Sun className="w-4 h-4" />, label: 'Best time', value: place.bestTimeOfDay || unavailable }, { icon: <Calendar className="w-4 h-4" />, label: 'Visit time', value: place.timeNeededMin == null ? unavailable : `${place.timeNeededMin} min` }].map((item) => <div key={item.label} className="p-3.5 rounded-2xl bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a]"><div className="flex items-center gap-1.5 text-xs text-[#777585] mb-1">{item.icon}<span>{item.label}</span></div><p className="text-sm font-bold truncate" title={item.value}>{item.value}</p></div>)}
        </div>
        <section className="p-5 rounded-[26px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] space-y-3"><h3 className="text-base font-bold">About {place.name}</h3><p className="text-sm leading-relaxed text-[#474554] dark:text-[#c8c4d6]">{place.description || 'Description unavailable.'}</p>{place.closedDay && <p className="p-3 rounded-xl bg-[#ffdad6]/30 text-xs text-[#ba1a1a] font-semibold">Closed day: {place.closedDay}</p>}</section>
        <section className="p-5 rounded-[26px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] space-y-3"><h3 className="text-base font-bold">Visitor information</h3><dl className="space-y-3 text-sm">{[['Best season', place.bestSeason], ['Visitor tips', place.viewTips], ['Accessibility', place.accessibilityInfo], ['Safety notes', place.safetyNotes], ['Nearby facilities', place.nearbyFacilities]].map(([label, value]) => <div key={label} className="grid grid-cols-[9rem_1fr] gap-3"><dt className="text-[#777585]">{label}</dt><dd>{value || unavailable}</dd></div>)}</dl></section>
      </div>
      <aside className="lg:col-span-5 space-y-5"><section className="p-5 rounded-[26px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] space-y-4"><div className="flex items-center gap-2"><MapPin className="w-5 h-5 text-[#4a40c1]" /><h3 className="text-base font-bold">Location</h3></div><div className="p-3.5 rounded-2xl bg-[#f1effc] dark:bg-[#171a2f] text-sm"><p className="font-semibold">Coordinates</p><p className="text-xs text-[#777585] mt-1">{Number.isFinite(place.latitude) && Number.isFinite(place.longitude) ? `${place.latitude.toFixed(5)}, ${place.longitude.toFixed(5)}` : unavailable}</p></div><p className="text-xs text-[#777585]">Nearest transit stop and walking guidance are unavailable.</p><Link href={`/plan?to=${encodeURIComponent(place.name)}`} className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#4a40c1] via-[#635bdb] to-[#8a63f0] text-white font-bold text-sm flex items-center justify-center gap-2"><Navigation className="w-4 h-4" />Plan route to {place.name}</Link></section><section className="p-4 rounded-[22px] bg-[#fbf8ff] dark:bg-[#171a2f] border border-[#e2e0ed] dark:border-[#26283f] text-xs text-[#777585]"><p>Information status: {place.verificationStatus.replace('_', ' ')}{verifiedAt ? ` · Last verified ${verifiedAt}` : ''}</p><p className="mt-1">Fee, hours, and access details may be missing when no published value is available.</p></section></aside>
    </div>
  </main>;
}
