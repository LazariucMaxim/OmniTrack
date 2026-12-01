const CATEGORY_THEMES = {
  movies: { bg1: '#1e1b4b', bg2: '#4338ca', accent: '#f59e0b', tag: 'MOVIE' },
  series: {
    bg1: '#0f172a',
    bg2: '#0284c7',
    accent: '#38bdf8',
    tag: 'TV SERIES',
  },
  anime: { bg1: '#3b0764', bg2: '#9333ea', accent: '#f472b6', tag: 'ANIME' },
  books: { bg1: '#064e3b', bg2: '#059669', accent: '#34d399', tag: 'BOOK' },
  games: {
    bg1: '#3f1d2e',
    bg2: '#e11d48',
    accent: '#fb7185',
    tag: 'VIDEO GAME',
  },
};

function escapeXml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function generatePosterUrl(title, category = 'movies') {
  const theme = CATEGORY_THEMES[category] || CATEGORY_THEMES.movies;
  const cleanTitle = String(title).trim();

  // Split title into up to 2 clean lines for better card typography
  const words = cleanTitle.split(/\s+/);
  let line1 = '';
  let line2 = '';

  for (const word of words) {
    if ((line1 + ' ' + word).trim().length <= 16 && !line2) {
      line1 = (line1 + ' ' + word).trim();
    } else if ((line2 + ' ' + word).trim().length <= 18) {
      line2 = (line2 + ' ' + word).trim();
    } else {
      line2 = line2.slice(0, 15) + '...';
      break;
    }
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="300" height="440" viewBox="0 0 300 440">
      <defs>
        <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${theme.bg1}" />
          <stop offset="100%" stop-color="${theme.bg2}" />
        </linearGradient>
      </defs>
      <rect width="300" height="440" fill="url(#grad)" />
      <circle cx="245" cy="75" r="95" fill="${theme.accent}" fill-opacity="0.18" />
      <circle cx="45" cy="365" r="115" fill="#000000" fill-opacity="0.32" />
      <rect x="24" y="26" width="48" height="4" rx="2" fill="${theme.accent}" />
      <text x="24" y="${line2 ? '348' : '376'}" fill="#ffffff" font-family="Inter, system-ui, sans-serif" font-size="22" font-weight="700">
        ${escapeXml(line1)}
      </text>
      ${
        line2
          ? `<text x="24" y="376" fill="#ffffff" font-family="Inter, system-ui, sans-serif" font-size="22" font-weight="700">${escapeXml(line2)}</text>`
          : ''
      }
      <text x="24" y="406" fill="#cbd5e1" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600" letter-spacing="2">
        ${theme.tag}
      </text>
    </svg>
  `.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
