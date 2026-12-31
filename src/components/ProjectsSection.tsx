import { THUMBNAILS, VIDEOS, Thumbnail } from '../work';
import { VideoTile } from './WorkTiles';
import React, { useRef, useState } from 'react';
import { useScroll } from 'framer-motion';
import { FadeIn } from './FadeIn';
import { ProjectCard } from './ProjectCard';
import { ProjectItem } from '../types';
import { X, Sparkles, ArrowUpRight } from 'lucide-react';
import nammaHero from '../assets/websites/namma-1440.webp';
import aavyaHero from '../assets/websites/boutique-1440.webp';
import desvaHero from '../assets/websites/desva-hero.webp';
import aviratHero from '../assets/websites/avirat-1440.webp';
import tajHero from '../assets/websites/the-taj-hero.webp';
import storeHero from '../assets/websites/harshvardhan-store-hero.webp';
import { useEscape } from '../useEscape';

const PROJECTS: ProjectItem[] = [
  {
    id: 'Video Editing page',
    number: '01',
    name: 'Video Editing page',
    category: 'Personal',
    type: 'Short-form video edits.',
    work: 'video',
  },
  {
    id: 'Website Design',
    number: '02',
    name: 'Website Design',
    category: 'Personal',
    type: 'Modern, clean and interactive website designs.',
    sites: [
      {
        title: 'Namma Gifts',
        url: 'https://namma-by-hvs.vercel.app/?motion=on',
        description: 'Rotate a brass Ganesha in 3D and zoom in to see the details of the metalwork.',
        kind: 'Concept',
        tags: ['3D Viewer', 'Craft', 'Storefront'],
        image: nammaHero,
      },
      {
        title: 'Aavya',
        url: 'https://boutique-by-hvs.vercel.app/?motion=on',
        description: 'Browse silk saris in an animated lookbook for the Courtyard Collection.',
        kind: 'Concept',
        tags: ['Fashion', 'Lookbook', 'Animation'],
        image: aavyaHero,
      },
      {
        title: 'DESVA',
        url: 'https://desva-by-hvs.vercel.app/',
        description: 'Explore green banana powder and other natural foods, shop retail packs or request a wholesale quote.',
        kind: 'Storefront',
        tags: ['Food', 'E-commerce', 'Wholesale'],
        image: desvaHero,
      },
      {
        title: 'Avirat Global',
        url: 'https://avirat-by-hvs.vercel.app/',
        description: 'Compare nine Indian spice oleoresins, request samples and build a bulk enquiry.',
        kind: 'Concept',
        tags: ['B2B', 'Product Catalogue', 'Exports'],
        image: aviratHero,
      },
      {
        title: 'The Taj Mumbai',
        url: 'https://the-taj-mumbai.ai.studio/',
        description:
          'Architectural 3D scrolling showcase for heritage fine dining at Apollo Bunder, Mumbai.',
        kind: 'Concept',
        tags: ['3D Scroll', 'Animated', 'Landing Page'],
        image: tajHero,
      },
      {
        title: 'Harshvardhan.store',
        url: 'https://harshvardhan-store-bespoke.ai.studio/',
        description:
          'Bespoke menswear storefront concept with an interactive 3D atelier and scroll-driven sections.',
        kind: 'Concept',
        tags: ['3D Atelier', 'Animated', 'Storefront'],
        image: storeHero,
      },
    ],
  },
  {
    id: 'Thumbnail design',
    number: '03',
    name: 'Thumbnail design',
    category: 'Personal',
    type: 'Catchy and attractive thumbnail designs.',
    work: 'thumbnail',
  },
];

