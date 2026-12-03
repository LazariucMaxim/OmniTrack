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

export function isInPersonalLibrary(item) {
  return Boolean(item) && !item.hidden && item.status !== 'recommended';
}

export const INITIAL_SHELVES = [
  { id: 'shelf-scifi', name: 'Sci-Fi Masterpieces', color: '#6366f1' },
  { id: 'shelf-weekend', name: 'Weekend Queue', color: '#10b981' },
  { id: 'shelf-favorites', name: 'All-Time 10/10', color: '#f59e0b' },
];

export const PUBLIC_USERS = [
  {
    id: 'usr-1',
    name: 'Maxim Lazariuc',
    handle: '@mlazariuc',
    email: 'maxim@omnitrack.app',
    initials: 'ML',
    bio: 'Sci-Fi & RPG completionist',
    tasteMatch: 100,
  },
  {
    id: 'usr-2',
    name: 'Alex Mercer',
    handle: '@amercer',
    email: 'alex@omnitrack.app',
    initials: 'AM',
    bio: 'Cinema & Hard Sci-Fi enthusiast • Sound design nerd',
    tasteMatch: 92,
  },
  {
    id: 'usr-3',
    name: 'Elena Rostova',
    handle: '@erostova',
    email: 'elena@omnitrack.app',
    initials: 'ER',
    bio: 'Neo-noir movies, mystery series & top-tier anime curator',
    tasteMatch: 85,
  },
  {
    id: 'usr-4',
    name: 'Marcus Vance',
    handle: '@mvance',
    email: 'marcus@omnitrack.app',
    initials: 'MV',
    bio: 'Hard Sci-Fi reader & puzzle-box TV theorist',
    tasteMatch: 89,
  },
  {
    id: 'usr-5',
    name: 'Sarah Chen',
    handle: '@schen',
    email: 'sarah@omnitrack.app',
    initials: 'SC',
    bio: 'IMAX regular & cyberpunk worldbuilding fan',
    tasteMatch: 87,
  },
];

export function findUserByName(name) {
  if (!name) return null;
  const clean = name.trim().toLowerCase();
  return PUBLIC_USERS.find((u) => u.name.toLowerCase() === clean) || null;
}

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
    posterUrl: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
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
    posterUrl: 'https://image.tmdb.org/t/p/w500/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg',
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
    posterUrl: 'https://image.tmdb.org/t/p/w500/7jSWOc6jWSw5hZ78HB8Hw3pJxuk.jpg',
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
    posterUrl: 'https://covers.openlibrary.org/b/isbn/9780593135204-L.jpg',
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
    posterUrl:
      'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1091500/library_600x900.jpg',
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
    posterUrl: 'https://image.tmdb.org/t/p/w500/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg',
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
    posterUrl: 'https://image.tmdb.org/t/p/w500/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg',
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
    posterUrl: 'https://image.tmdb.org/t/p/w500/hTP1DtLGFamjfu8WqjnuQdP1n4i.jpg',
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
    posterUrl: 'https://covers.openlibrary.org/b/isbn/9780765382030-L.jpg',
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
    posterUrl:
      'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/292030/library_600x900.jpg',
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
    posterUrl: 'https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg',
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
    posterUrl: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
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
    posterUrl: 'https://image.tmdb.org/t/p/w500/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg',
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
    posterUrl: 'https://cdn.myanimelist.net/images/anime/5/73199.jpg',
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
    posterUrl:
      'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1245620/library_600x900.jpg',
  },
];

