import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { Thumbnail, VideoWork } from '../work';

// Shows the whole picture (no cropped text); a blurred copy fills the rest of the frame.
const Backdrop: React.FC<{ src: string }> = ({ src }) => (
  <img src={src} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-125 object-cover opacity-40 blur-2xl" />
);

export const ImageTile: React.FC<{ item: Thumbnail; onOpen: () => void }> = ({ item, onOpen }) => (
  <button
    type="button"
    onClick={onOpen}
    className="group absolute inset-0 block h-full w-full cursor-pointer"
    aria-label={`View ${item.title} thumbnail`}
  >
    <Backdrop src={item.src} />
    <img
      src={item.src}
      alt={`${item.title} thumbnail`}
      loading="lazy"
      className="relative h-full w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
    />
  </button>
);

export const VideoTile: React.FC<{ item: VideoWork }> = ({ item }) => {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="absolute inset-0">
      <Backdrop src={item.cover} />
      {playing ? (
        <video
          src={item.src}
          poster={item.cover}
          controls
          autoPlay
          playsInline
          // Only one video plays at a time
          onPlay={(e) =>
            document.querySelectorAll('video').forEach((v) => v !== e.currentTarget && v.pause())
          }
          className="relative h-full w-full object-contain"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group relative block h-full w-full cursor-pointer"
          aria-label={`Play ${item.title}`}
        >
          <img src={item.cover} alt={item.title} loading="lazy" className="h-full w-full object-contain" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#D7E2EA] bg-black/45 backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
              <Play size={24} className="ml-1 text-[#D7E2EA]" fill="currentColor" />
            </span>
          </span>
          <span className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/60 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-white">
            {item.title}
          </span>
        </button>
      )}
    </div>
  );
};
