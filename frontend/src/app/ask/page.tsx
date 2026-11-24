'use client';

import React, { useState, useRef, useEffect, Suspense, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { 
  Mic, 
  Send, 
  Sparkles, 
  Trash2, 
  ArrowRight
} from 'lucide-react';
import { BHOPAL_PLACES, SAMPLE_JOURNEYS } from '../../data/mockData';
import { AssistantMessage, Place, JourneyResult } from '../../types';

function AskRaastaContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const initialWelcome: AssistantMessage = {
    id: 'welcome-1',
    sender: 'assistant',
    text: 'Namaste! I am your Raasta Bhopal transit and local travel guide. Ask me anything about Bhopal city buses (311, 116), the Metro Orange Line, or top places like Upper Lake and Van Vihar.',
    timestamp: 'Just now',
    quickActions: [
      { label: 'Bhanpur se Lake View route?', action: 'Bhanpur se Lake View kaise jaun?' },
      { label: 'Budget spots for students under ₹50', action: 'Budget spots for students under 50' },
      { label: 'Van Vihar timings & nearest bus', action: 'Van Vihar timings and nearest bus' },
      { label: 'Metro Orange Line frequency', action: 'Tell me about Bhopal Metro frequency' },
    ],
  };

  const [messages, setMessages] = useState<AssistantMessage[]>(() => {
    if (!initialQuery) return [initialWelcome];
    return [
      initialWelcome,
      {
        id: 'initial-user',
        sender: 'user',
        text: initialQuery,
        timestamp: 'Just now',
      },
      {
        id: 'initial-reply',
        sender: 'assistant',
        text: `Here is the verified transit route for "${initialQuery}". You can take Bus 311 connecting via Lalghati Junction to reach your destination.`,
        timestamp: 'Just now',
        suggestedRoutes: [SAMPLE_JOURNEYS[0]],
      },
    ];
  });

  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleSendMessage = useCallback((textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text) return;

    const userMsg: AssistantMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    // Simulate intelligent response grounded in Bhopal dataset
    setTimeout(() => {
      const lower = text.toLowerCase();
      let replyText = '';
      let suggestedRoutes: JourneyResult[] | undefined = undefined;
      let suggestedPlaces: Place[] | undefined = undefined;

      if (lower.includes('bhanpur') || lower.includes('lake') || lower.includes('lakeview') || lower.includes('route')) {
        replyText = 'Here is the most popular multimodal route from Bhanpur to Upper Lake / Lake View. Take Bus 311 to Lalghati Junction, then connect to Bus 116 along VIP Road. Estimated fare is ₹25 (saving you ~₹145 compared to a direct cab).';
        suggestedRoutes = [SAMPLE_JOURNEYS[0], SAMPLE_JOURNEYS[1]];
      } else if (lower.includes('van vihar') || lower.includes('safari') || lower.includes('nature') || lower.includes('national park')) {
        replyText = 'Van Vihar National Park is open from 6:30 AM to 6:00 PM (closed Fridays). Entry is just ₹20 for pedestrians and ₹50 for bicycles. You can take Bus 116 to Polytechnic Square, then hop on a ₹10 shared e-rickshaw straight to Gate 1.';
        suggestedPlaces = [BHOPAL_PLACES[1]];
      } else if (lower.includes('metro') || lower.includes('orange')) {
        replyText = 'The Bhopal Metro Orange Line priority corridor runs between Subhash Nagar and AIIMS Bhopal. Trains operate every 8 minutes during morning and evening rush hours with fares between ₹20 and ₹50.';
      } else if (lower.includes('budget') || lower.includes('student') || lower.includes('cheap') || lower.includes('50')) {
        replyText = 'Bhopal has fantastic student-friendly spots! Upper Lake promenade is free, MP Tribal Museum is ₹20 with breathtaking installations, and Bharat Bhavan galleries cost only ₹20.';
        suggestedPlaces = [BHOPAL_PLACES[0], BHOPAL_PLACES[3], BHOPAL_PLACES[4]];
      } else if (lower.includes('lalghati') || lower.includes('last bus') || lower.includes('timing')) {
        replyText = 'City Bus 311 operates from 6:00 AM until 10:15 PM daily. The last reliable connecting bus from Lalghati South bay towards New Market departs around 9:30 PM.';
      } else {
        replyText = `I searched Bhopal's transit database for "${text}". You can reach most major destinations like Upper Lake, MP Nagar, and Old City via Bus 311 or Bus 116 starting at just ₹10.`;
        suggestedPlaces = [BHOPAL_PLACES[0], BHOPAL_PLACES[2]];
      }

      const assistantMsg: AssistantMessage = {
        id: `asst-${Date.now()}`,
        sender: 'assistant',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedRoutes,
        suggestedPlaces,
      };

      setMessages(prev => [...prev, assistantMsg]);
      setIsTyping(false);
    }, 900);
  }, [inputText]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);


  const handleVoiceToggle = () => {
    if (!isListening) {
      setIsListening(true);
      // Mock voice input demonstration
      setTimeout(() => {
        setIsListening(false);
        setInputText('Bhanpur se Lake View sasta route');
      }, 2400);
    } else {
      setIsListening(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'assistant',
        text: 'Chat history cleared. How can I help you navigate Bhopal today?',
        timestamp: 'Just now',
      },
    ]);
  };

  return (
    <main className="min-h-screen bg-[#fbf8ff] dark:bg-[#0e1126] text-[#161a33] dark:text-[#dfe0fe] transition-colors flex flex-col">
      {/* Top Header */}
      <div className="sticky top-0 z-40 backdrop-blur-xl bg-[#fbf8ff]/85 dark:bg-[#0e1126]/85 border-b border-[#e2e0ed] dark:border-[#26283f]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#4a40c1] via-[#635bdb] to-[#8a63f0] flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold leading-tight">Ask Raasta</h1>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#2fbf71]/15 text-[#1e824c] dark:text-[#2fbf71]">
                  AI Transit Guide
                </span>
              </div>
              <p className="text-xs text-[#777585] dark:text-[#918f9f]">
                Bhopal Local Public Transport & Landmark Assistant
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={clearChat}
              className="p-2 rounded-full hover:bg-[#e6e6ff] dark:hover:bg-[#1f2447] text-[#777585] dark:text-[#918f9f] transition-colors"
              title="Clear Conversation"
              aria-label="Clear Chat"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Conversation Stream */}
      <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 overflow-y-auto space-y-6">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-2`}
            >
              {/* Message Bubble */}
              <div className="flex items-start gap-2.5 max-w-[88%] sm:max-w-[78%]">
                {!isUser && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#4a40c1] to-[#8a63f0] flex items-center justify-center text-white shrink-0 mt-0.5 shadow-sm text-xs font-bold">
                    R
                  </div>
                )}

                <div
                  className={`p-4 rounded-[24px] text-sm leading-relaxed shadow-sm ${
                    isUser
                      ? 'bg-gradient-to-r from-[#4a40c1] to-[#635bdb] text-white rounded-tr-none'
                      : 'bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] text-[#161a33] dark:text-[#dfe0fe] rounded-tl-none'
                  }`}
                >
                  <p>{msg.text}</p>
                  <span
                    className={`block text-[10px] mt-1.5 ${
                      isUser ? 'text-white/75 text-right' : 'text-[#777585] dark:text-[#918f9f]'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>
              </div>

              {/* Quick Prompt Action Chips */}
              {msg.quickActions && (
                <div className="flex flex-wrap gap-2 pt-1 pl-10 max-w-full">
                  {msg.quickActions.map((qa, i) => (
                    <button
                      key={i}
                      onClick={() => handleSendMessage(qa.action)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] text-[#4a40c1] dark:text-[#c4c0ff] hover:bg-[#e6e6ff] dark:hover:bg-[#26283f] transition-all shadow-2xs hover:scale-[1.02]"
                    >
                      💡 {qa.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Suggested Route Cards if any */}
              {msg.suggestedRoutes && msg.suggestedRoutes.length > 0 && (
                <div className="w-full pl-10 space-y-3 pt-1">
                  <span className="text-xs font-bold text-[#777585] dark:text-[#918f9f]">
                    Recommended Transit Route:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {msg.suggestedRoutes.map((rt) => (
                      <div
                        key={rt.id}
                        className="p-4 rounded-[22px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-bold text-[#2fbf71] bg-[#2fbf71]/15 px-2.5 py-0.5 rounded-full">
                              {rt.label}
                            </span>
                            <span className="text-sm font-extrabold text-[#4a40c1] dark:text-[#c4c0ff]">
                              ₹{rt.totalFare}
                            </span>
                          </div>
                          <h4 className="font-bold text-sm text-[#161a33] dark:text-[#dfe0fe] leading-snug">
                            {rt.title}
                          </h4>
                          <p className="text-xs text-[#777585] dark:text-[#918f9f] mt-1">
                            {rt.totalDurationMinutes} min • {rt.transferCount} transfer • {rt.walkingDistanceMeters}m walk
                          </p>
                        </div>

                        <Link
                          href={`/route/${rt.id}`}
                          className="mt-3 py-2 px-3 rounded-full bg-[#f1effc] dark:bg-[#26283f] hover:bg-[#e6e6ff] text-[#4a40c1] dark:text-[#c4c0ff] text-xs font-bold text-center transition-colors flex items-center justify-center gap-1.5"
                        >
                          <span>View Route Steps</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggested Places if any */}
              {msg.suggestedPlaces && msg.suggestedPlaces.length > 0 && (
                <div className="w-full pl-10 space-y-3 pt-1">
                  <span className="text-xs font-bold text-[#777585] dark:text-[#918f9f]">
                    Nearby Bhopal Destinations:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {msg.suggestedPlaces.map((pl) => (
                      <div
                        key={pl.id}
                        className="p-3.5 rounded-[22px] bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] shadow-sm flex items-center gap-3"
                      >
                        <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 relative">
                          <Image
                            src={pl.imageUrl}
                            alt={pl.name}
                            fill
                            sizes="64px"
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-sm text-[#161a33] dark:text-[#dfe0fe] truncate">
                            {pl.name}
                          </h4>
                          <p className="text-xs text-[#777585] dark:text-[#918f9f] truncate">
                            {pl.area} • {pl.entryFee}
                          </p>
                          <Link
                            href={`/place/${pl.id}`}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4a40c1] dark:text-[#c4c0ff] hover:underline mt-1"
                          >
                            <span>Explore Details</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-[#777585] dark:text-[#918f9f] pl-10">
            <span className="w-2 h-2 rounded-full bg-[#4a40c1] animate-bounce" />
            <span className="w-2 h-2 rounded-full bg-[#635bdb] animate-bounce [animation-delay:0.2s]" />
            <span className="w-2 h-2 rounded-full bg-[#8a63f0] animate-bounce [animation-delay:0.4s]" />
            <span>Raasta Assistant is checking Bhopal routes...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Voice Listening Waveform Modal Demo */}
      {isListening && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white dark:bg-[#1b1e34] rounded-[32px] p-8 text-center shadow-2xl border border-[#e2e0ed] dark:border-[#30334a] space-y-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#4a40c1] via-[#635bdb] to-[#8a63f0] text-white flex items-center justify-center mx-auto shadow-lg shadow-indigo-500/30 animate-pulse">
              <Mic className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-lg text-[#161a33] dark:text-[#dfe0fe]">
                Listening in Hindi & English...
              </h3>
              <p className="text-xs text-[#777585] dark:text-[#918f9f]">
                Say something like: &quot;Bhanpur se Lake View route&quot;
              </p>
            </div>

            {/* Audio Waveform Bars Simulation */}
            <div className="flex items-center justify-center gap-1.5 h-10 pt-2">
              <span className="w-1.5 h-6 bg-[#4a40c1] rounded-full animate-pulse" />
              <span className="w-1.5 h-10 bg-[#635bdb] rounded-full animate-pulse [animation-delay:0.1s]" />
              <span className="w-1.5 h-4 bg-[#8a63f0] rounded-full animate-pulse [animation-delay:0.2s]" />
              <span className="w-1.5 h-8 bg-[#2fbf71] rounded-full animate-pulse [animation-delay:0.15s]" />
              <span className="w-1.5 h-5 bg-[#4a40c1] rounded-full animate-pulse [animation-delay:0.25s]" />
            </div>

            <button
              onClick={() => setIsListening(false)}
              className="mt-4 px-6 py-2 rounded-full bg-[#f1effc] dark:bg-[#26283f] text-xs font-bold text-[#161a33] dark:text-white hover:bg-[#e6e6ff] transition-colors"
            >
              Cancel Listening
            </button>
          </div>
        </div>
      )}

      {/* Sticky Bottom Input Bar */}
      <div className="sticky bottom-0 z-30 p-4 bg-[#fbf8ff]/95 dark:bg-[#0e1126]/95 backdrop-blur-xl border-t border-[#e2e0ed] dark:border-[#26283f]">
        <div className="max-w-4xl mx-auto flex items-center gap-2">
          {/* Voice Input Button */}
          <button
            onClick={handleVoiceToggle}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shrink-0 shadow-sm ${
              isListening
                ? 'bg-[#ba1a1a] text-white animate-pulse'
                : 'bg-[#e6e6ff] text-[#4a40c1] dark:bg-[#26283f] dark:text-[#c4c0ff] hover:bg-[#dcdcfa]'
            }`}
            title="Speak Question"
            aria-label="Voice Input"
          >
            <Mic className="w-5 h-5" />
          </button>

          {/* Text Input */}
          <div className="flex-1 relative">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Ask: 'Van Vihar kaise jaun?' or 'Bus 311 stops'..."
              className="w-full py-3.5 pl-4 pr-12 rounded-full bg-white dark:bg-[#1b1e34] border border-[#e2e0ed] dark:border-[#30334a] text-sm text-[#161a33] dark:text-white placeholder-[#777585] focus:outline-none focus:border-[#635bdb] shadow-xs"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!inputText.trim()}
              className="absolute right-2 top-2 w-9 h-9 rounded-full bg-gradient-to-r from-[#4a40c1] to-[#635bdb] text-white flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 transition-all shadow-xs"
              title="Send Message"
              aria-label="Send"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function AskRaastaPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#fbf8ff] dark:bg-[#0e1126] text-[#777585]">
        Loading Ask Raasta...
      </div>
    }>
      <AskRaastaContent />
    </Suspense>
  );
}
