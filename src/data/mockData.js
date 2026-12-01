import { generatePosterUrl } from '../utils/posterGenerator';

export const CATEGORIES = [
  { id: 'movies', label: 'Movies' },
  { id: 'series', label: 'TV Series' },
  { id: 'anime', label: 'Anime' },
  { id: 'books', label: 'Books' },
  { id: 'games', label: 'Video Games' },
];

export const INITIAL_SHELVES = [
  { id: 'shelf-scifi', name: 'Sci-Fi Masterpieces', color: '#6366f1' },
  { id: 'shelf-weekend', name: 'Weekend Queue', color: '#10b981' },
  { id: 'shelf-favorites', name: 'All-Time 10/10', color: '#f59e0b' },
];

const RAW_MEDIA = [
  {
    id: 'm-1',
    title: 'Dune: Part Two',
    category: 'movies',
    year: 2024,
    score: 8.8,
    status: 'completed',
    progress: { current: 166, total: 166, unit: 'min.' },
    shelves: ['shelf-scifi', 'shelf-favorites'],
    hidden: false,
  },
  {
    id: 'm-2',
    title: 'Severance',
    category: 'series',
    year: 2022,
    score: 8.7,
    status: 'in_progress',
    progress: {
      season: 2,
      episode: 3,
      current: 12,
      total: 19,
      unit: 'ep.',
      episodesPerSeason: [9, 10],
    },
    shelves: ['shelf-scifi', 'shelf-weekend'],
    hidden: false,
  },
  {
    id: 'm-3',
    title: 'Cyberpunk: Edgerunners',
    category: 'anime',
    year: 2022,
    score: 8.6,
    status: 'completed',
    progress: {
      season: 1,
      episode: 10,
      current: 10,
      total: 10,
      unit: 'ep.',
      episodesPerSeason: [10],
    },
    shelves: ['shelf-favorites'],
    hidden: false,
  },
  {
    id: 'm-4',
    title: 'Project Hail Mary',
    category: 'books',
    year: 2021,
    score: 9.0,
    status: 'in_progress',
    progress: { current: 22, total: 30, unit: 'ch.' },
    shelves: ['shelf-scifi'],
    hidden: false,
  },
  {
    id: 'm-5',
    title: 'Cyberpunk 2077',
    category: 'games',
    year: 2020,
    score: 8.9,
    status: 'on_hold',
    progress: { current: 68, total: null, unit: 'hr.' },
    shelves: ['shelf-weekend'],
    hidden: false,
  },
];

export const INITIAL_MEDIA = RAW_MEDIA.map((item) => ({
  ...item,
  poster: generatePosterUrl(item.title, item.category),
}));