export const INITIAL_MEDIA = RAW_MEDIA.map((item) => {
  const fallbackPoster = generatePosterUrl(item.title, item.category);
  return {
    ...item,
    fallbackPoster,
    poster: item.posterUrl || fallbackPoster,
  };
});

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
    kind: 'review',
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
    id: 'post-3',
    kind: 'review',
    author: 'Marcus Vance',
    avatarInitials: 'MV',
    tasteMatch: 89,
    mediaId: 'm-4',
    mediaTitle: 'Project Hail Mary',
    category: 'books',
    statusLabel: 'In Progress • Ch. 22/30',
    createdAt: '4h ago',
    text: 'Chapter 16 completely recontextualizes the entire mission. Easily the best hard sci-fi page-turner since The Martian.',
    spoiler:
      'Rocky communicating through musical chords is one of the smartest first-contact concepts in modern sci-fi.',
    likes: 31,
    likedByMe: false,
    replies: [],
  },
  {
    id: 'post-4',
    kind: 'review',
    author: 'Sarah Chen',
    avatarInitials: 'SC',
    tasteMatch: 87,
    mediaId: 'm-3',
    mediaTitle: 'Cyberpunk: Edgerunners',
    category: 'anime',
    statusLabel: 'Completed • 10/10',
    createdAt: '5h ago',
    text: 'Ten episodes and not a single wasted minute. Studio Trigger turned Night City into a neon tragedy you cannot stop thinking about.',
    spoiler: '',
    likes: 28,
    likedByMe: false,
    replies: [],
  },
  {
    id: 'post-2',
    kind: 'review',
    author: 'Elena Rostova',
    avatarInitials: 'ER',
    tasteMatch: 85,
    mediaId: 'm-6',
    mediaTitle: 'Blade Runner 2049',
    category: 'movies',
    statusLabel: 'Completed • 9/10',
    createdAt: '7h ago',
    text: 'Every single frame looks like an oil painting. If you enjoyed Dune and slow-burn neo-noir mysteries, do not skip this one.',
    spoiler: '',
    likes: 19,
    likedByMe: false,
    replies: [],
  },
  {
    id: 'disc-1',
    kind: 'discussion',
    tag: 'Theory',
    topicTitle: 'Severance S2 Theories: What is Cold Harbor actually refining?',
    author: 'Marcus Vance',
    avatarInitials: 'MV',
    tasteMatch: 89,
    mediaId: 'm-2',
    mediaTitle: 'Severance',
    category: 'series',
    statusLabel: 'Episode Theory Thread',
    createdAt: '3h ago',
    text: 'Notice how every MDR file name corresponds to a real-world reservoir or dam. Are they partitioning memories around specific emotional trauma events?',
    spoiler:
      'Ms. Casey / Gemma appearing on the Cold Harbor screen confirms MDR is directly mapping neural severance barriers for test subjects.',
    likes: 42,
    likedByMe: false,
    replies: [
      {
        id: 'rep-d1',
        author: 'Elena Rostova',
        time: '2h ago',
        text: 'The four tempers (Woe, Frolic, Dread, Malice) literally map to emotional suppression thresholds.',
      },
      {
        id: 'rep-d2',
        author: 'Alex Mercer',
        time: '1h ago',
        text: 'And notice the goat department — Lumon is testing behavioral conditioning before human trials.',
      },
    ],
  },
  {
    id: 'disc-2',
    kind: 'discussion',
    tag: 'Debate',
    topicTitle:
      'Phantom Liberty: Play mid-story or after finishing Cyberpunk 2077?',
    author: 'Alex Mercer',
    avatarInitials: 'AM',
    tasteMatch: 92,
    mediaId: 'm-5',
    mediaTitle: 'Cyberpunk 2077',
    category: 'games',
    statusLabel: 'Gameplay Debate',
    createdAt: '6h ago',
    text: 'Starting Dogtown right after the Voodoo Boys questline makes Johnny Silverhand’s dialogue flow much better, though the tonal shift is massive. How did you play it?',
    spoiler: '',
    likes: 27,
    likedByMe: false,
    replies: [
      {
        id: 'rep-d3',
        author: 'Sarah Chen',
        time: '4h ago',
        text: 'Mid-Act 2 is peak pacing — unlocking Relic perks early transforms netrunner and blade builds.',
      },
    ],
  },
  {
    id: 'disc-3',
    kind: 'discussion',
    tag: 'Recommendation',
    topicTitle:
      'Best slow-burn sci-fi after finishing Dune & Blade Runner 2049?',
    author: 'Elena Rostova',
    avatarInitials: 'ER',
    tasteMatch: 85,
    mediaId: 'm-12',
    mediaTitle: 'Interstellar',
    category: 'movies',
    statusLabel: 'Looking for Recs',
    createdAt: '1d ago',
    text: 'Craving atmospheric sci-fi with practical weight, huge scale, and zero Marvel-style quips. Drops your top 10/10 picks below!',
    spoiler: '',
    likes: 35,
    likedByMe: false,
    replies: [
      {
        id: 'rep-d4',
        author: 'Marcus Vance',
        time: '20h ago',
        text: 'Arrival (2016) and Dark on Netflix — both treat time and perception with total seriousness.',
      },
    ],
  },
];

const TASTE_PROFILES_BY_USER = {
  'usr-1': {
    twins: [
      { id: 'twin-2', userId: 'usr-2', name: 'Alex Mercer', initials: 'AM', match: 92 },
      { id: 'twin-4', userId: 'usr-4', name: 'Marcus Vance', initials: 'MV', match: 89 },
      { id: 'twin-5', userId: 'usr-5', name: 'Sarah Chen', initials: 'SC', match: 87 },
    ],
    sharedTens: ['Dune: Part Two', 'The Witcher 3: Wild Hunt', 'Dune (Novel)'],
  },
  'usr-2': {
    twins: [
      { id: 'twin-5', userId: 'usr-5', name: 'Sarah Chen', initials: 'SC', match: 94 },
      { id: 'twin-1', userId: 'usr-1', name: 'Maxim Lazariuc', initials: 'ML', match: 92 },
      { id: 'twin-3', userId: 'usr-3', name: 'Elena Rostova', initials: 'ER', match: 88 },
    ],
    sharedTens: ['Dune: Part Two', 'The Witcher 3: Wild Hunt', 'Blade Runner 2049'],
  },
  'usr-3': {
    twins: [
      { id: 'twin-2', userId: 'usr-2', name: 'Alex Mercer', initials: 'AM', match: 88 },
      { id: 'twin-4', userId: 'usr-4', name: 'Marcus Vance', initials: 'MV', match: 86 },
      { id: 'twin-1', userId: 'usr-1', name: 'Maxim Lazariuc', initials: 'ML', match: 85 },
    ],
    sharedTens: ['Cyberpunk: Edgerunners', 'Steins;Gate', 'Severance'],
  },
  'usr-4': {
    twins: [
      { id: 'twin-1', userId: 'usr-1', name: 'Maxim Lazariuc', initials: 'ML', match: 89 },
      { id: 'twin-3', userId: 'usr-3', name: 'Elena Rostova', initials: 'ER', match: 86 },
      { id: 'twin-2', userId: 'usr-2', name: 'Alex Mercer', initials: 'AM', match: 84 },
    ],
    sharedTens: ['Dune (Novel)', 'Severance', 'Project Hail Mary'],
  },
  'usr-5': {
    twins: [
      { id: 'twin-2', userId: 'usr-2', name: 'Alex Mercer', initials: 'AM', match: 94 },
      { id: 'twin-1', userId: 'usr-1', name: 'Maxim Lazariuc', initials: 'ML', match: 87 },
      { id: 'twin-3', userId: 'usr-3', name: 'Elena Rostova', initials: 'ER', match: 83 },
    ],
    sharedTens: ['Dune: Part Two', 'Interstellar', 'Cyberpunk: Edgerunners'],
  },
};

