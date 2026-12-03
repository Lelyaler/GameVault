import { describe, expect, it } from 'vitest';
import { extractTopGenres, filterGames } from './gameFilters.js';

const SAMPLE = [
  { id: 1, name: 'The Witcher 3: Wild Hunt', genres: [{ name: 'RPG' }, { name: 'Action' }], description_raw: 'Open world fantasy' },
  { id: 2, name: 'Cyberpunk 2077', genres: [{ name: 'RPG' }, { name: 'Shooter' }], description_raw: 'Night City' },
  { id: 3, name: 'Hollow Knight', genres: [{ name: 'Indie' }, { name: 'Adventure' }], description_raw: 'Metroidvania' },
];

describe('GameVault filters', () => {
  it('filters by genre and search query', () => {
    const rpgs = filterGames(SAMPLE, { genre: 'RPG' });
    expect(rpgs).toHaveLength(2);

    const witcher = filterGames(SAMPLE, { query: 'witcher' });
    expect(witcher).toHaveLength(1);
    expect(witcher[0].id).toBe(1);
  });

  it('filters by backlog status', () => {
    const backlog = { '2': 'PLAYING', '3': 'COMPLETED' };
    const playing = filterGames(SAMPLE, { statusTab: 'PLAYING', backlog });
    expect(playing).toHaveLength(1);
    expect(playing[0].name).toBe('Cyberpunk 2077');
  });

  it('extracts top genres sorted by frequency', () => {
    const top = extractTopGenres(SAMPLE, 2);
    expect(top[0]).toBe('RPG');
  });
});
