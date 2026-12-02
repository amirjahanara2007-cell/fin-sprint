import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquareQuote, Sparkles } from 'lucide-react';
import type { PersonaProfile } from '../game/types';
import { soundEngine } from '../utils/soundEngine';

interface CaricatureStageProps {
  persona: PersonaProfile;
  similarity: number;
  isPrimaryMatch: boolean;
}

export function CaricatureStage({ persona, similarity, isPrimaryMatch }: CaricatureStageProps) {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [bounceKey, setBounceKey] = useState(0);

  const activeQuote = persona.quotes[quoteIdx % persona.quotes.length];

  const handleCycleQuote = () => {
    soundEngine.playCaricatureCue();
    setQuoteIdx((prev) => (prev + 1) % persona.quotes.length);
    setBounceKey((k) => k + 1);
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Main animated caricature stage framed in sovereign emerald & platinum */}
      <motion.div
        key={`${persona.id}-${bounceKey}`}
        initial={{ opacity: 0, scale: 0.88, y: 18, rotate: -1.5 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 250, damping: 19 }}
        className="relative w-full max-w-[340px] aspect-square rounded-2xl overflow-hidden bg-[#050E0A] border-2 shadow-2xl"
        style={{
          borderColor: `${persona.accentHex}88`,
          boxShadow: `0 24px 64px -16px ${persona.accentHex}44`,
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 50% 35%, ${persona.accentHex}2C 0%, transparent 70%)`,
          }}
        />

        <div className="w-full h-full animate-caricature-swagger will-change-transform">
          {!imgError ? (
            <img
              src={persona.imagePath}
              alt={`کاریکاتور ${persona.nameFa} (${persona.nameEn})`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`w-full h-full object-cover object-top select-none ${persona.imageScaleClass}`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-[#0E241A] to-[#050E0A]">
              <Sparkles className="w-12 h-12 mb-3" style={{ color: persona.accentHex }} />
              <div className="text-xl font-black text-white">{persona.nameFa}</div>
              <div className="text-xs font-mono-num text-slate-400 mt-1">{persona.nameEn}</div>
            </div>
          )}
        </div>

        {/* Sweeping emerald-platinum editorial spotlight shimmer */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div
            className="w-1/3 h-full animate-spotlight opacity-22"
            style={{
              background: `linear-gradient(90deg, transparent, ${persona.accentHex}, transparent)`,
            }}
          />
        </div>

        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#040B08] via-[#040B08]/82 to-transparent pointer-events-none" />

        {/* Animated Signature Prop Orb */}
        <div
          className="absolute top-3 left-3 w-12 h-12 rounded-xl bg-[#050E0A]/90 border flex items-center justify-center animate-orbit-float shadow-lg"
          style={{ borderColor: `${persona.accentHex}77` }}
          aria-hidden="true"
        >
          {renderSignaturePropIcon(persona.signatureProp, persona.accentHex)}
        </div>

        {/* Similarity indicator */}
        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[#040B08]/90 border border-emerald-400/25 text-xs font-bold text-emerald-200 font-mono-num">
          {isPrimaryMatch ? `تطابق ${similarity}%` : `شباهت ${similarity}%`}
        </div>

        <div className="absolute inset-x-0 bottom-0 p-4 text-right">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {persona.nameFa}
            </h3>
            <span className="text-[11px] font-mono-num text-slate-300/90" dir="ltr">
              {persona.nameEn}
            </span>
          </div>
          <p className="text-xs font-semibold mt-0.5" style={{ color: persona.accentHex }}>
            {persona.epithet}
          </p>
        </div>
      </motion.div>

      {/* Interactive animated caricature speech callout */}
      <div className="w-full max-w-[340px] mt-3.5">
        <div
          className="bg-[#08150F] border rounded-xl p-3.5 text-right transition-colors"
          style={{ borderColor: `${persona.accentHex}3C` }}
        >
          <div className="flex items-start gap-2.5">
            <MessageSquareQuote
              className="w-4 h-4 shrink-0 mt-1"
              style={{ color: persona.accentHex }}
              aria-hidden="true"
            />
            <AnimatePresence mode="wait">
              <motion.p
                key={`${persona.id}-q-${quoteIdx}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="text-xs sm:text-[13px] leading-6 text-slate-200 font-medium flex-1"
              >
                «{activeQuote}»
              </motion.p>
            </AnimatePresence>
          </div>
          <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-emerald-500/10">
            <span className="text-[11px] text-slate-400">
              جمله‌ی {quoteIdx + 1} از {persona.quotes.length}
            </span>
            <button
              type="button"
              onClick={handleCycleQuote}
              className="text-xs font-bold transition-colors hover:text-white cursor-pointer whitespace-nowrap"
              style={{ color: persona.accentHex }}
            >
              نقل‌قول بعدی از {persona.nameFa} ←
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function renderSignaturePropIcon(prop: PersonaProfile['signatureProp'], color: string) {
  switch (prop) {
    case 'compound_chart':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <polyline points="4,24 12,18 18,21 28,7" fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="28,7 21,8 26,14" fill={color} />
        </svg>
      );
    case 'mars_rocket':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <path d="M16 4 C21 10 22 18 20 24 H12 C10 18 11 10 16 4 Z" fill="none" stroke={color} strokeWidth="2.4" />
          <circle cx="16" cy="14" r="2.5" fill={color} />
          <path d="M13 26 Q16 30 19 26" stroke="#A7F3D0" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'ai_wafer':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <rect x="8" y="8" width="16" height="16" rx="3" fill="none" stroke={color} strokeWidth="2.4" />
          <rect x="13" y="13" width="6" height="6" fill={color} />
          <path d="M12 4 V8 M20 4 V8 M12 24 V28 M20 24 V28 M4 12 H8 M4 20 H8 M24 12 H28 M24 20 H28" stroke={color} strokeWidth="2" />
        </svg>
      );
    case 'black_swan':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <path d="M6 22 Q14 26 24 20 Q20 15 16 16 Q16 9 22 7 Q18 5 14 9 Q12 13 11 17 Z" fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case 'macro_scales':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <line x1="16" y1="5" x2="16" y2="26" stroke={color} strokeWidth="2.4" />
          <line x1="6" y1="10" x2="26" y2="10" stroke={color} strokeWidth="2.4" />
          <path d="M6 10 L3 18 H9 Z M26 10 L23 18 H29 Z" fill="none" stroke={color} strokeWidth="1.8" />
          <line x1="10" y1="26" x2="22" y2="26" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'chess_knight':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <path d="M10 26 H22 V23 H20 L19 15 C22 13 22 8 17 6 L15 4 L13 7 C10 9 9 13 12 16 L10 23 H8 V26 Z" fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
  }
}
