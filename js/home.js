/**
 * PlayMiniHub - Homepage Catalog Controller
 * Pure ES6+ Vanilla JavaScript
 */

const GAMES_DATA = [
  {
    id: 'snake',
    title: 'Snake Retro',
    category: 'Arcade',
    tags: ['snake', 'arcade', 'retro', 'canvas', 'classic', 'reflexes'],
    description: 'Slither through the neon grid, consume glowing food orbs, and test your precision reflexes without crashing.',
    url: 'games/snake.html',
    badge: 'HOT',
    badgeClass: 'badge-hot',
    storageKey: 'pmh_snake_highscore',
    scoreUnit: 'pts',
    isFeatured: true,
    isPopular: true,
    isRecent: true,
    svgArt: `
      <svg class="card-svg-art" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="80" height="80" rx="16" fill="#0c1322"/>
        <!-- Grid lines -->
        <path d="M20 10v60M40 10v60M60 10v60M10 20h60M10 40h60M10 60h60" stroke="rgba(255,255,255,0.04)" stroke-width="1.5"/>
        <!-- Snake Body -->
        <rect x="22" y="42" width="16" height="16" rx="4" fill="#00f0ff" opacity="0.4"/>
        <rect x="22" y="24" width="16" height="16" rx="4" fill="#00f0ff" opacity="0.75"/>
        <rect x="40" y="24" width="16" height="16" rx="4" fill="#00f0ff" filter="drop-shadow(0 0 6px #00f0ff)"/>
        <!-- Eyes -->
        <circle cx="50" cy="28" r="2" fill="#0b0f19"/>
        <circle cx="50" cy="34" r="2" fill="#0b0f19"/>
        <!-- Glowing Apple/Food -->
        <circle cx="58" cy="52" r="7" fill="#ef4444" filter="drop-shadow(0 0 8px #ef4444)"/>
        <path d="M58 45 C58 42 61 40 63 41" stroke="#22c55e" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `
  },
  {
    id: 'tictactoe',
    title: 'Tic Tac Toe AI',
    category: 'Strategy',
    tags: ['tictactoe', 'strategy', 'ai', 'minimax', 'puzzle', 'board'],
    description: 'Outmaneuver an adaptive AI across Easy, Medium, and mathematically Unbeatable Minimax difficulties.',
    url: 'games/tictactoe.html',
    badge: 'POPULAR',
    badgeClass: 'badge-featured',
    storageKey: 'pmh_ttt_total_wins',
    scoreUnit: 'wins',
    isFeatured: true,
    isPopular: true,
    isRecent: false,
    svgArt: `
      <svg class="card-svg-art" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="80" height="80" rx="16" fill="#0c1322"/>
        <!-- Grid -->
        <path d="M30 15v50M50 15v50M15 30h50M15 50h50" stroke="rgba(255,255,255,0.15)" stroke-width="2" stroke-linecap="round"/>
        <!-- X Cyan -->
        <path d="M19 19L27 27M27 19L19 27" stroke="#00f0ff" stroke-width="3" stroke-linecap="round" filter="drop-shadow(0 0 6px #00f0ff)"/>
        <!-- O Purple -->
        <circle cx="40" cy="40" r="6" stroke="#a855f7" stroke-width="3" fill="none" filter="drop-shadow(0 0 6px #a855f7)"/>
        <!-- Winning X -->
        <path d="M35 19L45 27M45 19L35 27" stroke="#00f0ff" stroke-width="3" stroke-linecap="round" filter="drop-shadow(0 0 6px #00f0ff)"/>
      </svg>
    `
  },
  {
    id: 'game2048',
    title: '2048 Classic',
    category: 'Puzzle',
    tags: ['2048', 'puzzle', 'math', 'numbers', 'tiles', 'strategy'],
    description: 'Merge matching numbers, trigger cascading chain combos, and strive for the elusive 2048 crown tile.',
    url: 'games/2048.html',
    badge: 'FEATURED',
    badgeClass: 'badge-featured',
    storageKey: 'pmh_2048_best',
    scoreUnit: 'pts',
    isFeatured: true,
    isPopular: true,
    isRecent: true,
    svgArt: `
      <svg class="card-svg-art" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="80" height="80" rx="16" fill="#0c1322"/>
        <rect x="16" y="16" width="22" height="22" rx="5" fill="#1e293b"/>
        <text x="27" y="32" font-size="11" font-weight="800" fill="#94a3b8" text-anchor="middle" font-family="system-ui">2</text>
        <rect x="42" y="16" width="22" height="22" rx="5" fill="#0284c7"/>
        <text x="53" y="32" font-size="11" font-weight="800" fill="#ffffff" text-anchor="middle" font-family="system-ui">8</text>
        <rect x="16" y="42" width="22" height="22" rx="5" fill="#16a34a"/>
        <text x="27" y="58" font-size="10" font-weight="800" fill="#ffffff" text-anchor="middle" font-family="system-ui">64</text>
        <!-- 2048 tile -->
        <rect x="42" y="42" width="22" height="22" rx="5" fill="url(#grad2048)" filter="drop-shadow(0 0 8px rgba(0,240,255,0.7))"/>
        <text x="53" y="57" font-size="8" font-weight="900" fill="#ffffff" text-anchor="middle" font-family="system-ui">2048</text>
        <defs>
          <linearGradient id="grad2048" x1="42" y1="42" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop stop-color="#00f0ff"/>
            <stop offset="1" stop-color="#a855f7"/>
          </linearGradient>
        </defs>
      </svg>
    `
  },
  {
    id: 'memory',
    title: 'Memory Match',
    category: 'Puzzle',
    tags: ['memory', 'cards', 'matching', 'puzzle', 'brain', 'concentration'],
    description: 'Test your brain speed and cognitive recall in dynamic 4×4 or 6×4 grids with real-time timers and move counters.',
    url: 'games/memory.html',
    badge: 'NEW',
    badgeClass: 'badge-new',
    storageKey: 'pmh_memory_best_16_moves',
    scoreUnit: 'moves',
    isFeatured: false,
    isPopular: true,
    isRecent: true,
    svgArt: `
      <svg class="card-svg-art" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="80" height="80" rx="16" fill="#0c1322"/>
        <!-- Flipped card -->
        <rect x="16" y="20" width="22" height="38" rx="5" fill="#1e293b" stroke="#00f0ff" stroke-width="2" filter="drop-shadow(0 0 6px rgba(0,240,255,0.3))"/>
        <text x="27" y="44" font-size="14" text-anchor="middle">⚡</text>
        <!-- Back card with angle -->
        <g transform="rotate(12 50 38)">
          <rect x="38" y="20" width="22" height="38" rx="5" fill="#1a233a" stroke="#a855f7" stroke-width="2" filter="drop-shadow(0 0 6px rgba(168,85,247,0.3))"/>
          <circle cx="49" cy="39" r="4" fill="#a855f7"/>
        </g>
      </svg>
    `
  },
  {
    id: 'rps',
    title: 'Rock Paper Scissors',
    category: 'Classic',
    tags: ['rock', 'paper', 'scissors', 'rps', 'classic', 'arcade', 'streak'],
    description: 'Fast-paced hand showdown against the CPU. Build epic win streaks, monitor your match history, and stay undefeated.',
    url: 'games/rock-paper-scissors.html',
    badge: 'HOT',
    badgeClass: 'badge-hot',
    storageKey: 'pmh_rps_best_streak',
    scoreUnit: 'streak',
    isFeatured: false,
    isPopular: false,
    isRecent: true,
    svgArt: `
      <svg class="card-svg-art" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="80" height="80" rx="16" fill="#0c1322"/>
        <circle cx="40" cy="40" r="26" fill="#131a2a" stroke="rgba(255,255,255,0.08)" stroke-width="2"/>
        <text x="28" y="38" font-size="18">✊</text>
        <text x="52" y="52" font-size="18">✌️</text>
        <path d="M48 26 L32 54" stroke="#ec4899" stroke-width="2" stroke-dasharray="3 3"/>
      </svg>
    `
  }
];

