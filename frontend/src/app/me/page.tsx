'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  User, 
  QrCode, 
  CreditCard, 
  Globe, 
  Moon, 
  Sun, 
  Wifi, 
  LogOut, 
  Leaf, 
  CheckCircle2, 
  RefreshCw, 
  X,
  Bell
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SAMPLE_PROFILE } from '../../data/mockData';

export default function ProfilePage() {
  const router = useRouter();
  const { theme, toggleTheme, language, setLanguage } = useApp();

  const [balance, setBalance] = useState(SAMPLE_PROFILE.balanceINR);
  const [showRechargeModal, setShowRechargeModal] = useState(false);
  const [rechargeSuccess, setRechargeSuccess] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState(200);
  const [offlineSyncing, setOfflineSyncing] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const handleRecharge = () => {
    setBalance(prev => prev + selectedAmount);
    setRechargeSuccess(true);
    setTimeout(() => {
      setRechargeSuccess(false);
      setShowRechargeModal(false);
    }, 1800);
  };

  const handleSyncData = () => {
    setOfflineSyncing(true);
    setTimeout(() => {
      setOfflineSyncing(false);
    }, 1200);
  };

  const handleResetSession = () => {
    if (confirm('Reset your demo session and return to guest mode?')) {
      router.push('/login');
    }
  };

  return (
    <main className="min-h-screen bg-[#fbf8ff] dark:bg-[#0e1126] text-[#161a33] dark:text-[#dfe0fe] transition-colors pb-24 md:pb-12">
      {/* Top Header */}
      <div className="backdrop-blur-xl bg-[#fbf8ff]/85 dark:bg-[#0e1126]/85 border-b border-[#e2e0ed] dark:border-[#26283f]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0ff] flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">My Profile & Settings</h1>
              <p className="text-xs text-[#777585] dark:text-[#918f9f]">
                Transit pass, language, theme & offline preferences
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Profile & Digital Transit Pass */}
        <div className="lg:col-span-5 space-y-5">
          {/* Commuter ID Card */}
          <div className="p-6 rounded-[28px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#4a40c1] via-[#635bdb] to-[#8a63f0] text-white flex items-center justify-center font-extrabold text-2xl shadow-md">
              {SAMPLE_PROFILE.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold text-[#161a33] dark:text-[#dfe0fe] truncate">
                  {SAMPLE_PROFILE.name}
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#2fbf71]/15 text-[#1e824c] dark:text-[#2fbf71]">
                  Verified
                </span>
              </div>
              <p className="text-xs text-[#777585] dark:text-[#918f9f] truncate">{SAMPLE_PROFILE.email}</p>
              <p className="text-xs text-[#777585] dark:text-[#918f9f]">{SAMPLE_PROFILE.phone}</p>
            </div>
          </div>

          {/* Digital Bhopal Smart Transit QR Pass */}
          <div className="p-6 rounded-[28px] bg-gradient-to-br from-[#1b1e34] via-[#26283f] to-[#121630] text-white shadow-xl relative overflow-hidden border border-[#30334a]">
            {/* Card Background Pattern */}
            <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-40 h-40 rounded-full bg-[#635bdb]/20 blur-xl pointer-events-none" />

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#4a40c1] to-[#8a63f0] flex items-center justify-center text-white font-extrabold text-xs">
                  R
                </div>
                <div>
                  <span className="text-xs font-extrabold tracking-wider uppercase block">Raasta Smart Pass</span>
                  <span className="text-[10px] text-white/70">Bhopal City Transit Card</span>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#2fbf71] text-black">
                Active
              </span>
            </div>

            {/* Stylized QR Code Visual */}
            <div className="my-4 flex items-center justify-between bg-black/30 p-3.5 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white rounded-xl p-1 shrink-0 flex items-center justify-center">
                  <QrCode className="w-10 h-10 text-black" />
                </div>
                <div>
                  <span className="text-[11px] text-white/70 block">SCAN ON BOARDING BUS/METRO</span>
                  <span className="text-xs font-mono font-bold tracking-wider">RAASTA-BPL-88219</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs border-t border-white/10">
              <div>
                <span className="text-white/60 block text-[10px]">CURRENT BALANCE</span>
                <span className="text-xl font-extrabold text-[#c4c0ff]">₹{balance}</span>
              </div>
              <div className="text-right">
                <span className="text-white/60 block text-[10px]">PASS EXPIRY</span>
                <span className="font-semibold text-white/90">{SAMPLE_PROFILE.passExpiry}</span>
              </div>
            </div>

            <button
              onClick={() => setShowRechargeModal(true)}
              className="w-full mt-4 py-2.5 rounded-full bg-gradient-to-r from-[#4a40c1] to-[#635bdb] text-white text-xs font-bold shadow hover:scale-[1.01] transition-all flex items-center justify-center gap-1.5"
            >
              <CreditCard className="w-3.5 h-3.5" />
              Recharge Smart Transit Pass
            </button>
          </div>

          {/* Eco-Savings Impact Bento */}
          <div className="p-5 rounded-[26px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#2fbf71]">
              <Leaf className="w-4 h-4" />
              <span>Monthly Green Mobility Impact</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center pt-1">
              <div className="p-2.5 rounded-xl bg-[#fbf8ff] dark:bg-[#171a2f]">
                <span className="text-[10px] text-[#777585] block">CO₂ Saved</span>
                <span className="text-sm font-extrabold text-[#2fbf71]">18.4 kg</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#fbf8ff] dark:bg-[#171a2f]">
                <span className="text-[10px] text-[#777585] block">Fuel Saved</span>
                <span className="text-sm font-extrabold text-[#4a40c1] dark:text-[#c4c0ff]">7.2 L</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#fbf8ff] dark:bg-[#171a2f]">
                <span className="text-[10px] text-[#777585] block">₹ Saved</span>
                <span className="text-sm font-extrabold text-[#161a33] dark:text-[#dfe0fe]">₹540</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Preferences & Controls */}
        <div className="lg:col-span-7 space-y-5">
          {/* Preferences Section */}
          <div className="p-6 rounded-[28px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm space-y-4">
            <h3 className="text-base font-bold text-[#161a33] dark:text-[#dfe0fe]">
              App Preferences & Display
            </h3>

            {/* Language Selector */}
            <div className="p-3.5 rounded-2xl bg-[#fbf8ff] dark:bg-[#171a2f] border border-[#e2e0ed] dark:border-[#26283f] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-[#4a40c1] dark:text-[#c4c0ff]" />
                <div>
                  <p className="text-sm font-bold text-[#161a33] dark:text-[#dfe0fe]">Language / भाषा</p>
                  <p className="text-xs text-[#777585] dark:text-[#918f9f]">
                    {language === 'en' ? 'English (Current)' : 'हिंदी (वर्तमान)'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 bg-white dark:bg-[#26283f] p-1 rounded-full border border-[#e2e0ed] dark:border-[#30334a]">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                    language === 'en' ? 'bg-[#4a40c1] text-white' : 'text-[#777585]'
                  }`}
                >
                  English
                </button>
                <button
                  onClick={() => setLanguage('hi')}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                    language === 'hi' ? 'bg-[#4a40c1] text-white' : 'text-[#777585]'
                  }`}
                >
                  हिंदी
                </button>
              </div>
            </div>

            {/* Theme Toggle */}
            <div className="p-3.5 rounded-2xl bg-[#fbf8ff] dark:bg-[#171a2f] border border-[#e2e0ed] dark:border-[#26283f] flex items-center justify-between">
              <div className="flex items-center gap-3">
                {theme === 'dark' ? (
                  <Moon className="w-5 h-5 text-[#c4c0ff]" />
                ) : (
                  <Sun className="w-5 h-5 text-[#f5a524]" />
                )}
                <div>
                  <p className="text-sm font-bold text-[#161a33] dark:text-[#dfe0fe]">Appearance Theme</p>
                  <p className="text-xs text-[#777585] dark:text-[#918f9f]">
                    {theme === 'dark' ? 'Dark Mode (Stitch Desktop Palette)' : 'Light Mode (Stitch Mobile Palette)'}
                  </p>
                </div>
              </div>
              <button
                onClick={toggleTheme}
                className="px-4 py-1.5 rounded-full bg-white dark:bg-[#26283f] border border-[#e2e0ed] dark:border-[#30334a] text-xs font-bold hover:scale-105 transition-all text-[#161a33] dark:text-white"
              >
                Switch to {theme === 'dark' ? 'Light' : 'Dark'}
              </button>
            </div>

            {/* Offline Bhopal Transit Data */}
            <div className="p-3.5 rounded-2xl bg-[#fbf8ff] dark:bg-[#171a2f] border border-[#e2e0ed] dark:border-[#26283f] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Wifi className="w-5 h-5 text-[#2fbf71]" />
                <div>
                  <p className="text-sm font-bold text-[#161a33] dark:text-[#dfe0fe]">Offline Bhopal Transit Data</p>
                  <p className="text-xs text-[#777585] dark:text-[#918f9f]">
                    42 routes & 280 stops cached for offline planning
                  </p>
                </div>
              </div>
              <button
                onClick={handleSyncData}
                disabled={offlineSyncing}
                className="px-3.5 py-1.5 rounded-full bg-white dark:bg-[#26283f] border border-[#e2e0ed] dark:border-[#30334a] text-xs font-bold flex items-center gap-1.5 hover:bg-[#e6e6ff] transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${offlineSyncing ? 'animate-spin text-[#4a40c1]' : ''}`} />
                <span>{offlineSyncing ? 'Syncing...' : 'Update'}</span>
              </button>
            </div>

            {/* Notifications Toggle */}
            <div className="p-3.5 rounded-2xl bg-[#fbf8ff] dark:bg-[#171a2f] border border-[#e2e0ed] dark:border-[#26283f] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-[#4a40c1] dark:text-[#c4c0ff]" />
                <div>
                  <p className="text-sm font-bold text-[#161a33] dark:text-[#dfe0fe]">Travel Advisories & Alerts</p>
                  <p className="text-xs text-[#777585] dark:text-[#918f9f]">
                    Receive instant notices for VIP road diversions & metro timing changes
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={() => setNotificationsEnabled(!notificationsEnabled)}
                className="w-5 h-5 accent-[#4a40c1] cursor-pointer"
              />
            </div>
          </div>

          {/* Support & About Raasta */}
          <div className="p-6 rounded-[28px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm space-y-4">
            <h3 className="text-base font-bold text-[#161a33] dark:text-[#dfe0fe]">
              Support & College Project Info
            </h3>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-[#fbf8ff] dark:bg-[#171a2f] flex items-center justify-between">
                <span className="font-semibold text-[#161a33] dark:text-[#dfe0fe]">Product Version</span>
                <span className="text-[#777585]">Raasta v1.0.0 (Bhopal Prototype)</span>
              </div>
              <div className="p-3 rounded-xl bg-[#fbf8ff] dark:bg-[#171a2f] flex items-center justify-between">
                <span className="font-semibold text-[#161a33] dark:text-[#dfe0fe]">Scope</span>
                <span className="text-[#777585]">Public User Frontend (No Backend API)</span>
              </div>
              <div className="p-3 rounded-xl bg-[#fbf8ff] dark:bg-[#171a2f] flex items-center justify-between">
                <span className="font-semibold text-[#161a33] dark:text-[#dfe0fe]">Data Grounding</span>
                <span className="text-[#2fbf71] font-bold">Verified Bhopal Transit Benchmark</span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <button
                onClick={handleResetSession}
                className="px-4 py-2 rounded-full border border-[#ba1a1a]/30 text-[#ba1a1a] text-xs font-bold hover:bg-[#ffdad6]/20 transition-colors flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Reset Demo Session</span>
              </button>

              <Link
                href="/login"
                className="text-xs font-bold text-[#4a40c1] dark:text-[#c4c0ff] hover:underline"
              >
                Switch Account / Sign In →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recharge Smart Pass Modal */}
      {showRechargeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white dark:bg-[#1b1e34] rounded-[28px] p-6 shadow-2xl border border-[#e2e0ed] dark:border-[#30334a] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#e2e0ed] dark:border-[#30334a]">
              <h3 className="font-bold text-base text-[#161a33] dark:text-[#dfe0fe]">Recharge Smart Pass</h3>
              <button 
                onClick={() => setShowRechargeModal(false)}
                className="p-1 rounded-full hover:bg-[#f1effc] dark:hover:bg-[#26283f] text-[#777585]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {rechargeSuccess ? (
              <div className="py-6 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-[#2fbf71] mx-auto animate-bounce" />
                <h4 className="font-bold text-base text-[#161a33] dark:text-[#dfe0fe]">₹{selectedAmount} Added!</h4>
                <p className="text-xs text-[#777585] dark:text-[#918f9f]">
                  New Balance: ₹{balance}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-[#777585] dark:text-[#918f9f]">
                  Select simulated recharge amount for instant bus & metro boarding:
                </p>

                <div className="grid grid-cols-3 gap-2">
                  {[100, 200, 500].map((amt) => (
                    <button
                      key={amt}
                      onClick={() => setSelectedAmount(amt)}
                      className={`py-3 rounded-2xl text-sm font-extrabold border transition-all ${
                        selectedAmount === amt
                          ? 'bg-[#4a40c1] text-white border-[#4a40c1]'
                          : 'bg-[#fbf8ff] dark:bg-[#171a2f] border-[#e2e0ed] dark:border-[#30334a] text-[#161a33] dark:text-white'
                      }`}
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleRecharge}
                  className="w-full py-3 rounded-full bg-gradient-to-r from-[#4a40c1] to-[#635bdb] text-white text-xs font-bold shadow hover:scale-[1.01] transition-all"
                >
                  Pay ₹{selectedAmount} (Demo Recharge)
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
