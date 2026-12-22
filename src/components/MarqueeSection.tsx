import React, { useEffect, useRef, useState } from 'react';
import { THUMBNAILS } from '../work';
import desvaHero from '../assets/websites/desva-hero.webp';
import tajHero from '../assets/websites/the-taj-hero.webp';
import storeHero from '../assets/websites/harshvardhan-store-hero.webp';
import { scrollToProject } from '../scrollToProject';

interface Tile {
  src: string;
  alt: string;
  /** Number of the project card this picture opens. */
  project: '02' | '03';
}

const thumb = (i: number): Tile => ({ src: THUMBNAILS[i].src, alt: `${THUMBNAILS[i].title} thumbnail`, project: '03' });
const site = (src: string, name: string): Tile => ({ src, alt: `${name} concept website`, project: '02' });

const ROW1: Tile[] = [thumb(0), site(tajHero, 'The Taj Mumbai'), { src: desvaHero, alt: 'DESVA website', project: '02' }, thumb(1), thumb(3)];
const ROW2: Tile[] = [thumb(2), site(storeHero, 'Harshvardhan.store'), thumb(5), thumb(4)];

// Every tile is the same 16:9 frame, filled edge to edge.
const Row: React.FC<{ tiles: Tile[]; shift: number }> = ({ tiles, shift }) => (
  <div className="w-full overflow-hidden">
    {/* Centred and repeated, so neither end shows a gap while the row slides */}
    <div
      className="flex justify-center gap-3"
      style={{ transform: `translateX(${shift}px)`, willChange: 'transform' }}
    >
      {[...tiles, ...tiles, ...tiles].map((tile, idx) => {
        // Keyboard and screen readers get the middle copy only.
        const isCopy = idx < tiles.length || idx >= tiles.length * 2;
        return (
          <button
            key={idx}
            type="button"
            onClick={() => scrollToProject(tile.project)}
            tabIndex={isCopy ? -1 : 0}
            aria-hidden={isCopy || undefined}
            aria-label={`${tile.alt}: go to ${tile.project === '02' ? 'Website Design' : 'Thumbnail Design'} project`}
            className="group relative aspect-video w-[280px] sm:w-[420px] shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-[#181818] shadow-lg transition-colors hover:border-white/60"
          >
            {/* Positioned a little left of centre so website headlines are not cut */}
            <img
              src={tile.src}
              alt=""
              draggable={false}
              className="h-full w-full select-none object-cover object-[35%_center] transition-transform duration-500 group-hover:scale-105"
            />
          </button>
        );
      })}
    </div>
  </div>
);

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

  return (
    <section
      ref={sectionRef}
      id="marquee"
      className="relative w-full overflow-hidden bg-[#0C0C0C] pt-24 sm:pt-32 md:pt-40 pb-10"
    >
      <div className="flex flex-col gap-3">
        {/* Row 1 moves right on scroll, row 2 moves left */}
        <Row tiles={ROW1} shift={offset - 200} />
        <Row tiles={ROW2} shift={-(offset - 200)} />
      </div>
    </section>
  );
};

export default MarqueeSection;
