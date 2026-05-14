'use client';

import { useRef, useState } from 'react';
import DrinkCard, { type DrinkCardHandle } from './DrinkCard';
import Results from './Results';
import WelcomeScreen from './WelcomeScreen';
import type { Drink } from '@/types/drink';
import type { WelcomeData } from '@/types/welcome';

interface CardStackProps {
  drinks: Drink[];
}

const serif = "'Cormorant Garamond', Georgia, 'Times New Roman', serif";

export default function CardStack({ drinks }: CardStackProps) {
  const [welcomeData, setWelcomeData] = useState<WelcomeData | null>(null);
  const [remaining, setRemaining] = useState(drinks);
  const [accepted, setAccepted] = useState<Drink[]>([]);
  const [isSwiping, setIsSwiping] = useState(false);
  const topCardRef = useRef<DrinkCardHandle>(null);

  if (!welcomeData) {
    return <WelcomeScreen onComplete={setWelcomeData} />;
  }

  const handleSwipe = (direction: 'left' | 'right', drink: Drink) => {
    if (direction === 'right') {
      setAccepted((prev) => prev.some((d) => d.id === drink.id) ? prev : [...prev, drink]);
    }
    setTimeout(() => {
      setRemaining((prev) => prev.filter((d) => d.id !== drink.id));
    }, 80);
  };

  const triggerSwipe = async (direction: 'left' | 'right') => {
    if (isSwiping || !topCardRef.current) return;
    setIsSwiping(true);
    try {
      await topCardRef.current.swipe(direction);
      await new Promise<void>((r) => setTimeout(r, 100));
    } finally {
      setIsSwiping(false);
    }
  };

  const reset = () => {
    setRemaining(drinks);
    setAccepted([]);
    setWelcomeData(null);
  };

  const total = drinks.length;
  const reviewed = total - remaining.length;
  const visibleCards = remaining.slice(0, 3);

  if (remaining.length === 0) {
    return (
      <Results
        accepted={accepted}
        total={total}
        welcomeData={welcomeData}
        onReset={reset}
      />
    );
  }

  return (
    <div className="flex flex-col overflow-hidden" style={{ height: '100dvh', background: '#faf8f3' }}>
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-24 -right-12 w-80 h-80 rounded-full blur-[100px]" style={{ background: 'rgba(212,185,140,0.25)' }} />
        <div className="absolute top-1/3 -left-20 w-72 h-72 rounded-full blur-[90px]" style={{ background: 'rgba(195,175,150,0.20)' }} />
        <div className="absolute -bottom-10 right-1/3 w-96 h-96 rounded-full blur-[100px]" style={{ background: 'rgba(220,200,170,0.22)' }} />
      </div>

      {/* Header */}
      <header className="relative z-10 flex flex-col items-center pt-12 pb-3 px-6 shrink-0">
        <p style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.28em', textTransform: 'uppercase', color: '#c8b8a8', marginBottom: 6, fontFamily: serif }}>
          Wedding Bar
        </p>
        <h1 style={{ fontFamily: "'Great Vibes', cursive", fontSize: '2.4rem', lineHeight: 1.2, color: '#1c1917', margin: 0 }}>
          Sip &amp; Say Yes
        </h1>

        {/* Progress */}
        <div className="flex items-center gap-[3px] mt-4">
          {drinks.map((_, i) => (
            <div
              key={i}
              className="h-[3px] rounded-full transition-all duration-500"
              style={{
                width: i < reviewed ? 16 : i === reviewed ? 14 : 6,
                background: i < reviewed ? '#b5956b' : i === reviewed ? 'rgba(181,149,107,0.38)' : 'rgba(0,0,0,0.08)',
              }}
            />
          ))}
        </div>
        <p style={{ fontSize: 11, color: '#a8a29e', marginTop: 8, letterSpacing: '0.06em', fontFamily: serif }}>
          {reviewed} of {total} reviewed
        </p>
      </header>

      {/* Card stack */}
      <div className="relative flex-1 flex items-center justify-center px-8 min-h-0">
        <div
          className="relative w-full max-w-sm"
          style={{ aspectRatio: '3 / 4', overflow: 'visible' }}
        >
          {[...visibleCards].reverse().map((drink, reversedIdx) => {
            const stackIndex = visibleCards.length - 1 - reversedIdx;
            const isTop = stackIndex === 0;
            return (
              <DrinkCard
                key={drink.id}
                ref={isTop ? topCardRef : null}
                drink={drink}
                isTop={isTop}
                stackIndex={stackIndex}
                onSwipe={handleSwipe}
              />
            );
          })}
        </div>
      </div>

      <p style={{ position: 'relative', zIndex: 10, textAlign: 'center', fontSize: 11, color: 'rgba(168,162,158,0.7)', letterSpacing: '0.06em', marginBottom: -4, flexShrink: 0, fontFamily: serif, fontStyle: 'italic' }}>
        swipe or tap below
      </p>

      {/* Action buttons */}
      <div className="relative z-10 flex items-center justify-center gap-16 py-7 shrink-0">
        <button
          onClick={() => triggerSwipe('left')}
          disabled={isSwiping}
          className="w-16 h-16 rounded-full flex items-center justify-center transition-transform active:scale-90 disabled:opacity-50"
          style={{
            background: 'rgba(250,248,243,0.7)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(210,190,165,0.6)',
            boxShadow: '0 4px 20px rgba(80,60,40,0.10), inset 0 1px 0 rgba(255,255,255,0.9)',
          }}
          aria-label="Pass"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M18 6L6 18M6 6l12 12" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </button>

        <button
          onClick={() => triggerSwipe('right')}
          disabled={isSwiping}
          className="w-16 h-16 rounded-full flex items-center justify-center transition-transform active:scale-90 disabled:opacity-50"
          style={{
            background: 'rgba(250,248,243,0.7)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(210,190,165,0.6)',
            boxShadow: '0 4px 20px rgba(80,60,40,0.10), inset 0 1px 0 rgba(255,255,255,0.9)',
          }}
          aria-label="Select"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M20 6L9 17l-5-5" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
