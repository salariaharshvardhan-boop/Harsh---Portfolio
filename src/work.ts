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

// A video card appears only when its file exists in src/assets/videos.
const files = import.meta.glob<string>('./assets/videos/*.mp4', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const VIDEOS = [
  { file: 'bmw-edit.mp4', title: 'BMW Edit', style: 'Automotive edit' },
  { file: 'damon-edit.mp4', title: 'Damon Salvatore Edit', style: 'The Vampire Diaries · Fan edit' },
]
  .map((v) => ({ ...v, src: files[`./assets/videos/${v.file}`] }))
  .filter((v) => Boolean(v.src));
