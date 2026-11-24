'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Sparkles, 
  ArrowLeft, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  MapPin 
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();

  const [authMode, setAuthMode] = useState<'phone' | 'email'>('phone');
  const [isSignUp, setIsSignUp] = useState(false);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpSent) {
      if (phone.length < 10) return;
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        setOtpSent(true);
      }, 700);
    } else {
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        setSuccessMsg('Signed in successfully with Bhopal Smart Pass!');
        setTimeout(() => router.push('/me'), 1000);
      }, 800);
    }
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setSuccessMsg(isSignUp ? 'Demo Account created!' : 'Signed in successfully!');
      setTimeout(() => router.push('/me'), 1000);
    }, 800);
  };

  return (
    <main className="min-h-screen bg-[#fbf8ff] dark:bg-[#0e1126] text-[#161a33] dark:text-[#dfe0fe] transition-colors flex flex-col justify-between p-4 sm:p-6 pb-20 md:pb-8">
      {/* Top Header */}
      <div className="max-w-md w-full mx-auto flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#e6e6ff] dark:hover:bg-[#1f2447] text-[#161a33] dark:text-[#dfe0fe] transition-colors"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <Link
          href="/plan"
          className="text-xs font-bold text-[#4a40c1] dark:text-[#c4c0ff] hover:underline px-3 py-1.5 rounded-full bg-[#e6e6ff] dark:bg-[#26283f]"
        >
          Continue as Guest →
        </Link>
      </div>

      {/* Main Authentication Container */}
      <div className="max-w-md w-full mx-auto my-auto py-6">
        <div className="p-6 sm:p-8 rounded-[32px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-xl space-y-6">
          {/* Brand Intro */}
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#4a40c1] via-[#635bdb] to-[#8a63f0] text-white flex items-center justify-center mx-auto shadow-md shadow-indigo-500/25">
              <Sparkles className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#161a33] dark:text-[#dfe0fe]">
              {isSignUp ? 'Create Raasta Account' : 'Welcome to Raasta'}
            </h1>
            <p className="text-xs text-[#777585] dark:text-[#918f9f]">
              Sync saved routes, track eco-savings, and recharge your Bhopal Transit Smart Pass
            </p>
          </div>

          {/* Demonstration Notice */}
          <div className="p-3 rounded-2xl bg-[#e6e6ff]/60 dark:bg-[#26283f]/60 border border-[#dcdcfa] dark:border-[#30334a] flex items-center gap-2.5 text-xs text-[#4a40c1] dark:text-[#c4c0ff]">
            <ShieldCheck className="w-4 h-4 shrink-0 text-[#2fbf71]" />
            <span>
              <strong>Demo Portal:</strong> Pure frontend evaluation mode. You can sign in with any sample number or explore as Guest.
            </span>
          </div>

          {successMsg ? (
            <div className="py-8 text-center space-y-2">
              <CheckCircle2 className="w-12 h-12 text-[#2fbf71] mx-auto animate-bounce" />
              <h3 className="font-bold text-base">{successMsg}</h3>
              <p className="text-xs text-[#777585]">Redirecting to profile...</p>
            </div>
          ) : (
            <>
              {/* Method Switcher: Phone vs Email */}
              <div className="flex p-1 rounded-full bg-[#fbf8ff] dark:bg-[#171a2f] border border-[#e2e0ed] dark:border-[#30334a]">
                <button
                  type="button"
                  onClick={() => { setAuthMode('phone'); setOtpSent(false); }}
                  className={`flex-1 py-2 rounded-full text-xs font-bold transition-all ${
                    authMode === 'phone'
                      ? 'bg-[#4a40c1] text-white shadow-xs'
                      : 'text-[#777585] hover:text-[#161a33] dark:hover:text-white'
                  }`}
                >
                  Phone OTP
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('email')}
                  className={`flex-1 py-2 rounded-full text-xs font-bold transition-all ${
                    authMode === 'email'
                      ? 'bg-[#4a40c1] text-white shadow-xs'
                      : 'text-[#777585] hover:text-[#161a33] dark:hover:text-white'
                  }`}
                >
                  Email & Password
                </button>
              </div>

              {/* Form 1: Phone OTP */}
              {authMode === 'phone' ? (
                <form onSubmit={handlePhoneSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#474554] dark:text-[#c8c4d6] mb-1">
                      Mobile Number
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3.5 text-xs font-bold text-[#777585]">
                        +91
                      </span>
                      <input
                        type="tel"
                        required
                        disabled={otpSent}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="98765 43210"
                        className="w-full py-3 pl-12 pr-4 rounded-xl bg-[#fbf8ff] dark:bg-[#171a2f] border border-[#e2e0ed] dark:border-[#30334a] text-sm text-[#161a33] dark:text-white placeholder-[#777585] focus:outline-none focus:border-[#4a40c1]"
                      />
                    </div>
                  </div>

                  {otpSent && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <label className="font-semibold text-[#474554] dark:text-[#c8c4d6]">
                          Enter 4-Digit OTP
                        </label>
                        <button
                          type="button"
                          onClick={() => setOtpSent(false)}
                          className="text-[#4a40c1] dark:text-[#c4c0ff] hover:underline"
                        >
                          Change Number
                        </button>
                      </div>
                      <input
                        type="text"
                        required
                        maxLength={4}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="Any 4 digits (e.g. 1234)"
                        className="w-full py-3 px-4 text-center tracking-widest font-mono text-lg rounded-xl bg-[#fbf8ff] dark:bg-[#171a2f] border border-[#e2e0ed] dark:border-[#30334a] text-[#161a33] dark:text-white focus:outline-none focus:border-[#4a40c1]"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#4a40c1] via-[#635bdb] to-[#8a63f0] text-white font-bold text-sm shadow-md hover:scale-[1.01] transition-all flex items-center justify-center gap-2"
                  >
                    <span>{isLoading ? 'Processing...' : otpSent ? 'Verify & Sign In' : 'Get OTP Code'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                /* Form 2: Email & Password */
                <form onSubmit={handleEmailSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#474554] dark:text-[#c8c4d6] mb-1">
                      Email Address
                    </label>
                    <div className="relative flex items-center">
                      <Mail className="absolute left-3.5 w-4 h-4 text-[#777585]" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="commuter@bhopal.in"
                        className="w-full py-3 pl-10 pr-4 rounded-xl bg-[#fbf8ff] dark:bg-[#171a2f] border border-[#e2e0ed] dark:border-[#30334a] text-sm text-[#161a33] dark:text-white placeholder-[#777585] focus:outline-none focus:border-[#4a40c1]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#474554] dark:text-[#c8c4d6] mb-1">
                      Password
                    </label>
                    <div className="relative flex items-center">
                      <Lock className="absolute left-3.5 w-4 h-4 text-[#777585]" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full py-3 pl-10 pr-10 rounded-xl bg-[#fbf8ff] dark:bg-[#171a2f] border border-[#e2e0ed] dark:border-[#30334a] text-sm text-[#161a33] dark:text-white placeholder-[#777585] focus:outline-none focus:border-[#4a40c1]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 text-[#777585] hover:text-[#161a33] dark:hover:text-white"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#4a40c1] via-[#635bdb] to-[#8a63f0] text-white font-bold text-sm shadow-md hover:scale-[1.01] transition-all flex items-center justify-center gap-2"
                  >
                    <span>{isLoading ? 'Signing in...' : isSignUp ? 'Sign Up' : 'Sign In'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={() => setIsSignUp(!isSignUp)}
                      className="text-xs font-semibold text-[#4a40c1] dark:text-[#c4c0ff] hover:underline"
                    >
                      {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
                    </button>
                  </div>
                </form>
              )}

              {/* Social or Bhopal Smart City SSO */}
              <div className="pt-2 border-t border-[#e2e0ed] dark:border-[#30334a] text-center space-y-3">
                <span className="text-[11px] text-[#777585] uppercase tracking-wider block">
                  Or Connect With
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSuccessMsg('Signed in via Bhopal Smart City SSO!');
                      setTimeout(() => router.push('/me'), 1000);
                    }}
                    className="py-2.5 px-3 rounded-xl border border-[#e2e0ed] dark:border-[#30334a] bg-[#fbf8ff] dark:bg-[#171a2f] hover:bg-[#e6e6ff] text-xs font-bold text-[#161a33] dark:text-[#dfe0fe] transition-colors flex items-center justify-center gap-1.5"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#2fbf71]" />
                    <span>Bhopal SSO</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSuccessMsg('Signed in via Google!');
                      setTimeout(() => router.push('/me'), 1000);
                    }}
                    className="py-2.5 px-3 rounded-xl border border-[#e2e0ed] dark:border-[#30334a] bg-[#fbf8ff] dark:bg-[#171a2f] hover:bg-[#e6e6ff] text-xs font-bold text-[#161a33] dark:text-[#dfe0fe] transition-colors"
                  >
                    Google
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Guest Access Pill */}
        <div className="text-center mt-5">
          <Link
            href="/plan"
            className="text-xs text-[#777585] dark:text-[#918f9f] hover:text-[#4a40c1] dark:hover:text-[#c4c0ff] transition-colors"
          >
            Planning a trip right now? <span className="font-bold underline">Search routes without logging in</span>
          </Link>
        </div>
      </div>

      <div className="text-center text-[11px] text-[#777585]">
        Raasta (रास्ता) • Bhopal Smart Transit & Travel Discovery Platform
      </div>
    </main>
  );
}
