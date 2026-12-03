export function filterGames(games, { genre = 'ALL', query = '', statusTab = 'ALL', backlog = {} } = {}) {
  const g = String(genre).toLowerCase().trim();
  const q = String(query).toLowerCase().trim();
  const tab = String(statusTab).toUpperCase().trim();

  return games.filter((game) => {
    if (tab !== 'ALL') {
      const status = backlog[String(game.id)] || 'NONE';
      if (status !== tab) {
        return false;
      }
    }

    if (g !== '' && g !== 'all') {
      const genres = (game.genres || []).map((item) => String(item.name || item).toLowerCase());
      if (!genres.some((name) => name.includes(g))) {
        return false;
      }
    }

    if (q !== '') {
      const hay = `${game.name || ''} ${game.description_raw || ''}`.toLowerCase();
      if (!hay.includes(q)) {
        return false;
      }
    }

    return true;
  });
}

export function extractTopGenres(games, limit = 6) {
  const counts = new Map();
  games.forEach((game) => {
    (game.genres || []).forEach((g) => {
      const name = String(g.name || g).trim();
      if (!name) return;
      counts.set(name, (counts.get(name) || 0) + 1);
    });
  });

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name]) => name);
}
