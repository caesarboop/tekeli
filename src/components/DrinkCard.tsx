'use client';

import {
  forwardRef,
  useImperativeHandle,
} from 'react';
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  type PanInfo,
} from 'framer-motion';
import Image from 'next/image';
import type { Drink } from '@/types/drink';

export interface DrinkCardHandle {
  swipe: (direction: 'left' | 'right') => Promise<void>;
}

interface DrinkCardProps {
  drink: Drink;
  isTop: boolean;
  stackIndex: number; // 0 = top, 1 = second, 2 = third
  onSwipe: (direction: 'left' | 'right', drink: Drink) => void;
}

const SWIPE_THRESHOLD = 80;
const VELOCITY_THRESHOLD = 500;

const DrinkCard = forwardRef<DrinkCardHandle, DrinkCardProps>(
  ({ drink, isTop, stackIndex, onSwipe }, ref) => {
    const x = useMotionValue(0);
    const rotate = useTransform(x, [-250, 250], [-18, 18]);
    const acceptOpacity = useTransform(x, [20, 100], [0, 1]);
    const rejectOpacity = useTransform(x, [-100, -20], [1, 0]);

    const flyOff = (direction: 'left' | 'right') =>
      new Promise<void>((resolve) => {
        const target = direction === 'right' ? window.innerWidth * 1.6 : -window.innerWidth * 1.6;
        animate(x, target, {
          type: 'tween',
          duration: 0.28,
          ease: [0.25, 0.46, 0.45, 0.94],
          onComplete: () => {
            onSwipe(direction, drink);
            resolve();
          },
        });
      });

    useImperativeHandle(ref, () => ({
      swipe: flyOff,
    }));

    const handleDragEnd = async (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const shouldRight = info.offset.x > SWIPE_THRESHOLD || info.velocity.x > VELOCITY_THRESHOLD;
      const shouldLeft = info.offset.x < -SWIPE_THRESHOLD || info.velocity.x < -VELOCITY_THRESHOLD;

      if (shouldRight) {
        await flyOff('right');
      } else if (shouldLeft) {
        await flyOff('left');
      } else {
        animate(x, 0, { type: 'spring', stiffness: 500, damping: 40 });
      }
    };

    const scale = 1 - stackIndex * 0.05;
    const translateY = stackIndex * 26;

    return (
      <motion.div
        className="absolute inset-0"
        animate={{ scale, y: translateY }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        style={{ zIndex: 10 - stackIndex }}
      >
        <motion.div
          className="w-full h-full"
          style={{ x: isTop ? x : 0, rotate: isTop ? rotate : 0, touchAction: 'none' }}
          drag={isTop ? 'x' : false}
          onDragEnd={handleDragEnd}
          whileDrag={{ cursor: 'grabbing' }}
        >
          {/* Gradient border wrapper for glass frame effect */}
          <div
            className="w-full h-full rounded-[2rem] p-[1.5px]"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.15) 40%, rgba(255,255,255,0.55) 100%)',
              boxShadow:
                '0 30px 70px rgba(0,0,0,0.18), 0 12px 30px rgba(0,0,0,0.10)',
            }}
          >
            <div className="relative w-full h-full rounded-[calc(2rem-1.5px)] overflow-hidden">
              {/* Drink image */}
              <Image
                src={drink.image}
                alt={drink.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 85vw, 400px"
                priority={stackIndex === 0}
                draggable={false}
              />

              {/* Top specular highlight (glass lens effect) */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(160deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.04) 35%, transparent 60%)',
                }}
              />

              {/* Accept overlay — CHEERS */}
              {isTop && (
                <motion.div
                  className="absolute inset-0 flex items-start justify-start p-6"
                  style={{ opacity: acceptOpacity, background: 'rgba(34,197,94,0.12)' }}
                >
                  <div
                    className="px-4 py-1.5 rounded-xl rotate-[-14deg]"
                    style={{
                      border: '3px solid rgba(34,197,94,0.85)',
                      backdropFilter: 'blur(6px)',
                    }}
                  >
                    <span
                      className="font-black text-2xl tracking-widest"
                      style={{ color: 'rgba(34,197,94,0.95)' }}
                    >
                      CHEERS
                    </span>
                  </div>
                </motion.div>
              )}

              {/* Reject overlay — PASS */}
              {isTop && (
                <motion.div
                  className="absolute inset-0 flex items-start justify-end p-6"
                  style={{ opacity: rejectOpacity, background: 'rgba(239,68,68,0.12)' }}
                >
                  <div
                    className="px-4 py-1.5 rounded-xl rotate-[14deg]"
                    style={{
                      border: '3px solid rgba(239,68,68,0.85)',
                      backdropFilter: 'blur(6px)',
                    }}
                  >
                    <span
                      className="font-black text-2xl tracking-widest"
                      style={{ color: 'rgba(239,68,68,0.95)' }}
                    >
                      PASS
                    </span>
                  </div>
                </motion.div>
              )}

              {/* Bottom info panel — frosted glass */}
              <div
                className="absolute bottom-0 left-0 right-0 px-5 pt-12 pb-6"
                style={{
                  background:
                    'linear-gradient(to top, rgba(10,5,20,0.82) 0%, rgba(10,5,20,0.55) 55%, transparent 100%)',
                }}
              >
                <h2 className="text-white text-[1.75rem] font-semibold tracking-tight leading-none">
                  {drink.name}
                </h2>
                <p className="text-white/60 text-sm mt-1.5 font-medium tracking-wide uppercase">
                  {drink.spirit}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    );
  }
);

DrinkCard.displayName = 'DrinkCard';
export default DrinkCard;
