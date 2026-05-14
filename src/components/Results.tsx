'use client';

import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import type { Drink } from '@/types/drink';
import type { WelcomeData } from '@/types/welcome';
import MenuPrint from './MenuPrint';
import ReceiptPrint from './ReceiptPrint';

interface ResultsProps {
  accepted: Drink[];
  total: number;
  welcomeData: WelcomeData;
  onReset: () => void;
}

const serif = "'Cormorant Garamond', Georgia, 'Times New Roman', serif";

async function captureAsPDF(el: HTMLElement | null, filename: string) {
  if (!el) return;
  await document.fonts.ready;
  const html2canvas = (await import('html2canvas')).default;
  const { jsPDF } = await import('jspdf');

  const canvas = await html2canvas(el, {
    scale: 2,
    useCORS: true,
    logging: false,
    allowTaint: false,
    backgroundColor: null,
  });

  const imgData = canvas.toDataURL('image/png');
  const toMm = (px: number) => (px * 25.4) / 192;
  const wMm = toMm(canvas.width);
  const hMm = toMm(canvas.height);

  const pdf = new jsPDF({ unit: 'mm', format: [wMm, hMm], orientation: 'portrait' });
  pdf.addImage(imgData, 'PNG', 0, 0, wMm, hMm);
  pdf.save(filename);
}

export default function Results({ accepted, total, welcomeData, onReset }: ResultsProps) {
  const [downloading, setDownloading] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const receiptRef = useRef<HTMLDivElement>(null);

  const download = async (ref: React.RefObject<HTMLDivElement | null>, filename: string, label: string) => {
    if (!ref.current || downloading) return;
    setDownloading(label);
    try {
      await captureAsPDF(ref.current, filename);
    } catch (err) {
      console.error('PDF error:', err);
    } finally {
      setDownloading(null);
    }
  };

  const coupleName = `${welcomeData.name1} & ${welcomeData.name2}`;

  return (
    <div className="flex flex-col overflow-hidden" style={{ height: '100dvh', background: '#faf8f3' }}>
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-24 -right-12 w-80 h-80 rounded-full blur-[100px]" style={{ background: 'rgba(212,185,140,0.25)' }} />
        <div className="absolute top-1/3 -left-20 w-72 h-72 rounded-full blur-[90px]" style={{ background: 'rgba(195,175,150,0.20)' }} />
        <div className="absolute -bottom-10 right-1/3 w-96 h-96 rounded-full blur-[100px]" style={{ background: 'rgba(220,200,170,0.22)' }} />
      </div>

      {/* Hidden print elements */}
      <div style={{ position: 'absolute', left: '-9999px', top: 0, pointerEvents: 'none' }}>
        <div ref={menuRef}><MenuPrint welcomeData={welcomeData} accepted={accepted} /></div>
        <div ref={receiptRef}><ReceiptPrint welcomeData={welcomeData} accepted={accepted} /></div>
      </div>

      <div className="relative z-10 flex flex-col h-full overflow-y-auto px-6 pt-14 pb-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-2 shrink-0"
        >
          <p style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.28em', textTransform: 'uppercase', color: '#c8b8a8', marginBottom: 6, fontFamily: serif }}>
            Your Selection
          </p>
          <h1 style={{ fontFamily: "'Great Vibes', cursive", fontSize: '2.6rem', lineHeight: 1.2, color: '#1c1917', margin: 0 }}>
            {accepted.length === 0 ? 'Nothing selected' : `${accepted.length} cocktail${accepted.length !== 1 ? 's' : ''}`}
          </h1>
          <p style={{ fontFamily: serif, color: '#78716c', fontSize: '0.88rem', marginTop: 6, fontStyle: 'italic' }}>
            for {coupleName} · {welcomeData.guests} guests
          </p>
        </motion.div>

        {/* Download buttons */}
        {accepted.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex gap-2.5 mt-5 mb-5 shrink-0"
          >
            <button
              onClick={() => download(menuRef, `cocktail-menu-${welcomeData.name1}-${welcomeData.name2}.pdf`, 'menu')}
              disabled={!!downloading}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl transition-opacity active:opacity-80 disabled:opacity-60"
              style={{
                background: 'rgba(250,248,243,0.75)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(210,190,165,0.55)',
                boxShadow: '0 4px 16px rgba(80,60,40,0.08)',
                color: '#1c1917',
                fontFamily: serif,
                fontSize: '0.8rem',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
              }}
            >
              {downloading === 'menu' ? (
                <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="#aaa" strokeWidth="3" />
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M12 3v13M7 11l5 5 5-5M5 20h14" stroke="#1c1917" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              Drinks Menu
            </button>

            <button
              onClick={() => download(receiptRef, `bar-receipt-${welcomeData.name1}-${welcomeData.name2}.pdf`, 'receipt')}
              disabled={!!downloading}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl transition-opacity active:opacity-80 disabled:opacity-60"
              style={{
                background: 'rgba(250,248,243,0.75)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(210,190,165,0.55)',
                boxShadow: '0 4px 16px rgba(80,60,40,0.08)',
                color: '#1c1917',
                fontFamily: serif,
                fontSize: '0.8rem',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
              }}
            >
              {downloading === 'receipt' ? (
                <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="#aaa" strokeWidth="3" />
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M12 3v13M7 11l5 5 5-5M5 20h14" stroke="#1c1917" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              Bar Receipt
            </button>
          </motion.div>
        )}

        {/* Cocktail grid */}
        {accepted.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {accepted.map((drink, i) => (
              <motion.div
                key={drink.id}
                initial={{ opacity: 0, scale: 0.88, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: i * 0.06, type: 'spring', stiffness: 300, damping: 28 }}
              >
                <div
                  className="rounded-2xl overflow-hidden p-[1px]"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(210,190,165,0.3) 100%)',
                    boxShadow: '0 8px 24px rgba(80,60,40,0.12)',
                  }}
                >
                  <div className="relative rounded-[calc(1rem-1px)] overflow-hidden aspect-[3/4]">
                    <Image src={drink.image} alt={drink.name} fill className="object-cover" sizes="(max-width: 768px) 45vw, 200px" />
                    <div
                      className="absolute bottom-0 left-0 right-0 px-3 pt-8 pb-3"
                      style={{ background: 'linear-gradient(to top, rgba(10,5,20,0.80) 0%, rgba(10,5,20,0.40) 60%, transparent 100%)' }}
                    >
                      <p className="text-white text-sm font-semibold leading-tight" style={{ fontFamily: serif }}>{drink.name}</p>
                      <p className="text-white/55 text-xs mt-0.5 uppercase tracking-wide">{drink.spirit}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <p style={{ fontFamily: serif, color: '#78716c', fontSize: '1.1rem', fontStyle: 'italic' }}>You passed on everything.</p>
            <p style={{ fontFamily: serif, color: '#a8a29e', fontSize: '0.9rem', marginTop: 4, fontStyle: 'italic' }}>Try again with an open mind?</p>
          </div>
        )}

        {/* Start over */}
        <button
          onClick={onReset}
          className="mt-6 shrink-0 w-full py-4 rounded-2xl transition-opacity active:opacity-80"
          style={{
            background: 'rgba(250,248,243,0.75)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(210,190,165,0.55)',
            boxShadow: '0 4px 16px rgba(80,60,40,0.08)',
            color: '#57534e',
            fontFamily: serif,
            fontSize: '0.8rem',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
          }}
        >
          Start Over
        </button>
      </div>
    </div>
  );
}
