'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import type { WelcomeData } from '@/types/welcome';

const serif = "'Cormorant Garamond', Georgia, 'Times New Roman', serif";

const inputStyle: React.CSSProperties = {
  background: 'rgba(250,248,243,0.7)',
  border: '1px solid rgba(200,185,168,0.6)',
  borderRadius: 12,
  padding: '13px 16px',
  fontSize: 16,
  width: '100%',
  outline: 'none',
  color: '#1c1917',
  boxSizing: 'border-box',
  fontFamily: serif,
};

export default function WelcomeScreen({ onComplete }: { onComplete: (data: WelcomeData) => void }) {
  const [name1, setName1] = useState('');
  const [name2, setName2] = useState('');
  const [guests, setGuests] = useState('');

  const isValid = name1.trim().length > 0 && name2.trim().length > 0 && parseInt(guests) > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onComplete({ name1: name1.trim(), name2: name2.trim(), guests: parseInt(guests) });
  };

  return (
    <div className="flex flex-col overflow-hidden" style={{ height: '100dvh', background: '#faf8f3' }}>
      {/* Subtle warm background texture */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -right-16 w-96 h-96 rounded-full blur-[100px]" style={{ background: 'rgba(212,185,140,0.25)' }} />
        <div className="absolute top-1/2 -left-24 w-80 h-80 rounded-full blur-[90px]" style={{ background: 'rgba(195,175,150,0.20)' }} />
        <div className="absolute -bottom-16 right-1/3 w-96 h-96 rounded-full blur-[100px]" style={{ background: 'rgba(220,200,170,0.22)' }} />
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          className="w-full max-w-sm"
        >
          <div
            className="rounded-[2rem] px-7 pt-10 pb-8"
            style={{
              background: 'rgba(250,248,243,0.75)',
              backdropFilter: 'blur(32px)',
              WebkitBackdropFilter: 'blur(32px)',
              border: '1px solid rgba(210,190,165,0.55)',
              boxShadow: '0 24px 64px rgba(80,60,40,0.10), inset 0 1px 0 rgba(255,255,255,0.9)',
            }}
          >
            {/* Header */}
            <div className="text-center mb-8">
              <p style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.28em', textTransform: 'uppercase', color: '#c8b8a8', marginBottom: 8, fontFamily: serif }}>
                Wedding Bar
              </p>
              <h1 style={{ fontFamily: "'Great Vibes', cursive", fontSize: '2.8rem', lineHeight: 1.15, color: '#1c1917', margin: 0 }}>
                Sip &amp; Say Yes
              </h1>
              <p style={{ fontFamily: serif, color: '#78716c', fontSize: '0.88rem', marginTop: 8, fontStyle: 'italic' }}>
                Swipe to build your drinks menu
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label style={{ display: 'block', fontSize: 10, fontWeight: 600, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#a8a29e', marginBottom: 6, fontFamily: serif }}>
                  Your Name
                </label>
                <input
                  type="text"
                  value={name1}
                  onChange={(e) => setName1(e.target.value)}
                  placeholder="Alex"
                  style={inputStyle}
                  className="placeholder-stone-300"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 10, fontWeight: 600, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#a8a29e', marginBottom: 6, fontFamily: serif }}>
                  Partner&apos;s Name
                </label>
                <input
                  type="text"
                  value={name2}
                  onChange={(e) => setName2(e.target.value)}
                  placeholder="Jordan"
                  style={inputStyle}
                  className="placeholder-stone-300"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 10, fontWeight: 600, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#a8a29e', marginBottom: 6, fontFamily: serif }}>
                  Number of Guests
                </label>
                <input
                  type="number"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  placeholder="100"
                  min="1"
                  style={inputStyle}
                  className="placeholder-stone-300"
                />
              </div>

              <button
                type="submit"
                disabled={!isValid}
                className="w-full py-[15px] rounded-2xl text-sm font-semibold tracking-widest mt-1 transition-all active:scale-[0.98] disabled:opacity-40"
                style={{
                  fontFamily: serif,
                  fontSize: '0.75rem',
                  letterSpacing: '0.22em',
                  textTransform: 'uppercase',
                  background: isValid ? '#1c1917' : 'rgba(180,165,150,0.4)',
                  color: isValid ? '#faf8f3' : '#a8a29e',
                  border: 'none',
                }}
              >
                Begin
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
