import upperBody from './assets/thumbnails/upper-body-workout.webp';
import discipline from './assets/thumbnails/discipline.webp';
import beforeAfter from './assets/thumbnails/before-after.webp';
import howIBuilt from './assets/thumbnails/how-i-built-this.webp';
import habits from './assets/thumbnails/7-habits.webp';
import winterArc from './assets/thumbnails/winter-arc.webp';

export interface Thumbnail {
  title: string;
  style: string;
  src: string;
}

export const THUMBNAILS: Thumbnail[] = [
  { title: 'Upper Body Workout', style: 'Fitness · Bold type', src: upperBody },
  { title: 'Discipline', style: 'Motivation · Monochrome', src: discipline },
  { title: 'Before / After', style: 'Transformation · Split layout', src: beforeAfter },
  { title: 'How I Built This', style: 'Fitness · Layered type', src: howIBuilt },
  { title: '7 Habits', style: 'Self-improvement · Minimal', src: habits },
  { title: 'Winter Arc', style: 'Challenge · Comparison', src: winterArc },
];

import bmwVideo from './assets/videos/bmw-edit.mp4';
import damonVideo from './assets/videos/damon-edit.mp4';
import bmwCover from './assets/videos/bmw-cover.webp';
import damonCover from './assets/videos/damon-cover.webp';

export interface VideoWork {
  title: string;
  src: string;
  cover: string;
}

export const VIDEOS: VideoWork[] = [
  { title: 'BMW Edit', src: bmwVideo, cover: bmwCover },
  { title: 'Damon Salvatore Fan Edit', src: damonVideo, cover: damonCover },
];
