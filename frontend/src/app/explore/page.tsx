'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, X, Heart, Clock, ArrowRight, SlidersHorizontal, Compass, ImageOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { PublishedPlace } from '../../types';

const CATEGORIES = [
  { label: 'All', value: '' }, { label: 'Heritage', value: 'heritage' }, { label: 'Lakes', value: 'lake' },
  { label: 'Nature', value: 'nature' }, { label: 'Museums', value: 'museum' }, { label: 'Temples', value: 'temple' },
  { label: 'Markets', value: 'market' }, { label: 'Food', value: 'food' }, { label: 'Other', value: 'other' },
];

const categoryLabel: Record<PublishedPlace['category'], string> = {
  heritage: 'Heritage', lake: 'Lake', nature: 'Nature', museum: 'Museum', temple: 'Temple', market: 'Market', food: 'Food', other: 'Other',
};

export default function ExplorePage() {
  const { toggleSavePlace, isPlaceSaved } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'fee' | 'duration'>('name');
  const [places, setPlaces] = useState<PublishedPlace[]>([]);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setUnavailable(false);
      const params = new URLSearchParams({ sort: sortBy });
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (selectedCategory) params.set('category', selectedCategory);
      try {
        const response = await fetch(`/api/places?${params.toString()}`, { signal: controller.signal });
        const payload = await response.json();
        if (!response.ok || !payload.success) throw new Error('Unavailable');
        setPlaces(payload.data.items as PublishedPlace[]);
      } catch {
        if (!controller.signal.aborted) {
          setPlaces([]);
          setUnavailable(true);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 180);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [searchQuery, selectedCategory, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
      <div className="mb-6 md:mb-8 text-center md:text-left">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0ff] text-xs font-bold mb-2"><Compass className="w-3.5 h-3.5" /><span>Bhopal City Discovery</span></div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#161a33] dark:text-[#dfe0fe] tracking-tight">Explore Bhopal</h1>
        <p className="text-sm text-[#474554] dark:text-[#c8c4d6] mt-1 max-w-2xl">Browse published place information. Hours, fees, and other details appear when they have been provided.</p>
        <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] text-xs font-semibold text-[#161a33] dark:text-[#dfe0fe]"><span className="w-2 h-2 rounded-full bg-[#2fbf71]" /><span>Published place information</span></div>
      </div>

      <div className="bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-[26px] p-4 sm:p-6 mb-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 items-center">
          <div className="relative flex items-center"><Search className="absolute left-3.5 w-4 h-4 text-[#777585] dark:text-[#918f9f] pointer-events-none" /><input type="text" maxLength={100} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search published places..." className="w-full pl-10 pr-9 py-3 rounded-2xl bg-[#f8f9fc] dark:bg-[#0e1126] border border-[#e2e0ed] dark:border-[#26283f] text-sm font-semibold text-[#161a33] dark:text-[#dfe0fe] placeholder-[#918f9f] focus:outline-none focus:border-[#4a40c1]" />{searchQuery && <button aria-label="Clear search" onClick={() => setSearchQuery('')} className="absolute right-3 text-[#777585]"><X className="w-4 h-4" /></button>}</div>
          <div className="flex items-center gap-1.5 text-xs text-[#777585] dark:text-[#918f9f]"><SlidersHorizontal className="w-3.5 h-3.5 shrink-0" /><select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} className="bg-transparent text-xs font-semibold text-[#161a33] dark:text-[#dfe0fe] focus:outline-none cursor-pointer"><option value="name">Name</option><option value="fee">Lowest known entry fee</option><option value="duration">Visit duration</option></select></div>
        </div>
        <div className="mt-4 pt-4 border-t border-[#e2e0ed] dark:border-[#30334a] flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">{CATEGORIES.map((cat) => <button key={cat.value || 'all'} type="button" onClick={() => setSelectedCategory(cat.value)} className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${selectedCategory === cat.value ? 'bg-gradient-to-r from-[#4a40c1] to-[#635bdb] text-white' : 'bg-[#f1effc] dark:bg-[#26283f] text-[#474554] dark:text-[#c8c4d6]'}`}>{cat.label}</button>)}</div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8">
          <div className="flex items-center justify-between mb-4"><span className="text-xs font-bold text-[#777585] dark:text-[#918f9f] uppercase tracking-wider">{loading ? 'Loading places…' : `${places.length} published places`}</span>{(searchQuery || selectedCategory) && <button onClick={() => { setSearchQuery(''); setSelectedCategory(''); }} className="text-xs font-semibold text-[#4a40c1] dark:text-[#c4c0ff] hover:underline">Reset filters</button>}</div>
          {unavailable ? <div className="text-center py-16 bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-[28px] p-8"><Compass className="w-12 h-12 text-[#918f9f] mx-auto mb-3" /><h3 className="text-base font-bold">Places are temporarily unavailable</h3><p className="text-xs text-[#777585] mt-1">Please try again later.</p></div> : !loading && places.length === 0 ? <div className="text-center py-16 bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-[28px] p-8"><Compass className="w-12 h-12 text-[#918f9f] mx-auto mb-3" /><h3 className="text-base font-bold">No published places found</h3><p className="text-xs text-[#777585] mt-1">Try another search or category.</p></div> : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">{places.map((place) => {
              const saved = isPlaceSaved(place.id);
              const photo = place.photos?.[0];
              const fee = place.entryFeeAdult == null ? 'Fee unavailable' : `₹${place.entryFeeAdult}`;
              return <div key={place.id} className="group bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-[26px] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col">
                <div className="relative h-48 w-full overflow-hidden bg-[#e6e6ff] dark:bg-[#26283f]">{photo ? <Image src={photo.publicUrl} alt={place.name} fill sizes="(max-width: 640px) 100vw, 50vw" unoptimized className="object-cover group-hover:scale-105 transition-transform duration-300" /> : <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#777585]"><ImageOff className="w-8 h-8" /><span className="text-xs">Photo unavailable</span></div>}<span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 text-[11px] font-bold text-white">{categoryLabel[place.category]}</span><span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/90 text-[11px] font-bold text-[#161a33]">{fee}</span><button onClick={() => toggleSavePlace(place.id)} className={`absolute bottom-3 right-3 p-2 rounded-full ${saved ? 'bg-red-500 text-white' : 'bg-white/80 text-[#161a33]'}`} title={saved ? 'Remove bookmark' : 'Save destination'}><Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} /></button></div>
                <div className="p-5 flex-1 flex flex-col justify-between"><div><h3 className="text-base font-bold text-[#161a33] dark:text-[#dfe0fe]">{place.name}</h3>{place.nameHi && <div className="text-[11px] font-semibold text-[#777585] mt-0.5">{place.nameHi}</div>}<p className="text-xs text-[#474554] dark:text-[#c8c4d6] mt-2 line-clamp-2 leading-relaxed">{place.description || 'Description unavailable.'}</p></div><div className="mt-4 pt-3 border-t border-[#e2e0ed] dark:border-[#30334a] space-y-2.5"><div className="flex items-center gap-1.5 text-xs text-[#777585]">{place.timeNeededMin == null ? <span>Visit duration unavailable</span> : <><Clock className="w-3 h-3 text-[#f5a524]" /><span>{place.timeNeededMin} min</span></>}</div><div className="flex items-center gap-2 pt-1"><Link href={`/place/${place.id}`} className="flex-1 py-2 rounded-xl bg-[#f1effc] dark:bg-[#26283f] text-[#4a40c1] dark:text-[#c4c0ff] text-xs font-bold text-center">Details</Link><Link href={`/plan?to=${encodeURIComponent(place.name)}`} className="flex-1 py-2 rounded-xl bg-gradient-to-r from-[#4a40c1] to-[#635bdb] text-white text-xs font-bold text-center flex items-center justify-center gap-1"><span>Plan Route</span><ArrowRight className="w-3.5 h-3.5" /></Link></div></div></div>
              </div>;
            })}</div>
          )}
        </div>
        <aside className="lg:col-span-4 sticky top-24 hidden lg:block"><div className="bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] rounded-[28px] overflow-hidden shadow-lg"><div className="p-4 border-b border-[#e2e0ed] dark:border-[#30334a]"><h3 className="text-sm font-bold">Map preview unavailable</h3><p className="text-[11px] text-[#777585] mt-1">A map provider is not configured for this product.</p></div><div className="h-80 flex items-center justify-center bg-[#e8edfb] dark:bg-[#090c21] text-center p-8"><div><Compass className="w-10 h-10 mx-auto mb-3 text-[#777585]" /><p className="text-xs text-[#777585]">Place coordinates are available on each place detail page when published.</p></div></div><div className="p-4 bg-[#f8f9fc] dark:bg-[#171a2f] border-t border-[#e2e0ed] dark:border-[#30334a] text-xs text-[#777585]">Transit connections are not shown until verified data is available.</div></div></aside>
      </div>
    </div>
  );
}
