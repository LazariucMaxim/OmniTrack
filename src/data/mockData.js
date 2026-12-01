import { generatePosterUrl } from '../utils/posterGenerator';

export const CATEGORIES = [
  { id: 'movies', label: 'Movies' },
  { id: 'series', label: 'TV Series' },
  { id: 'anime', label: 'Anime' },
  { id: 'books', label: 'Books' },
  { id: 'games', label: 'Video Games' },
];

export const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'planning', label: 'Planning' },
  { id: 'completed', label: 'Completed' },
  { id: 'on_hold', label: 'On Hold' },
  { id: 'dropped', label: 'Dropped' },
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
    duration: '2h 46m',
    ageRating: 'PG-13',
    score: 8.8,
    userRating: 10,
    status: 'completed',
    progress: { current: 166, total: 166, unit: 'min.' },
    shelves: ['shelf-scifi', 'shelf-favorites'],
    hidden: false,
    pauseReason: '',
    director: 'Denis Villeneuve',
    cast: ['Timothée Chalamet', 'Zendaya', 'Rebecca Ferguson', 'Javier Bardem'],
    genres: ['Sci-Fi', 'Epic', 'Adventure'],
    synopsis:
      'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.',
    relatedIds: ['m-11'],
    posterUrl: '',
  },
  {
    id: 'm-2',
    title: 'Severance',
    category: 'series',
    year: 2022,
    duration: '2 Seasons',
    ageRating: 'TV-MA',
    score: 8.7,
    userRating: 9,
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
    pauseReason: '',
    director: 'Ben Stiller',
    cast: ['Adam Scott', 'Britt Lower', 'John Turturro', 'Tramell Tillman'],
    genres: ['Sci-Fi', 'Thriller', 'Mystery'],
    synopsis:
      'Mark leads a team of office workers whose memories have been surgically divided between their work and personal lives.',
    relatedIds: [],
    posterUrl: '',
  },
  {
    id: 'm-3',
    title: 'Cyberpunk: Edgerunners',
    category: 'anime',
    year: 2022,
    duration: '1 Season',
    ageRating: 'TV-MA',
    score: 8.6,
    userRating: 9,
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
    pauseReason: '',
    director: 'Hiroyuki Imaishi',
    cast: ['KENN', 'Aoi Yuuki', 'Hiroki Touchi'],
    genres: ['Cyberpunk', 'Action', 'Drama'],
    synopsis:
      'A street kid trying to survive in a technology and body modification-obsessed city of the future becomes an edgerunner.',
    relatedIds: ['m-5'],
    posterUrl: '',
  },
  {
    id: 'm-4',
    title: 'Project Hail Mary',
    category: 'books',
    year: 2021,
    duration: '30 Chapters',
    ageRating: 'Novel',
    score: 9.0,
    userRating: 9,
    status: 'in_progress',
    progress: { current: 22, total: 30, unit: 'ch.' },
    shelves: ['shelf-scifi'],
    hidden: false,
    pauseReason: '',
    director: 'Andy Weir',
    cast: ['Ryland Grace', 'Rocky', 'Eva Stratt'],
    genres: ['Hard Sci-Fi', 'Space', 'Survival'],
    synopsis:
      'Ryland Grace wakes up from a coma on a spaceship light-years from Earth with no memory and a mission to save humanity.',
    relatedIds: [],
    posterUrl: '',
  },
  {
    id: 'm-5',
    title: 'Cyberpunk 2077',
    category: 'games',
    year: 2020,
    duration: 'Open World RPG',
    ageRating: 'M',
    score: 8.9,
    userRating: 9,
    status: 'on_hold',
    progress: { current: 68, total: null, unit: 'hr.' },
    shelves: ['shelf-weekend'],
    hidden: false,
    pauseReason:
      'Glitchy section, waiting for weekend to start Phantom Liberty DLC',
    director: 'CD Projekt Red',
    cast: ['Keanu Reeves', 'Idris Elba', 'Cherami Leigh'],
    genres: ['RPG', 'Cyberpunk', 'Open World'],
    synopsis:
      'An open-world, action-adventure RPG set in the megalopolis of Night City, where you play as a cyberpunk mercenary.',
    relatedIds: ['m-3'],
    posterUrl: '',
  },
  {
    id: 'm-6',
    title: 'Blade Runner 2049',
    category: 'movies',
    year: 2017,
    duration: '2h 44m',
    ageRating: 'R',
    score: 8.4,
    userRating: null,
    status: 'recommended',
    progress: { current: 0, total: 164, unit: 'min.' },
    shelves: [],
    hidden: false,
    pauseReason: '',
    director: 'Denis Villeneuve',
    cast: ['Ryan Gosling', 'Harrison Ford', 'Ana de Armas'],
    genres: ['Sci-Fi', 'Neo-Noir', 'Mystery'],
    synopsis:
      'Young Blade Runner K’s discovery of a long-buried secret leads him to track down former Blade Runner Rick Deckard.',
    relatedIds: [],
    posterUrl: '',
  },
  {
    id: 'm-7',
    title: 'The Last of Us',
    category: 'series',
    year: 2023,
    duration: '1 Season',
    ageRating: 'TV-MA',
    score: 8.8,
    userRating: null,
    status: 'recommended',
    progress: {
      season: 1,
      episode: 1,
      current: 0,
      total: 9,
      unit: 'ep.',
      episodesPerSeason: [9],
    },
    shelves: [],
    hidden: false,
    pauseReason: '',
    director: 'Craig Mazin',
    cast: ['Pedro Pascal', 'Bella Ramsey', 'Gabriel Luna'],
    genres: ['Drama', 'Post-Apocalyptic', 'Thriller'],
    synopsis:
      'After a global pandemic destroys civilization, a hardened survivor takes charge of a 14-year-old girl.',
    relatedIds: [],
    posterUrl: '',
  },
  {
    id: 'm-8',
    title: 'Attack on Titan',
    category: 'anime',
    year: 2013,
    duration: '4 Seasons',
    ageRating: 'TV-MA',
    score: 9.1,
    userRating: 10,
    status: 'in_progress',
    progress: {
      season: 4,
      episode: 8,
      current: 67,
      total: 89,
      unit: 'ep.',
      episodesPerSeason: [25, 12, 22, 30],
    },
    shelves: [],
    hidden: false,
    pauseReason: '',
    director: 'Tetsuro Araki',
    cast: ['Yuki Kaji', 'Yui Ishikawa', 'Marina Inoue'],
    genres: ['Dark Fantasy', 'Action', 'Drama'],
    synopsis:
      'After his hometown is destroyed, young Eren Yeager vows to cleanse the earth of the giant humanoid Titans.',
    relatedIds: [],
    posterUrl: '',
  },
  {
    id: 'm-9',
    title: 'The Three-Body Problem',
    category: 'books',
    year: 2008,
    duration: '35 Chapters',
    ageRating: 'Novel',
    score: 8.7,
    userRating: null,
    status: 'planning',
    progress: { current: 0, total: 35, unit: 'ch.' },
    shelves: ['shelf-scifi'],
    hidden: false,
    pauseReason: '',
    director: 'Cixin Liu',
    cast: ['Wang Miao', 'Ye Wenjie', 'Shi Qiang'],
    genres: ['Hard Sci-Fi', 'First Contact', 'Mystery'],
    synopsis:
      'A secret military project sends signals into space to establish contact with aliens on the brink of destruction.',
    relatedIds: [],
    posterUrl: '',
  },
  {
    id: 'm-10',
    title: 'The Witcher 3: Wild Hunt',
    category: 'games',
    year: 2015,
    duration: 'Action RPG',
    ageRating: 'M',
    score: 9.4,
    userRating: 10,
    status: 'in_progress',
    progress: { current: 114, total: null, unit: 'hr.' },
    shelves: ['shelf-favorites'],
    hidden: false,
    pauseReason: '',
    director: 'CD Projekt Red',
    cast: ['Doug Cockle', 'Denise Gough', 'Jo Wyatt'],
    genres: ['RPG', 'Dark Fantasy', 'Open World'],
    synopsis:
      'You are Geralt of Rivia, mercenary monster slayer, searching for Ciri — the Child of Prophecy.',
    relatedIds: [],
    posterUrl: '',
  },
  {
    id: 'm-11',
    title: 'Dune (Novel)',
    category: 'books',
    year: 1965,
    duration: '48 Chapters',
    ageRating: 'Classic',
    score: 9.2,
    userRating: 10,
    status: 'completed',
    progress: { current: 48, total: 48, unit: 'ch.' },
    shelves: ['shelf-scifi', 'shelf-favorites'],
    hidden: false,
    pauseReason: '',
    director: 'Frank Herbert',
    cast: ['Paul Atreides', 'Lady Jessica', 'Duke Leto'],
    genres: ['Sci-Fi', 'Classic', 'Politics'],
    synopsis:
      'Set on the desert planet Arrakis, Dune tells the story of young Paul Atreides, heir to a noble family ruling an inhospitable world.',
    relatedIds: ['m-1'],
    posterUrl: '',
  },
  {
    id: 'm-12',
    title: 'Interstellar',
    category: 'movies',
    year: 2014,
    duration: '2h 49m',
    ageRating: 'PG-13',
    score: 8.7,
    userRating: 10,
    status: 'completed',
    progress: { current: 169, total: 169, unit: 'min.' },
    shelves: ['shelf-scifi', 'shelf-favorites'],
    hidden: false,
    pauseReason: '',
    director: 'Christopher Nolan',
    cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'],
    genres: ['Sci-Fi', 'Drama', 'Space'],
    synopsis:
      'When Earth becomes uninhabitable in the future, a farmer and ex-NASA pilot is tasked to pilot a spacecraft through a wormhole.',
    relatedIds: [],
    posterUrl: '',
  },
  {
    id: 'm-13',
    title: 'Dark',
    category: 'series',
    year: 2017,
    duration: '3 Seasons',
    ageRating: 'TV-MA',
    score: 8.8,
    userRating: 9,
    status: 'planning',
    progress: {
      season: 1,
      episode: 1,
      current: 0,
      total: 26,
      unit: 'ep.',
      episodesPerSeason: [10, 8, 8],
    },
    shelves: ['shelf-scifi'],
    hidden: false,
    pauseReason: '',
    director: 'Baran bo Odar',
    cast: ['Louis Hofmann', 'Lisa Vicari', 'Andreas Pietschmann'],
    genres: ['Sci-Fi', 'Mystery', 'Thriller'],
    synopsis:
      'A family saga with a supernatural twist, set in a German town where the disappearance of two young children exposes double lives.',
    relatedIds: [],
    posterUrl: '',
  },
  {
    id: 'm-14',
    title: 'Steins;Gate',
    category: 'anime',
    year: 2011,
    duration: '1 Season',
    ageRating: 'TV-14',
    score: 9.1,
    userRating: 10,
    status: 'completed',
    progress: {
      season: 1,
      episode: 24,
      current: 24,
      total: 24,
      unit: 'ep.',
      episodesPerSeason: [24],
    },
    shelves: ['shelf-scifi', 'shelf-favorites'],
    hidden: false,
    pauseReason: '',
    director: 'Hiroshi Hamasaki',
    cast: ['Mamoru Miyano', 'Asami Imai', 'Kana Hanazawa'],
    genres: ['Sci-Fi', 'Thriller', 'Time Travel'],
    synopsis:
      'After discovering time travel, a university student and his colleagues must use their knowledge to stop an evil organization.',
    relatedIds: [],
    posterUrl: '',
  },
  {
    id: 'm-15',
    title: 'Elden Ring',
    category: 'games',
    year: 2022,
    duration: 'Action RPG',
    ageRating: 'M',
    score: 9.5,
    userRating: null,
    status: 'planning',
    progress: { current: 0, total: null, unit: 'hr.' },
    shelves: ['shelf-weekend'],
    hidden: false,
    pauseReason: '',
    director: 'FromSoftware',
    cast: ['Melina', 'Ranni the Witch', 'Blaidd'],
    genres: ['Action RPG', 'Dark Fantasy', 'Open World'],
    synopsis:
      'Rise, Tarnished, and be guided by grace to brandish the power of the Elden Ring and become an Elden Lord in the Lands Between.',
    relatedIds: [],
    posterUrl: '',
  },
];

