import React, { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Expand, Play } from 'lucide-react';
import { FadeIn } from './FadeIn';
import { THUMBNAILS, VIDEOS } from '../work';

type Active = { kind: 'image' | 'video'; index: number } | null;

const GroupTitle: React.FC<{ title: string; count: number }> = ({ title, count }) => (
  <div className="mb-8 flex items-end justify-between gap-4 border-b border-[#D7E2EA]/15 pb-4">
    <h3 className="text-2xl sm:text-4xl font-medium uppercase tracking-wide">{title}</h3>
    <span className="text-xs uppercase tracking-widest text-[#D7E2EA]/50">
      {count} {count === 1 ? 'piece' : 'pieces'}
    </span>
  </div>
);

const Caption: React.FC<{ title: string; style: string }> = ({ title, style }) => (
  <span className="block px-1 pt-4">
    <span className="block text-lg sm:text-xl font-medium uppercase tracking-wide">{title}</span>
    <span className="block text-xs uppercase tracking-widest text-[#D7E2EA]/50">{style}</span>
  </span>
);

export const ProjectsSection: React.FC = () => {
  const [active, setActive] = useState<Active>(null);

  const step = (dir: number) =>
    setActive((a) =>
      a && a.kind === 'image'
        ? { ...a, index: (a.index + dir + THUMBNAILS.length) % THUMBNAILS.length }
        : a,
    );

  // Keyboard controls and page scroll lock while the viewer is open
  const isOpen = active !== null;
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActive(null);
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  const item = active
    ? active.kind === 'image'
      ? THUMBNAILS[active.index]
      : VIDEOS[active.index]
    : null;

  return (
    <section
      id="projects"
      className="relative z-10 w-full bg-[#0C0C0C] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] -mt-10 sm:-mt-12 md:-mt-14 px-5 sm:px-8 md:px-10 pt-20 sm:pt-24 md:pt-32 pb-24"
    >
      <div className="max-w-6xl mx-auto w-full">
        <FadeIn delay={0} y={40} className="w-full text-center">
          <h2
            className="hero-heading font-black uppercase text-center leading-none tracking-tight mb-16 sm:mb-20"
            style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
          >
            Projects
          </h2>
        </FadeIn>

        <GroupTitle title="Thumbnail Design" count={THUMBNAILS.length} />
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2">
          {THUMBNAILS.map((t, i) => (
            <FadeIn key={t.title} y={30} delay={(i % 2) * 0.1}>
              <button
                type="button"
                onClick={() => setActive({ kind: 'image', index: i })}
                className="group block w-full text-left cursor-pointer"
                aria-label={`View ${t.title} thumbnail`}
              >
                <span className="relative block aspect-video overflow-hidden rounded-2xl border border-white/10 bg-[#181818] transition-colors group-hover:border-[#D7E2EA]/60">
                  <img
                    src={t.src}
                    alt={`${t.title} thumbnail`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute bottom-3 right-3 rounded-full bg-black/70 p-2.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Expand size={16} />
                  </span>
                </span>
                <Caption title={t.title} style={t.style} />
              </button>
            </FadeIn>
          ))}
        </div>

        {VIDEOS.length > 0 && (
          <div className="mt-24">
            <GroupTitle title="Video Editing" count={VIDEOS.length} />
            <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-start sm:justify-center">
              {VIDEOS.map((v, i) => (
                <button
                  key={v.file}
                  type="button"
                  onClick={() => setActive({ kind: 'video', index: i })}
                  className="group block w-full max-w-[340px] text-left cursor-pointer"
                  aria-label={`Play ${v.title}`}
                >
                  <span className="relative block aspect-[9/16] overflow-hidden rounded-2xl border border-white/10 bg-black group-hover:border-[#D7E2EA]/60">
                    {/* #t=1 shows the frame at 1 second as the cover */}
                    <video
                      src={`${v.src}#t=1`}
                      preload="metadata"
                      muted
                      playsInline
                      className="pointer-events-none h-full w-full object-cover"
                    />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#D7E2EA] bg-black/50 transition-transform group-hover:scale-110">
                        <Play size={24} className="ml-1" fill="currentColor" />
                      </span>
                    </span>
                  </span>
                  <Caption title={v.title} style={v.style} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {active && item && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-10"
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
        >
          <div onClick={() => setActive(null)} className="absolute inset-0 bg-black/95" />
          <button
            type="button"
            onClick={() => setActive(null)}
            className="absolute right-4 top-4 z-20 rounded-full bg-white/10 p-2 hover:bg-white/20"
            aria-label="Close"
          >
            <X size={24} />
          </button>

          <figure className="relative z-10 flex max-h-full flex-col items-center">
            {active.kind === 'image' ? (
              <img
                src={item.src}
                alt={`${item.title} thumbnail`}
                className="max-h-[75vh] w-auto max-w-full rounded-xl"
              />
            ) : (
              <video
                key={item.src}
                src={item.src}
                controls
                autoPlay
                playsInline
                className="max-h-[78vh] max-w-full rounded-xl bg-black"
              />
            )}
            <figcaption className="mt-4 flex items-center gap-4">
              {active.kind === 'image' && (
                <button type="button" onClick={() => step(-1)} aria-label="Previous thumbnail" className="rounded-full bg-white/10 p-2 hover:bg-white/20">
                  <ChevronLeft size={20} />
                </button>
              )}
              <span className="text-sm uppercase tracking-widest">{item.title}</span>
              {active.kind === 'image' && (
                <button type="button" onClick={() => step(1)} aria-label="Next thumbnail" className="rounded-full bg-white/10 p-2 hover:bg-white/20">
                  <ChevronRight size={20} />
                </button>
              )}
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
};

export default ProjectsSection;
