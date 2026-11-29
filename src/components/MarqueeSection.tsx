import React, { useEffect, useRef, useState } from 'react';
import { THUMBNAILS } from '../work';

const ROW1_IMAGES = THUMBNAILS.map((t) => t.src);
const ROW2_IMAGES = [...ROW1_IMAGES].reverse();

export const MarqueeSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [offset, setOffset] = useState<number>(0);

  useEffect(() => {
    let animationFrameId: number;

    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const sectionTop = window.scrollY + rect.top;
      // Scroll offset formula from spec: (window.scrollY - sectionTop + window.innerHeight) * 0.3
      const calculatedOffset =
        (window.scrollY - sectionTop + window.innerHeight) * 0.3;

      animationFrameId = requestAnimationFrame(() => {
        setOffset(calculatedOffset);
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Row 1: tripled for seamless scrolling. Moves RIGHT on scroll: translateX(offset - 200)
  const row1Tripled = [...ROW1_IMAGES, ...ROW1_IMAGES, ...ROW1_IMAGES];
  // Row 2: tripled. Moves LEFT on scroll: translateX(-(offset - 200))
  const row2Tripled = [...ROW2_IMAGES, ...ROW2_IMAGES, ...ROW2_IMAGES];

  const row1Transform = `translateX(${offset - 200}px)`;
  const row2Transform = `translateX(${-(offset - 200)}px)`;

  return (
    <section
      ref={sectionRef}
      id="marquee"
      className="relative w-full overflow-hidden bg-[#0C0C0C] pt-24 sm:pt-32 md:pt-40 pb-10"
    >
      <div className="flex flex-col gap-3">
        {/* Row 1 - Moves Right */}
        <div className="w-full overflow-hidden">
          <div
            className="flex gap-3"
            style={{
              transform: row1Transform,
              willChange: 'transform',
            }}
          >
            {row1Tripled.map((url, idx) => (
              <div
                key={`row1-${idx}`}
                className="w-[420px] h-[270px] min-w-[420px] rounded-2xl overflow-hidden bg-[#181818] shadow-lg shrink-0 border border-white/5"
              >
                <img
                  src={url}
                  alt="Thumbnail design"
                  loading="lazy"
                  className="w-full h-full object-cover select-none pointer-events-none"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Row 2 - Moves Left */}
        <div className="w-full overflow-hidden">
          <div
            className="flex gap-3"
            style={{
              transform: row2Transform,
              willChange: 'transform',
            }}
          >
            {row2Tripled.map((url, idx) => (
              <div
                key={`row2-${idx}`}
                className="w-[420px] h-[270px] min-w-[420px] rounded-2xl overflow-hidden bg-[#181818] shadow-lg shrink-0 border border-white/5"
              >
                <img
                  src={url}
                  alt="Thumbnail design"
                  loading="lazy"
                  className="w-full h-full object-cover select-none pointer-events-none"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MarqueeSection;