export const INITIAL_MEDIA = RAW_MEDIA.map((item) => ({
  ...item,
  poster: item.posterUrl || generatePosterUrl(item.title, item.category),
}));

export const POPULAR_LISTS = [
  {
    id: 'plist-1',
    category: 'movies',
    title: 'Modern Atmospheric Sci-Fi',
    curator: 'Alex Mercer',
    saves: 148,
    mediaIds: ['m-1', 'm-6', 'm-12'],
  },
  {
    id: 'plist-2',
    category: 'movies',
    title: 'Villeneuve Visuals',
    curator: 'Elena Rostova',
    saves: 94,
    mediaIds: ['m-1', 'm-6', 'm-12'],
  },
  {
    id: 'plist-3',
    category: 'series',
    title: 'Mind-Bending Mystery Box',
    curator: 'Marcus Vance',
    saves: 112,
    mediaIds: ['m-2', 'm-13', 'm-7'],
  },
  {
    id: 'plist-4',
    category: 'anime',
    title: 'High-Stakes Sci-Fi & Dark Fantasy',
    curator: 'Elena Rostova',
    saves: 174,
    mediaIds: ['m-3', 'm-8', 'm-14'],
  },
  {
    id: 'plist-5',
    category: 'books',
    title: 'Essential Hard Sci-Fi',
    curator: 'Marcus Vance',
    saves: 135,
    mediaIds: ['m-4', 'm-9', 'm-11'],
  },
  {
    id: 'plist-6',
    category: 'games',
    title: '100+ Hour Open-World Epics',
    curator: 'Alex Mercer',
    saves: 203,
    mediaIds: ['m-5', 'm-10', 'm-15'],
  },
];

