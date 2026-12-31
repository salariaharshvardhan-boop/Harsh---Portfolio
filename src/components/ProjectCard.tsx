import React, { useRef } from 'react';
import { motion, useTransform, MotionValue } from 'framer-motion';
import { LiveProjectButton } from './LiveProjectButton';
import { ProjectItem } from '../types';
import { THUMBNAILS, VIDEOS, Thumbnail } from '../work';
import { ImageTile, SiteTile, VideoTile } from './WorkTiles';

interface ProjectCardProps {
  project: ProjectItem;
  index: number;
  totalCards: number;
  progress: MotionValue<number>;
  range: [number, number];
  targetScale: number;
  onLiveProjectClick: (project: ProjectItem) => void;
  onThumbnailClick: (thumbnail: Thumbnail) => void;
}

const getProjectTheme = (projectName: string) => {
  const normalizedName = projectName.toLowerCase();

  if (normalizedName.includes('video') || normalizedName.includes('editing')) {
    return {
      accent: '#f97316',
      accentSoft: '#facc15',
      badge: 'Edit Flow',
      tags: ['Cut', 'Color', 'Motion'],
    };
  }

  if (normalizedName.includes('website') || normalizedName.includes('design')) {
    return {
      accent: '#60a5fa',
      accentSoft: '#a78bfa',
      badge: 'UI System',
      tags: ['Layout', 'UX', 'Brand'],
    };
  }

  return {
    accent: '#f472b6',
    accentSoft: '#a78bfa',
    badge: 'Script Draft',
    tags: ['Story', 'Scene', 'Voice'],
  };
};

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  index,
  progress,
  range,
  targetScale,
  onLiveProjectClick,
  onThumbnailClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const theme = getProjectTheme(project.name);

  const scale = useTransform(progress, range, [1, targetScale]);
  const topOffset = index * 28;

  return (
    <div
      ref={containerRef}
      id={`project-${project.number}`}
      className={`sticky h-[85vh] min-h-[580px] w-full flex items-start justify-center ${
        project.sites ? 'before:absolute before:inset-x-0 before:top-16 before:bottom-0 before:bg-[#0C0C0C]' : ''
      }`}
      style={{
        top: `calc(5.5rem + ${topOffset}px)`,
      }}
    >
      <motion.div
        style={{
          scale,
        }}
        className="relative w-full max-w-6xl rounded-[40px] sm:rounded-[50px] md:rounded-[60px] border-2 border-[#D7E2EA] bg-[#0C0C0C] p-4 sm:p-6 md:p-8 flex flex-col justify-between shadow-[0_20px_50px_rgba(0,0,0,0.8)] origin-top transition-shadow duration-300"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 sm:pb-6 border-b border-[#D7E2EA]/15">
          <div className="flex items-center gap-4 sm:gap-6">
            <span
              className="font-black text-[#D7E2EA] leading-none select-none tracking-tight"
              style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)' }}
            >
              {project.number}
            </span>

            <div className="flex flex-col">
              <span className="font-light uppercase tracking-widest text-[#D7E2EA]/60 text-xs sm:text-sm">
                {project.category}
              </span>
              <h3 className="font-medium uppercase text-[#D7E2EA] tracking-wide text-lg sm:text-2xl md:text-3xl">
                {project.name}
              </h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {theme.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border px-2 py-1 text-[9px] font-medium uppercase tracking-[0.18em]"
                    style={{
                      borderColor: `${theme.accent}66`,
                      color: theme.accent,
                      background: `linear-gradient(135deg, ${theme.accent}1A, rgba(255,255,255,0.03))`,
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="shrink-0 self-end md:self-center">
            <LiveProjectButton
              onClick={() => onLiveProjectClick(project)}
              label="Live Project"
            />
          </div>
        </div>

        {project.work === 'thumbnail' ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 md:gap-5 pt-4 sm:pt-6">
            <div className="md:col-span-5 flex flex-col gap-3 sm:gap-4 md:gap-5">
              <div className="relative w-full overflow-hidden rounded-[30px] sm:rounded-[40px] md:rounded-[50px] border border-white/5 bg-[#181818]" style={{ height: 'clamp(130px, 16vw, 230px)' }}>
                <ImageTile item={THUMBNAILS[4]} onOpen={() => onThumbnailClick(THUMBNAILS[4])} />
              </div>
              <div className="relative w-full overflow-hidden rounded-[30px] sm:rounded-[40px] md:rounded-[50px] border border-white/5 bg-[#181818]" style={{ height: 'clamp(160px, 22vw, 340px)' }}>
                <ImageTile item={THUMBNAILS[5]} onOpen={() => onThumbnailClick(THUMBNAILS[5])} />
              </div>
            </div>
            <div className="md:col-span-7">
              <div className="relative w-full overflow-hidden rounded-[30px] sm:rounded-[40px] md:rounded-[50px] border border-white/5 bg-[#181818]" style={{ height: 'clamp(220px, 39vw, 590px)' }}>
                <ImageTile item={THUMBNAILS[3]} onOpen={() => onThumbnailClick(THUMBNAILS[3])} />
              </div>
            </div>
          </div>
        ) : project.work === 'video' ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 md:gap-5 pt-4 sm:pt-6">
            <div className="md:col-span-5">
              <div className="relative w-full overflow-hidden rounded-[30px] sm:rounded-[40px] md:rounded-[50px] border border-white/5 bg-[#181818]" style={{ height: 'clamp(230px, 39vw, 590px)' }}>
                <VideoTile item={VIDEOS[0]} />
                <span
                className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap rounded-full border px-2 py-1 text-[9px] uppercase tracking-[0.2em] text-white/90"
                style={{ borderColor: `${theme.accent}99`, background: 'rgba(0,0,0,0.65)' }}
              >
                {theme.badge}
              </span>
              </div>
            </div>
            <div className="md:col-span-7">
              <div className="relative w-full overflow-hidden rounded-[30px] sm:rounded-[40px] md:rounded-[50px] border border-white/5 bg-[#181818]" style={{ height: 'clamp(230px, 39vw, 590px)' }}>
                <VideoTile item={VIDEOS[1]} />
              </div>
            </div>
          </div>
        ) : (
          project.sites && (
            <div className="grid grid-cols-2 gap-2 pt-4 sm:gap-4 sm:pt-6">
              {project.sites.slice(0, 4).map((site) => (
                <div
                  key={site.url}
                  className="relative overflow-hidden rounded-2xl border border-white/5 bg-[#181818] sm:rounded-[24px]"
                >
                  <SiteTile site={site} />
                </div>
              ))}
            </div>
          )
        )}
      </motion.div>
    </div>
  );
};

export default ProjectCard;
