import './index.css';
import gamesData from './data/games.json';
import { extractTopGenres, filterGames } from './utils/gameFilters.js';

const root = document.getElementById('root');
const games = Array.isArray(gamesData) ? gamesData : [];
const genres = extractTopGenres(games, 6);

let selectedId = games[0]?.id ?? null;
let activeGenre = 'ALL';
let statusTab = 'ALL';
let searchQuery = '';
let modalGameId = null;

let backlog = {};
try {
  backlog = JSON.parse(localStorage.getItem('gamevault_backlog_v1') || '{}');
} catch {
  backlog = {};
}

function saveBacklog() {
  localStorage.setItem('gamevault_backlog_v1', JSON.stringify(backlog));
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function resolveMedia(url) {
  if (!url) return '';
  if (url.startsWith('./') || url.startsWith('/')) {
    return url.replace(/^\//, './');
  }
  return url;
}

function statusBadgeLabel(status) {
  if (status === 'PLAYING') return 'Играю';
  if (status === 'BACKLOG') return 'В бэклоге';
  if (status === 'COMPLETED') return 'Пройдено';
  return 'Добавить в бэклог';
}

function render() {
  const filtered = filterGames(games, {
    genre: activeGenre,
    query: searchQuery,
    statusTab,
    backlog,
  });

  const activeGame =
    filtered.find((g) => g.id === selectedId) || filtered[0] || games[0] || null;
  if (activeGame) selectedId = activeGame.id;

  const backdropSrc = activeGame
    ? resolveMedia(activeGame.backdrop_image || activeGame.background_image)
    : './images/backdrops/witcher-3.webp';

  const activeStatus = activeGame ? backlog[String(activeGame.id)] || 'NONE' : 'NONE';
  const playingCount = Object.values(backlog).filter((v) => v === 'PLAYING').length;
  const backlogCount = Object.values(backlog).filter((v) => v === 'BACKLOG').length;
  const completedCount = Object.values(backlog).filter((v) => v === 'COMPLETED').length;

  root.innerHTML = `
    <div class="relative min-h-screen bg-[#050608] text-zinc-100 flex flex-col overflow-x-hidden">
      <!-- Dynamic PS5 Backdrop -->
      <div class="fixed inset-0 z-0 pointer-events-none">
        ${backdropSrc ? `<img src="${escapeHtml(backdropSrc)}" alt="" class="w-full h-full object-cover object-center brightness-[0.82] contrast-[1.06] transition-opacity duration-500" />` : ''}
        <div class="absolute inset-0 bg-black/35"></div>
        <div class="absolute inset-0 bg-gradient-to-t from-[#050608] via-[#050608]/80 via-50% to-transparent"></div>
        <div class="absolute inset-0 bg-gradient-to-r from-[#050608]/90 via-[#050608]/45 to-transparent sm:w-3/4"></div>
      </div>

      <!-- Header -->
      <header class="sticky top-0 z-30 border-b border-white/10 bg-[#050608]/70 backdrop-blur-md">
        <div class="max-w-[1600px] mx-auto px-4 sm:px-8 h-16 sm:h-20 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#050608] font-black text-sm">GV</span>
            <span class="font-extrabold text-lg sm:text-xl tracking-tight text-white">GameVault</span>
          </div>

          <nav class="flex flex-wrap items-center gap-1.5 sm:gap-2" aria-label="Backlog filter">
            <button type="button" data-status-tab="ALL" class="cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${statusTab === 'ALL' ? 'bg-white text-black' : 'bg-white/10 text-zinc-300 hover:bg-white/20'}">Каталог (${games.length})</button>
            <button type="button" data-status-tab="PLAYING" class="cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${statusTab === 'PLAYING' ? 'bg-white text-black' : 'bg-white/10 text-zinc-300 hover:bg-white/20'}">Играю (${playingCount})</button>
            <button type="button" data-status-tab="BACKLOG" class="cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${statusTab === 'BACKLOG' ? 'bg-white text-black' : 'bg-white/10 text-zinc-300 hover:bg-white/20'}">Бэклог (${backlogCount})</button>
            <button type="button" data-status-tab="COMPLETED" class="cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${statusTab === 'COMPLETED' ? 'bg-white text-black' : 'bg-white/10 text-zinc-300 hover:bg-white/20'}">Пройдено (${completedCount})</button>
          </nav>

          <input
            id="gv-search"
            type="search"
            value="${escapeHtml(searchQuery)}"
            placeholder="Поиск игры..."
            class="w-full sm:w-56 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs sm:text-sm text-white placeholder:text-zinc-400 focus:border-white/50 focus:outline-none"
          />
        </div>
      </header>

      <main class="relative z-10 flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-8 pb-16 flex flex-col justify-between gap-8">
        <!-- Hero Active Game -->
        ${
          activeGame
            ? `
          <section class="pt-6 sm:pt-12 max-w-3xl">
            <div class="flex flex-wrap items-center gap-2 mb-3 text-xs font-semibold text-zinc-300">
              ${activeGame.metacritic ? `<span class="rounded border border-emerald-400/50 bg-emerald-500/15 px-2 py-0.5 text-emerald-300">Metacritic ${activeGame.metacritic}</span>` : ''}
              ${activeGame.rating ? `<span class="rounded bg-white/10 px-2 py-0.5">★ ${activeGame.rating}</span>` : ''}
              ${activeGame.released ? `<span class="rounded bg-white/10 px-2 py-0.5">${escapeHtml(String(activeGame.released).slice(0, 4))}</span>` : ''}
              ${activeGame.playtime ? `<span class="rounded bg-white/10 px-2 py-0.5">~${activeGame.playtime} ч</span>` : ''}
              ${(activeGame.genres || []).slice(0, 3).map((g) => `<span class="rounded bg-white/10 px-2 py-0.5 text-zinc-200">${escapeHtml(g.name || g)}</span>`).join('')}
            </div>

            <h1 class="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight drop-shadow-md">
              ${escapeHtml(activeGame.name)}
            </h1>
            <p class="mt-3 text-sm sm:text-base text-zinc-300 leading-relaxed line-clamp-3 max-w-2xl">
              ${escapeHtml(activeGame.description_raw || '')}
            </p>

            <div class="mt-5 flex flex-wrap items-center gap-3">
              <button type="button" data-open-modal="${activeGame.id}" class="cursor-pointer rounded-full bg-white px-5 py-2.5 text-xs sm:text-sm font-bold text-black hover:bg-zinc-200 transition">
                Подробнее
              </button>
              <button type="button" data-cycle-status="${activeGame.id}" class="cursor-pointer rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/20 transition">
                ${statusBadgeLabel(activeStatus)}
              </button>
            </div>
          </section>`
            : ''
        }

        <!-- Genre Filter + Grid -->
        <section class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap gap-2">
              <button type="button" data-genre="ALL" class="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${activeGenre === 'ALL' ? 'bg-white text-black' : 'bg-white/10 text-zinc-300 hover:bg-white/20'}">Все жанры</button>
              ${genres
                .map(
                  (g) => `<button type="button" data-genre="${escapeHtml(g)}" class="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${activeGenre === g ? 'bg-white text-black' : 'bg-white/10 text-zinc-300 hover:bg-white/20'}">${escapeHtml(g)}</button>`
                )
                .join('')}
            </div>
            <span class="text-xs text-zinc-400">Найдено игр: ${filtered.length}</span>
          </div>

          ${
            filtered.length
              ? `
            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
              ${filtered
                .map((g) => {
                  const isSel = activeGame && g.id === activeGame.id;
                  const st = backlog[String(g.id)];
                  const thumb = resolveMedia(g.background_image || g.backdrop_image);
                  return `
                    <article
                      data-select-game="${g.id}"
                      class="game-card-deferred group relative cursor-pointer overflow-hidden rounded-xl border transition-all ${isSel ? 'border-white ring-2 ring-white/60 scale-[1.02]' : 'border-white/10 hover:border-white/40'} bg-zinc-900/80"
                    >
                      <div class="aspect-[16/10] w-full overflow-hidden bg-zinc-800">
                        ${thumb ? `<img src="${escapeHtml(thumb)}" alt="${escapeHtml(g.name)}" loading="lazy" class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />` : ''}
                      </div>
                      <div class="p-2.5">
                        <div class="flex items-center justify-between gap-1 text-[11px] text-zinc-400 mb-1">
                          <span>${g.released ? escapeHtml(String(g.released).slice(0, 4)) : ''}</span>
                          ${g.metacritic ? `<span class="text-emerald-400 font-semibold">${g.metacritic}</span>` : ''}
                        </div>
                        <h2 class="text-xs sm:text-sm font-bold text-white line-clamp-1">${escapeHtml(g.name)}</h2>
                        ${st ? `<span class="mt-1.5 inline-block rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-200">${statusBadgeLabel(st)}</span>` : ''}
                      </div>
                    </article>`;
                })
                .join('')}
            </div>`
              : `<div class="rounded-xl border border-white/10 bg-white/5 p-8 text-center text-sm text-zinc-400">Ничего не найдено. Попробуйте сбросить фильтры.</div>`
          }
        </section>
      </main>

      ${renderModal()}
    </div>
  `;
}

function renderModal() {
  if (!modalGameId) return '';
  const game = games.find((g) => g.id === modalGameId);
  if (!game) return '';

  const shots = (game.short_screenshots || []).slice(0, 4);
  const platforms = (game.parent_platforms || []).map((p) => p.platform?.name).filter(Boolean).join(', ');

  return `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" data-close-modal="backdrop">
      <div class="relative max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#0e1015] p-5 sm:p-6 shadow-2xl">
        <button type="button" data-close-modal="btn" class="cursor-pointer absolute top-4 right-4 rounded-full bg-white/10 px-3 py-1 text-sm text-white hover:bg-white/20">✕</button>
        <h2 class="text-xl sm:text-2xl font-black text-white pr-8">${escapeHtml(game.name)}</h2>
        <p class="mt-1 text-xs text-zinc-400">${escapeHtml(platforms)}</p>
        <p class="mt-4 text-sm text-zinc-300 leading-relaxed">${escapeHtml(game.description_raw || '')}</p>
        ${
          shots.length
            ? `<div class="mt-4 grid grid-cols-2 gap-2">${shots
                .map((s) => `<img src="${escapeHtml(resolveMedia(s.image))}" alt="" loading="lazy" class="rounded-lg w-full aspect-video object-cover border border-white/10" />`)
                .join('')}</div>`
            : ''
        }
      </div>
    </div>
  `;
}

root.addEventListener('click', (e) => {
  const selectCard = e.target.closest('[data-select-game]');
  if (selectCard) {
    selectedId = Number(selectCard.dataset.selectGame);
    render();
    return;
  }

  const genreBtn = e.target.closest('[data-genre]');
  if (genreBtn) {
    activeGenre = genreBtn.dataset.genre || 'ALL';
    render();
    return;
  }

  const tabBtn = e.target.closest('[data-status-tab]');
  if (tabBtn) {
    statusTab = tabBtn.dataset.statusTab || 'ALL';
    render();
    return;
  }

  const cycleBtn = e.target.closest('[data-cycle-status]');
  if (cycleBtn) {
    const id = String(cycleBtn.dataset.cycleStatus);
    const order = ['NONE', 'PLAYING', 'BACKLOG', 'COMPLETED'];
    const cur = backlog[id] || 'NONE';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    if (next === 'NONE') delete backlog[id];
    else backlog[id] = next;
    saveBacklog();
    render();
    return;
  }

  const modalBtn = e.target.closest('[data-open-modal]');
  if (modalBtn) {
    modalGameId = Number(modalBtn.dataset.openModal);
    render();
    return;
  }

  const closeEl = e.target.closest('[data-close-modal]');
  if (closeEl && (closeEl.dataset.closeModal === 'btn' || e.target === closeEl)) {
    modalGameId = null;
    render();
  }
});

root.addEventListener('input', (e) => {
  if (e.target.id === 'gv-search') {
    searchQuery = e.target.value;
    render();
    const inp = document.getElementById('gv-search');
    if (inp) {
      inp.focus();
      inp.setSelectionRange(searchQuery.length, searchQuery.length);
    }
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalGameId) {
    modalGameId = null;
    render();
  }
});

render();