// ---------------------------------------------------------------------------
// Render Helper
// ---------------------------------------------------------------------------
function createGameCardHTML(game) {
  const bestScore = window.StorageUtil ? window.StorageUtil.get(game.storageKey, null) : null;
  const scoreDisplay = bestScore !== null ? `${bestScore} ${game.scoreUnit}` : '—';

  return `
    <article class="game-card" data-category="${game.category}" data-id="${game.id}">
      <div class="card-thumbnail">
        ${game.svgArt}
        <div class="card-badges">
          <span class="badge ${game.badgeClass}">${game.badge}</span>
          <span class="badge badge-category">${game.category}</span>
        </div>
      </div>
      <div class="card-body">
        <div class="card-title-row">
          <h3 class="card-title">${game.title}</h3>
        </div>
        <p class="card-desc">${game.description}</p>
        <div class="card-footer">
          <div class="card-stat">
            <span class="stat-label">Best Record</span>
            <span class="stat-value tabular-nums">${scoreDisplay}</span>
          </div>
          <a href="${game.url}" class="btn btn-primary btn-sm" aria-label="Play ${game.title} Now">
            <span>Play</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
          </a>
        </div>
      </div>
    </article>
  `;
}

// ---------------------------------------------------------------------------
// Catalog Controller
// ---------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  const featuredGrid = document.getElementById('featuredGrid');
  const popularGrid = document.getElementById('popularGrid');
  const allGamesGrid = document.getElementById('allGamesGrid');
  const searchInput = document.getElementById('searchInput');
  const searchClearBtn = document.getElementById('searchClearBtn');
  const filterPills = document.querySelectorAll('.pill-btn');
  const emptyState = document.getElementById('emptyState');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');

  let currentCategory = 'all';
  let currentSearchQuery = '';

  // 1. Initial Section Renders
  function renderStaticSections() {
    if (featuredGrid) {
      const featured = GAMES_DATA.filter(g => g.isFeatured);
      featuredGrid.innerHTML = featured.map(createGameCardHTML).join('');
    }
    if (popularGrid) {
      const popular = GAMES_DATA.filter(g => g.isPopular);
      popularGrid.innerHTML = popular.map(createGameCardHTML).join('');
    }
  }

  // 2. Dynamic Filter & Search Render
  function renderAllGames() {
    if (!allGamesGrid) return;

    const filtered = GAMES_DATA.filter(game => {
      // Category Match
      const matchesCategory = currentCategory === 'all' || 
        game.category.toLowerCase() === currentCategory.toLowerCase();

      // Search Match
      const query = currentSearchQuery.trim().toLowerCase();
      const matchesSearch = !query || 
        game.title.toLowerCase().includes(query) ||
        game.description.toLowerCase().includes(query) ||
        game.tags.some(t => t.toLowerCase().includes(query));

      return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
      allGamesGrid.innerHTML = '';
      if (emptyState) emptyState.classList.add('visible');
    } else {
      if (emptyState) emptyState.classList.remove('visible');
      allGamesGrid.innerHTML = filtered.map(createGameCardHTML).join('');
    }
  }

  // 3. Search Events
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearchQuery = e.target.value;
      if (searchClearBtn) {
        searchClearBtn.style.display = currentSearchQuery ? 'block' : 'none';
      }
      renderAllGames();
    });
  }

  if (searchClearBtn) {
    searchClearBtn.addEventListener('click', () => {
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      currentSearchQuery = '';
      searchClearBtn.style.display = 'none';
      renderAllGames();
    });
  }

  // 4. Category Filter Events
  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      currentCategory = pill.getAttribute('data-category') || 'all';
      if (window.SoundFX) window.SoundFX.playClick();
      renderAllGames();
    });
  });

  // 5. Reset Filters Button
  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      if (searchClearBtn) searchClearBtn.style.display = 'none';
      currentSearchQuery = '';
      currentCategory = 'all';

      filterPills.forEach(p => {
        if (p.getAttribute('data-category') === 'all') {
          p.classList.add('active');
        } else {
          p.classList.remove('active');
        }
      });

      if (window.SoundFX) window.SoundFX.playClick();
      renderAllGames();
    });
  }

  // Initial runs
  renderStaticSections();
  renderAllGames();
});
