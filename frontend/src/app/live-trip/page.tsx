'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  CheckCircle2, 
  ShieldAlert, 
  Phone, 
  Radio, 
  Check 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SAMPLE_JOURNEYS } from '../../data/mockData';

export default function LiveTripPage() {
  const router = useRouter();
  const { activeTrip, setActiveTrip } = useApp();
  const journey = activeTrip || SAMPLE_JOURNEYS[0];

  const [currentStepIndex, setCurrentStepIndex] = useState(1); // Default to on-bus leg
  const [completedSteps, setCompletedSteps] = useState<number[]>([0]); // Step 0 walk completed
  const [showEndModal, setShowEndModal] = useState(false);
  const [showSOSModal, setShowSOSModal] = useState(false);
  const [showChangePlanModal, setShowChangePlanModal] = useState(false);

  const steps = journey.legs;
  const currentLeg = steps[currentStepIndex] || steps[0];
  const progressPercent = Math.round(((completedSteps.length) / steps.length) * 100);

  const handleStepComplete = (index: number) => {
    if (!completedSteps.includes(index)) {
      setCompletedSteps(prev => [...prev, index]);
      if (index + 1 < steps.length) {
        setCurrentStepIndex(index + 1);
      } else {
        setShowEndModal(true);
      }
    }
  };

  const handleFinishTrip = () => {
    setActiveTrip(null);
    router.push('/trips');
  };

  return (
    <main className="min-h-screen bg-[#fbf8ff] dark:bg-[#0e1126] text-[#161a33] dark:text-[#dfe0fe] transition-colors pb-24 md:pb-12">
      {/* Top HUD Header */}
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
                <span className="w-2.5 h-2.5 rounded-full bg-[#2fbf71] animate-ping" />
                <h1 className="text-base font-extrabold leading-tight">Live Trip Guide</h1>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0ff]">
                  Step {currentStepIndex + 1} of {steps.length}
                </span>
              </div>
              <p className="text-xs text-[#777585] dark:text-[#918f9f] truncate max-w-[200px] sm:max-w-xs">
                {journey.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSOSModal(true)}
              className="px-3 py-1.5 rounded-full bg-[#ffdad6] text-[#ba1a1a] hover:bg-[#ffdad6]/80 text-xs font-bold transition-colors flex items-center gap-1 shadow-2xs"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>SOS Helpline</span>
            </button>
            <button
              onClick={() => setShowEndModal(true)}
              className="px-3.5 py-1.5 rounded-full border border-[#e2e0ed] dark:border-[#30334a] text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5"
            >
              End Trip
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Live Status HUD & Active Action Card */}
        <div className="lg:col-span-5 space-y-4">
          {/* Active Navigation HUD Banner */}
          <div className="p-5 rounded-[28px] bg-gradient-to-br from-[#4a40c1] via-[#635bdb] to-[#8a63f0] text-white shadow-lg space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between text-xs text-white/80 font-semibold">
              <span className="flex items-center gap-1.5">
                <Radio className="w-4 h-4 animate-pulse text-[#2fbf71]" />
                CURRENT ACTION
              </span>
              <span>{progressPercent}% Complete</span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 rounded-full bg-black/20 overflow-hidden">
              <div 
                className="h-full bg-[#2fbf71] rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="pt-2">
              <div className="flex items-center gap-2 text-xs uppercase font-extrabold tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full w-fit mb-1.5">
                {currentLeg.mode.toUpperCase()} {currentLeg.routeName && `• ${currentLeg.routeName}`}
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold leading-snug">
                {currentLeg.instructions || `${currentLeg.from} → ${currentLeg.to}`}
              </h2>
            </div>

            <div className="pt-2 border-t border-white/20 flex items-center justify-between text-xs text-white/90">
              <div>
                <span className="opacity-75 block text-[10px]">NEXT TRANSFER / STOP</span>
                <span className="font-bold">{currentLeg.to}</span>
              </div>
              <div className="text-right">
                <span className="opacity-75 block text-[10px]">TIME REMAINING</span>
                <span className="font-bold">~{currentLeg.durationMinutes} mins</span>
              </div>
            </div>

            {/* Quick Action Button for this step */}
            <button
              onClick={() => handleStepComplete(currentStepIndex)}
              className="w-full mt-2 py-3 rounded-full bg-white text-[#4a40c1] font-bold text-xs shadow-md hover:bg-white/95 transition-all flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              Mark Step as Done
            </button>
          </div>

          {/* Simulated Real-Time Transit Map Canvas */}
          <div className="relative w-full h-64 rounded-[26px] overflow-hidden bg-gradient-to-br from-[#121630] via-[#1c2242] to-[#0c0f24] shadow-md border border-[#26283f]">
            {/* SVG Corridor */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 250">
              {/* Route Path */}
              <path 
                d="M 50 200 L 120 150 L 220 120 L 320 80" 
                stroke="#635bdb" 
                strokeWidth="6" 
                strokeLinecap="round" 
                fill="none" 
              />
              <path 
                d="M 50 200 L 120 150 L 220 120 L 320 80" 
                stroke="#ffffff" 
                strokeWidth="2" 
                strokeLinecap="round" 
                fill="none" 
              />

              {/* Stops Nodes */}
              <circle cx="50" cy="200" r="6" fill="#2fbf71" stroke="#ffffff" strokeWidth="2" />
              <text x="50" y="222" fill="#ffffff" fontSize="9" textAnchor="middle">Origin</text>

              <circle cx="120" cy="150" r="7" fill="#635bdb" stroke="#ffffff" strokeWidth="2" />
              <text x="120" y="172" fill="#c4c0ff" fontSize="9" textAnchor="middle">Karond</text>

              {/* Pulsing Active Location */}
              <circle cx="170" cy="135" r="14" fill="#635bdb" opacity="0.3" className="animate-ping" />
              <circle cx="170" cy="135" r="7" fill="#2fbf71" stroke="#ffffff" strokeWidth="2.5" />
              <text x="170" y="118" fill="#86efac" fontSize="9" fontWeight="bold" textAnchor="middle">You are here</text>

              <circle cx="220" cy="120" r="7" fill="#f5a524" stroke="#ffffff" strokeWidth="2" />
              <text x="220" y="142" fill="#fde68a" fontSize="9" textAnchor="middle">Lalghati (Transfer)</text>

              <circle cx="320" cy="80" r="7" fill="#2fbf71" stroke="#ffffff" strokeWidth="2" />
              <text x="320" y="65" fill="#86efac" fontSize="9" fontWeight="bold" textAnchor="middle">Lake View</text>
            </svg>

            <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#1b1e34]/90 backdrop-blur-md border border-[#30334a] text-[11px] font-bold text-white flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#2fbf71] animate-pulse" />
              <span>Simulated Speed: 28 km/h</span>
            </div>

            <div className="absolute bottom-3 right-3">
              <button
                onClick={() => setShowChangePlanModal(true)}
                className="px-3.5 py-1.5 rounded-full bg-[#1b1e34]/90 text-white border border-[#30334a] text-xs font-semibold hover:bg-[#635bdb] transition-colors"
              >
                Change Plan / Missed Stop
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Step-by-Step Guidance List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#161a33] dark:text-[#dfe0fe]">
              Journey Progress Checklist
            </h3>
            <span className="text-xs text-[#777585] dark:text-[#918f9f]">
              Tap any step to mark complete
            </span>
          </div>

          <div className="space-y-3">
            {steps.map((leg, index) => {
              const isDone = completedSteps.includes(index);
              const isCurrent = currentStepIndex === index;

              return (
                <div
                  key={leg.id || index}
                  onClick={() => handleStepComplete(index)}
                  className={`p-4 sm:p-5 rounded-[24px] border cursor-pointer transition-all shadow-sm ${
                    isCurrent
                      ? 'bg-white dark:bg-[#1b1e34] border-[#635bdb] ring-2 ring-[#635bdb]/20'
                      : isDone
                      ? 'bg-[#f1effc]/50 dark:bg-[#171a2f]/50 border-[#e2e0ed] dark:border-[#26283f] opacity-80'
                      : 'bg-white dark:bg-[#1b1e34] border-[#e2e0ed] dark:border-[#30334a]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        isDone
                          ? 'bg-[#2fbf71] text-white'
                          : isCurrent
                          ? 'bg-[#635bdb] text-white animate-pulse'
                          : 'bg-[#e2e0ed] dark:bg-[#26283f] text-[#777585]'
                      }`}>
                        {isDone ? <Check className="w-4 h-4" /> : index + 1}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#777585] dark:text-[#918f9f]">
                            {leg.mode}
                          </span>
                          {leg.routeName && (
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0ff]">
                              {leg.routeName}
                            </span>
                          )}
                          {isCurrent && (
                            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#2fbf71]/15 text-[#1e824c] dark:text-[#2fbf71]">
                              Active Now
                            </span>
                          )}
                        </div>

                        <h4 className={`text-sm font-bold mt-1 ${isDone ? 'line-through text-[#777585]' : 'text-[#161a33] dark:text-[#dfe0fe]'}`}>
                          {leg.instructions || `${leg.from} to ${leg.to}`}
                        </h4>

                        <p className="text-xs text-[#777585] dark:text-[#918f9f] mt-1">
                          From: {leg.from} • To: {leg.to}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold text-[#4a40c1] dark:text-[#c4c0ff]">
                        {leg.durationMinutes} min
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* SOS Emergency Modal */}
      {showSOSModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white dark:bg-[#1b1e34] rounded-[28px] p-6 shadow-2xl border border-[#ba1a1a]/40 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#ffdad6] text-[#ba1a1a] flex items-center justify-center mx-auto">
              <ShieldAlert className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-lg text-[#ba1a1a]">Emergency Transit Helpline</h3>
              <p className="text-xs text-[#777585] dark:text-[#918f9f]">
                Official Bhopal Transit & Safety Control numbers
              </p>
            </div>

            <div className="space-y-2 text-left">
              <div className="p-3 rounded-xl bg-[#fbf8ff] dark:bg-[#121630] border border-[#e2e0ed] dark:border-[#30334a] flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-[#161a33] dark:text-[#dfe0fe]">Bhopal Smart City Control</p>
                  <p className="text-[11px] text-[#777585]">1800-233-0014 (Toll Free)</p>
                </div>
                <a href="tel:18002330014" className="p-2 rounded-full bg-[#2fbf71] text-white">
                  <Phone className="w-4 h-4" />
                </a>
              </div>

              <div className="p-3 rounded-xl bg-[#fbf8ff] dark:bg-[#121630] border border-[#e2e0ed] dark:border-[#30334a] flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-[#161a33] dark:text-[#dfe0fe]">Women Safety Helpline</p>
                  <p className="text-[11px] text-[#777585]">1090 (24x7 Helpline)</p>
                </div>
                <a href="tel:1090" className="p-2 rounded-full bg-[#ba1a1a] text-white">
                  <Phone className="w-4 h-4" />
                </a>
              </div>
            </div>

            <button
              onClick={() => setShowSOSModal(false)}
              className="w-full py-2.5 rounded-full bg-[#f1effc] dark:bg-[#26283f] text-xs font-bold text-[#161a33] dark:text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Change Plan / Missed Stop Modal */}
      {showChangePlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white dark:bg-[#1b1e34] rounded-[28px] p-6 shadow-2xl border border-[#e2e0ed] dark:border-[#30334a] space-y-4">
            <h3 className="font-extrabold text-base text-[#161a33] dark:text-[#dfe0fe]">
              Need to Change Route?
            </h3>
            <p className="text-xs text-[#777585] dark:text-[#918f9f]">
              If you missed your stop at Lalghati or decided to take an alternate auto/bus, we can re-plan your route from your current location.
            </p>

            <div className="space-y-2">
              <button
                onClick={() => {
                  setShowChangePlanModal(false);
                  router.push(`/plan?to=${encodeURIComponent(journey.title)}`);
                }}
                className="w-full py-2.5 rounded-full bg-[#4a40c1] text-white text-xs font-bold"
              >
                Re-calculate from Current Stop
              </button>
              <button
                onClick={() => setShowChangePlanModal(false)}
                className="w-full py-2.5 rounded-full bg-[#f1effc] dark:bg-[#26283f] text-xs font-semibold text-[#777585]"
              >
                Continue Current Plan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Trip Complete Summary Modal */}
      {showEndModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white dark:bg-[#1b1e34] rounded-[32px] p-6 text-center shadow-2xl border border-[#2fbf71]/40 space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#2fbf71]/15 text-[#1e824c] dark:text-[#2fbf71] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-xl text-[#161a33] dark:text-[#dfe0fe]">
                Journey Completed!
              </h3>
              <p className="text-xs text-[#777585] dark:text-[#918f9f]">
                You arrived at your destination safely using Bhopal public transit.
              </p>
            </div>

            {/* Impact stats */}
            <div className="p-4 rounded-2xl bg-[#fbf8ff] dark:bg-[#121630] border border-[#e2e0ed] dark:border-[#30334a] grid grid-cols-2 gap-3 text-center">
              <div>
                <span className="text-[11px] text-[#777585] block">CO₂ Saved</span>
                <span className="text-base font-extrabold text-[#2fbf71]">~1.8 kg</span>
              </div>
              <div>
                <span className="text-[11px] text-[#777585] block">Fare Spent</span>
                <span className="text-base font-extrabold text-[#4a40c1] dark:text-[#c4c0ff]">₹{journey.totalFare}</span>
              </div>
            </div>

            <button
              onClick={handleFinishTrip}
              className="w-full py-3 rounded-full bg-[#4a40c1] text-white text-xs font-bold shadow-md hover:bg-[#3b2fb3] transition-colors"
            >
              View in My Trips History
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