export function getTasteTwinsForUser(user) {
  if (!user) {
    return {
      isGuest: true,
      twins: [
        {
          id: 'guest-twin-1',
          userId: 'usr-3',
          name: 'Elena Rostova',
          initials: 'ER',
          match: 85,
        },
        {
          id: 'guest-twin-2',
          userId: 'usr-4',
          name: 'Marcus Vance',
          initials: 'MV',
          match: 82,
        },
        {
          id: 'guest-twin-3',
          userId: 'usr-2',
          name: 'Alex Mercer',
          initials: 'AM',
          match: 79,
        },
      ],
      sharedTens: ['Blade Runner 2049', 'Interstellar', 'Steins;Gate'],
    };
  }

  const preset = TASTE_PROFILES_BY_USER[user.id];
  if (preset) {
    return {
      isGuest: false,
      twins: preset.twins.filter((t) => t.userId !== user.id),
      sharedTens: preset.sharedTens,
    };
  }

  const fallbackTwins = PUBLIC_USERS.filter((u) => u.id !== user.id)
    .slice(0, 3)
    .map((u, idx) => ({
      id: `twin-${u.id}`,
      userId: u.id,
      name: u.name,
      initials: u.initials,
      match: 90 - idx * 4,
    }));

  return {
    isGuest: false,
    twins: fallbackTwins,
    sharedTens: ['Dune: Part Two', 'Severance', 'Project Hail Mary'],
  };
}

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

  if (userId === 'usr-4') {
    return {
      shelves: [
        {
          id: 'shelf-marcus-1',
          name: 'Essential Hard Sci-Fi',
          color: '#6366f1',
        },
        { id: 'shelf-marcus-2', name: 'Mystery Box TV', color: '#f59e0b' },
      ],
      media: buildCleanCatalogMedia().map((item) => {
        if (item.id === 'm-4') {
          return {
            ...item,
            status: 'in_progress',
            userRating: 9,
            shelves: ['shelf-marcus-1'],
            progress: { ...item.progress, current: 22 },
          };
        }
        if (item.id === 'm-9') {
          return {
            ...item,
            status: 'completed',
            userRating: 9,
            shelves: ['shelf-marcus-1'],
            progress: { ...item.progress, current: 35 },
          };
        }
        if (item.id === 'm-11') {
          return {
            ...item,
            status: 'completed',
            userRating: 10,
            shelves: ['shelf-marcus-1'],
            progress: { ...item.progress, current: 48 },
          };
        }
        if (item.id === 'm-2') {
          return {
            ...item,
            status: 'in_progress',
            userRating: 10,
            shelves: ['shelf-marcus-2'],
            progress: { ...item.progress, season: 2, episode: 3, current: 12 },
          };
        }
        if (item.id === 'm-13') {
          return {
            ...item,
            status: 'completed',
            userRating: 9,
            shelves: ['shelf-marcus-2'],
            progress: { ...item.progress, season: 3, episode: 8, current: 26 },
          };
        }
        return item;
      }),
    };
  }

  if (userId === 'usr-5') {
    return {
      shelves: [
        { id: 'shelf-sarah-1', name: 'IMAX Spectacles', color: '#06b6d4' },
      ],
      media: buildCleanCatalogMedia().map((item) => {
        if (item.id === 'm-1') {
          return {
            ...item,
            status: 'completed',
            userRating: 10,
            shelves: ['shelf-sarah-1'],
            progress: { ...item.progress, current: 166 },
          };
        }
        if (item.id === 'm-12') {
          return {
            ...item,
            status: 'completed',
            userRating: 10,
            shelves: ['shelf-sarah-1'],
            progress: { ...item.progress, current: 169 },
          };
        }
        if (item.id === 'm-5') {
          return {
            ...item,
            status: 'in_progress',
            userRating: 9,
            shelves: [],
            progress: { ...item.progress, current: 45 },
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