export const COMMUNITY_POSTS = [
  {
    id: 'post-1',
    author: 'Alex Mercer',
    avatarInitials: 'AM',
    tasteMatch: 92,
    mediaId: 'm-1',
    mediaTitle: 'Dune: Part Two',
    category: 'movies',
    statusLabel: 'Completed • 10/10',
    createdAt: '2h ago',
    text: 'The sound design during the sandworm sequence genuinely rattled my desk. Denis Villeneuve paced the political tension with surgical precision.',
    spoiler:
      'Paul drinking the Water of Life and embracing his Harkonnen lineage completely shifts the tone of the final act.',
    likes: 24,
    likedByMe: false,
    replies: [
      {
        id: 'rep-1',
        author: 'Sarah Chen',
        time: '1h ago',
        text: 'Absolutely! The black-and-white Giedi Prime arena sequence is pure cinema.',
      },
    ],
  },
  {
    id: 'post-2',
    author: 'Elena Rostova',
    avatarInitials: 'ER',
    tasteMatch: 85,
    mediaId: 'm-6',
    mediaTitle: 'Blade Runner 2049',
    category: 'movies',
    statusLabel: 'Completed • 9/10',
    createdAt: '5h ago',
    text: 'Every single frame looks like an oil painting. If you enjoyed Dune and slow-burn neo-noir mysteries, do not skip this one.',
    spoiler: '',
    likes: 19,
    likedByMe: false,
    replies: [],
  },
  {
    id: 'post-3',
    author: 'Marcus Vance',
    avatarInitials: 'MV',
    tasteMatch: 89,
    mediaId: 'm-4',
    mediaTitle: 'Project Hail Mary',
    category: 'books',
    statusLabel: 'In Progress • Ch. 22/30',
    createdAt: '1d ago',
    text: 'Chapter 16 completely recontextualizes the entire mission. Easily the best hard sci-fi page-turner since The Martian.',
    spoiler:
      'Rocky communicating through musical chords is one of the smartest first-contact concepts in modern sci-fi.',
    likes: 31,
    likedByMe: false,
    replies: [],
  },
];