export const ProjectsSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const [zoomed, setZoomed] = useState<Thumbnail | null>(null);

  // Escape closes the enlarged thumbnail first, then the showcase.
  useEscape(!!selectedProject || !!zoomed, () => (zoomed ? setZoomed(null) : setSelectedProject(null)));

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const totalCards = PROJECTS.length;

  return (
    <section
      id="projects"
      ref={containerRef}
      className="relative z-10 w-full bg-[#0C0C0C] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] -mt-10 sm:-mt-12 md:-mt-14 px-5 sm:px-8 md:px-10 pt-20 sm:pt-24 md:pt-32 pb-32"
    >
      <div className="max-w-6xl mx-auto w-full">
        {/* Heading: "Project" (singular) using .hero-heading gradient */}
        <FadeIn delay={0} y={40} className="w-full text-center">
          <h2
            className="hero-heading font-black uppercase text-center leading-none tracking-tight mb-16 sm:mb-20 md:mb-28"
            style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
          >
            Project
          </h2>
        </FadeIn>

        {/* 3 Sticky-Stacking Project Cards */}
        <div className="flex flex-col gap-12 sm:gap-16 pb-20">
          {PROJECTS.map((project, index) => {
            // Scale calculation: targetScale = 1 - (totalCards - 1 - index) * 0.03
            const targetScale = 1 - (totalCards - 1 - index) * 0.03;
            const rangeStart = index * 0.25;
            const rangeEnd = 1;

            return (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                totalCards={totalCards}
                progress={scrollYProgress}
                range={[rangeStart, rangeEnd]}
                targetScale={targetScale}
                onLiveProjectClick={(p) => {
                  setShowDetails(false);
                  setSelectedProject(p);
                }}
                onThumbnailClick={setZoomed}
              />
            );
          })}
        </div>

      </div>

      {/* Project Detail / Live View Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 bg-black/85 backdrop-blur-md"
          />
          <div className={`relative z-10 w-full rounded-[32px] sm:rounded-[40px] border-2 border-[#D7E2EA] bg-[#101010] text-[#D7E2EA] max-h-[90svh] overflow-y-auto overscroll-contain ${
            selectedProject.sites ? 'max-w-6xl p-3 sm:p-6' : 'max-w-4xl p-6 sm:p-8'
          }`}>
            <button
              onClick={() => setSelectedProject(null)}
              aria-label="Close showcase"
              className="absolute top-3 right-3 sm:top-5 sm:right-5 p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X size={24} />
            </button>

            {selectedProject.sites ? (
              <div className="mb-3 px-1 sm:mb-5 sm:flex sm:items-center sm:justify-between sm:pr-12">
                <h3 className="text-xl sm:text-3xl font-black uppercase text-white">
                  {selectedProject.name}
                </h3>
                <div className="flex items-center gap-3 text-xs text-white/70">
                  {selectedProject.sites.length} websites
                  <button
                    type="button"
                    aria-expanded={showDetails}
                    aria-controls="website-gallery"
                    onClick={() => setShowDetails(!showDetails)}
                    className="py-2 text-[#93c5fd] underline underline-offset-4 hover:text-white"
                  >
                    {showDetails ? 'Hide details' : 'Show details'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-light uppercase tracking-widest text-[#D7E2EA]/60 text-xs sm:text-sm">
                    {selectedProject.category} Showcase
                  </span>
                  <span className="text-white/30">•</span>
                  <span className="text-xs uppercase tracking-wider text-purple-300 font-mono">
                    Project {selectedProject.number}
                  </span>
                </div>

                <h3 className="text-3xl sm:text-4xl font-black uppercase text-white mb-2">
                  {selectedProject.name}
                </h3>
                <p className="text-sm sm:text-base text-[#D7E2EA]/70 mb-6 font-light">
                  {selectedProject.type}
                </p>
              </>
            )}

            {selectedProject.work === 'video' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                {VIDEOS.map((v) => (
                  <div key={v.title} className="relative aspect-square overflow-hidden rounded-2xl border border-white/10 bg-black">
                    <VideoTile item={v} />
                  </div>
                ))}
              </div>
            ) : selectedProject.work === 'thumbnail' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                {THUMBNAILS.map((t) => (
                  <button
                    key={t.title}
                    type="button"
                    onClick={() => setZoomed(t)}
                    className="overflow-hidden rounded-2xl border border-white/10 cursor-pointer"
                    aria-label={`Enlarge ${t.title}`}
                  >
                    <img src={t.src} alt={`${t.title} thumbnail`} className="w-full aspect-video object-cover" />
                  </button>
                ))}
              </div>
            ) : (
              <>
              {selectedProject.sites && selectedProject.sites.length > 0 && (
                <div id="website-gallery" className={`grid mb-4 ${showDetails
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
                  : 'grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3'}`}>
                  {selectedProject.sites.map((site) => (
                    <a
                      key={site.url}
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] hover:border-[#60a5fa]/60 transition-colors"
                    >
                      <div className={`relative aspect-video w-full overflow-hidden bg-[#181818] ${showDetails ? '' : 'max-h-[17svh] sm:max-h-[26svh]'}`}>
                        {site.image ? (
                          <img
                            src={site.image}
                            alt={`${site.title} website preview`}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center px-4 text-center text-xl font-black uppercase tracking-wide text-white/80">
                            {site.title}
                          </div>
                        )}
                        <span className={`absolute left-3 top-3 rounded-full border border-white/30 bg-black/50 px-2 py-1 text-[9px] uppercase tracking-[0.2em] text-white/90 ${showDetails ? '' : 'hidden lg:block'}`}>
                          {site.kind}
                        </span>
                      </div>
                      {!showDetails ? (
                        <h4 className="flex flex-1 items-center justify-between gap-1 px-2 py-2 text-[10px] font-bold text-white [overflow-wrap:anywhere] min-[360px]:text-[11px] min-[380px]:text-xs sm:p-3 sm:text-sm">
                          {site.title} <ArrowUpRight className="hidden size-3 shrink-0 text-[#93c5fd] min-[360px]:block sm:size-4" />
                        </h4>
                      ) : (
                        <div className="flex flex-1 flex-col gap-3 p-4">
                          <div>
                            <h4 className="text-lg font-bold uppercase tracking-wide text-white">
                              {site.title}
                            </h4>
                            <p className="mt-1 text-sm font-light text-[#D7E2EA]/70">{site.description}</p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {site.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full border border-[#60a5fa]/40 px-2 py-1 text-[9px] uppercase tracking-[0.18em] text-[#60a5fa]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <span className="mt-auto inline-flex items-center gap-1 text-xs font-medium uppercase tracking-widest text-white">
                            Visit live site <ArrowUpRight size={14} />
                          </span>
                        </div>
                      )}
                    </a>
                  ))}
                </div>
              )}
              <p className="mb-6 text-xs text-[#D7E2EA]/50">
                Self-initiated concept designs, not client work. Not affiliated with any brand or business shown.
              </p>
              </>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2 text-xs text-white/50 uppercase tracking-widest">
                <Sparkles size={14} className="text-purple-400" />
                <span>
                  {selectedProject.work === 'video'
                    ? 'Video Editing'
                    : selectedProject.work === 'thumbnail'
                      ? 'Thumbnail Design'
                      : 'Website Design'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="px-6 py-2.5 rounded-full border border-white/30 hover:border-white text-xs uppercase tracking-widest font-medium transition-colors"
              >
                Close Showcase
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-size thumbnail */}
      {zoomed && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 p-4 sm:p-10"
          onClick={() => setZoomed(null)}
          role="dialog"
          aria-modal="true"
          aria-label={zoomed.title}
        >
          <button type="button" className="absolute right-4 top-4 rounded-full bg-white/10 p-2" aria-label="Close">
            <X size={24} />
          </button>
          <img src={zoomed.src} alt={`${zoomed.title} thumbnail`} className="max-h-full max-w-full rounded-xl" />
        </div>
      )}
    </section>
  );
};

export default ProjectsSection;