export const TASTE_TWINS = [
  { id: 'twin-1', name: 'Alex Mercer', initials: 'AM', match: 92 },
  { id: 'twin-2', name: 'Marcus Vance', initials: 'MV', match: 89 },
  { id: 'twin-3', name: 'Elena Rostova', initials: 'ER', match: 85 },
];

function cloneMediaList(list) {
  return list.map((item) => ({
    ...item,
    shelves: [...(item.shelves || [])],
    cast: [...(item.cast || [])],
    genres: [...(item.genres || [])],
    relatedIds: [...(item.relatedIds || [])],
    progress: {
      ...item.progress,
      ...(item.progress.episodesPerSeason
        ? { episodesPerSeason: [...item.progress.episodesPerSeason] }
        : {}),
    },
  }));
}

export function buildCleanCatalogMedia() {
  return cloneMediaList(INITIAL_MEDIA).map((item) => ({
    ...item,
    status: 'recommended',
    userRating: null,
    shelves: [],
    hidden: false,
    pauseReason: '',
    progress: {
      ...item.progress,
      current: 0,
      ...(item.progress.season ? { season: 1, episode: 1 } : {}),
    },
  }));
}

export function getPresetLibraryForUser(userId) {
  if (userId === 'usr-1') {
    return {
      shelves: INITIAL_SHELVES.map((s) => ({ ...s })),
      media: cloneMediaList(INITIAL_MEDIA),
    };
  }

  if (userId === 'usr-2') {
    return {
      shelves: [
        {
          id: 'shelf-alex-1',
          name: 'Villeneuve Filmography',
          color: '#6366f1',
        },
        { id: 'shelf-alex-2', name: '100+ Hour RPGs', color: '#10b981' },
      ],
      media: buildCleanCatalogMedia().map((item) => {
        if (item.id === 'm-1') {
          return {
            ...item,
            status: 'completed',
            userRating: 10,
            shelves: ['shelf-alex-1'],
            progress: { ...item.progress, current: 166 },
          };
        }
        if (item.id === 'm-12') {
          return {
            ...item,
            status: 'completed',
            userRating: 9,
            shelves: ['shelf-alex-1'],
            progress: { ...item.progress, current: 169 },
          };
        }
        if (item.id === 'm-10') {
          return {
            ...item,
            status: 'in_progress',
            userRating: 10,
            shelves: ['shelf-alex-2'],
            progress: { ...item.progress, current: 142 },
          };
        }
        if (item.id === 'm-15') {
          return {
            ...item,
            status: 'in_progress',
            userRating: 9,
            shelves: ['shelf-alex-2'],
            progress: { ...item.progress, current: 84 },
          };
        }
        return item;
      }),
    };
  }

  if (userId === 'usr-3') {
    return {
      shelves: [
        { id: 'shelf-elena-1', name: 'Neon & Neo-Noir', color: '#ec4899' },
        { id: 'shelf-elena-2', name: 'Top Anime Picks', color: '#06b6d4' },
      ],
      media: buildCleanCatalogMedia().map((item) => {
        if (item.id === 'm-6') {
          return {
            ...item,
            status: 'completed',
            userRating: 9,
            shelves: ['shelf-elena-1'],
            progress: { ...item.progress, current: 164 },
          };
        }
        if (item.id === 'm-3') {
          return {
            ...item,
            status: 'completed',
            userRating: 10,
            shelves: ['shelf-elena-1', 'shelf-elena-2'],
            progress: { ...item.progress, season: 1, episode: 10, current: 10 },
          };
        }
        if (item.id === 'm-14') {
          return {
            ...item,
            status: 'completed',
            userRating: 10,
            shelves: ['shelf-elena-2'],
            progress: { ...item.progress, season: 1, episode: 24, current: 24 },
          };
        }
        if (item.id === 'm-13') {
          return {
            ...item,
            status: 'in_progress',
            userRating: 9,
            shelves: ['shelf-elena-1'],
            progress: { ...item.progress, season: 2, episode: 4, current: 14 },
          };
        }
        return item;
      }),
    };
  }

  return {
    shelves: [],
    media: buildCleanCatalogMedia(),
  };
}
