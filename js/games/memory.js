/**
 * PlayMiniHub - Memory Card Matching Engine
 * Pure ES6+ Vanilla JavaScript with 3D Card Flips
 */

class MemoryMatchGame {
  constructor() {
    this.boardEl = document.getElementById('memoryGrid');
    if (!this.boardEl) return;

    // Display & Control Elements
    this.movesValEl = document.getElementById('movesCount');
    this.timerValEl = document.getElementById('timerDisplay');
    this.bestMovesEl = document.getElementById('bestMoves');
    this.diffSelectEl = document.getElementById('memoryDifficulty');
    this.restartBtn = document.getElementById('restartBtn');
    this.overlayEl = document.getElementById('gameOverlay');
    this.overlayTitleEl = document.getElementById('overlayTitle');
    this.overlayDescEl = document.getElementById('overlayDesc');
    this.overlayRestartBtn = document.getElementById('overlayRestartBtn');

    // Symbols Catalog (12 unique high-contrast icons for up to 24-card mode)
    this.iconsCatalog = ['🚀', '⚡', '💎', '🔥', '👑', '🛡️', '🎮', '👾', '🌟', '🎯', '🔮', '🏆'];

    // State
    this.mode = this.diffSelectEl ? parseInt(this.diffSelectEl.value, 10) : 16;
    this.cards = [];
    this.firstCard = null;
    this.secondCard = null;
    this.lockBoard = false;
    this.moves = 0;
    this.matchesFound = 0;
    this.totalPairs = this.mode / 2;

    // Timer State
    this.secondsElapsed = 0;
    this.timerInterval = null;
    this.timerStarted = false;

    this.init();
  }

  init() {
    this.updateBestScoreDisplay();
    this.setupEventListeners();
    this.restart();
  }

  restart() {
    this.stopTimer();
    this.secondsElapsed = 0;
    this.timerStarted = false;
    this.moves = 0;
    this.matchesFound = 0;
    this.firstCard = null;
    this.secondCard = null;
    this.lockBoard = false;
    this.totalPairs = this.mode / 2;

    if (this.movesValEl) this.movesValEl.textContent = '0';
    if (this.timerValEl) this.timerValEl.textContent = '00:00';
    if (this.overlayEl) this.overlayEl.classList.remove('active');

    this.updateBestScoreDisplay();
    this.generateCards();
    this.renderBoard();
  }

  generateCards() {
    const selectedIcons = this.iconsCatalog.slice(0, this.totalPairs);
    // Duplicate for pairs
    const deck = [...selectedIcons, ...selectedIcons];
    // Fisher-Yates Shuffle
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    this.cards = deck;
  }

  renderBoard() {
    this.boardEl.innerHTML = '';
    this.boardEl.className = `memory-grid mode-${this.mode}`;

    this.cards.forEach((symbol, index) => {
      const cardEl = document.createElement('div');
      cardEl.className = 'memory-card';
      cardEl.setAttribute('data-index', index);
      cardEl.setAttribute('data-symbol', symbol);
      cardEl.setAttribute('role', 'button');
      cardEl.setAttribute('tabindex', '0');
      cardEl.setAttribute('aria-label', `Card ${index + 1}, Hidden`);

      cardEl.innerHTML = `
        <div class="card-inner">
          <div class="card-back" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2v20M2 12h20"></path>
            </svg>
          </div>
          <div class="card-front" aria-hidden="true">${symbol}</div>
        </div>
      `;
      this.boardEl.appendChild(cardEl);
    });
  }

  flipCard(cardEl) {
    if (this.lockBoard) return;
    if (cardEl === this.firstCard) return;
    if (cardEl.classList.contains('matched') || cardEl.classList.contains('flipped')) return;

    // Start timer on first flip
    if (!this.timerStarted) {
      this.startTimer();
      this.timerStarted = true;
    }

    cardEl.classList.add('flipped');
    cardEl.setAttribute('aria-label', `Card ${parseInt(cardEl.dataset.index, 10) + 1}, ${cardEl.dataset.symbol}`);
    if (window.SoundFX) window.SoundFX.playClick();

    if (!this.firstCard) {
      this.firstCard = cardEl;
      return;
    }

    this.secondCard = cardEl;
    this.moves++;
    if (this.movesValEl) this.movesValEl.textContent = this.moves;

    this.checkMatch();
  }

  checkMatch() {
    const isMatch = this.firstCard.dataset.symbol === this.secondCard.dataset.symbol;

    if (isMatch) {
      this.disableCards();
    } else {
      this.unflipCards();
    }
  }

  disableCards() {
    this.firstCard.classList.add('matched');
    this.secondCard.classList.add('matched');
    this.matchesFound++;

    if (window.SoundFX) window.SoundFX.playMatch();

    this.resetCards();

    if (this.matchesFound === this.totalPairs) {
      this.handleVictory();
    }
  }

  unflipCards() {
    this.lockBoard = true;
    if (window.SoundFX) window.SoundFX.playMismatch();

    setTimeout(() => {
      if (this.firstCard) {
        this.firstCard.classList.remove('flipped');
        this.firstCard.setAttribute('aria-label', `Card ${parseInt(this.firstCard.dataset.index, 10) + 1}, Hidden`);
      }
      if (this.secondCard) {
        this.secondCard.classList.remove('flipped');
        this.secondCard.setAttribute('aria-label', `Card ${parseInt(this.secondCard.dataset.index, 10) + 1}, Hidden`);
      }
      this.resetCards();
    }, 700);
  }

  resetCards() {
    [this.firstCard, this.secondCard] = [null, null];
    this.lockBoard = false;
  }

  startTimer() {
    this.stopTimer();
    this.timerInterval = setInterval(() => {
      this.secondsElapsed++;
      const mins = String(Math.floor(this.secondsElapsed / 60)).padStart(2, '0');
      const secs = String(this.secondsElapsed % 60).padStart(2, '0');
      if (this.timerValEl) this.timerValEl.textContent = `${mins}:${secs}`;
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  handleVictory() {
    this.stopTimer();
    if (window.SoundFX) window.SoundFX.playWin();

    const movesKey = `pmh_memory_best_${this.mode}_moves`;
    const timeKey = `pmh_memory_best_${this.mode}_time`;

    const currentBestMoves = window.StorageUtil ? window.StorageUtil.get(movesKey, null) : null;
    if (currentBestMoves === null || this.moves < currentBestMoves) {
      if (window.StorageUtil) {
        window.StorageUtil.set(movesKey, this.moves);
        window.StorageUtil.set(timeKey, this.secondsElapsed);
      }
    }

    const mins = String(Math.floor(this.secondsElapsed / 60)).padStart(2, '0');
    const secs = String(this.secondsElapsed % 60).padStart(2, '0');

    if (this.overlayTitleEl) {
      this.overlayTitleEl.textContent = 'Spectacular! All Pairs Found! 🎉';
      this.overlayTitleEl.className = 'overlay-title win';
    }
    if (this.overlayDescEl) {
      this.overlayDescEl.textContent = `Completed in ${this.moves} moves and ${mins}:${secs}!`;
    }
    if (this.overlayEl) {
      this.overlayEl.classList.add('active');
    }

    this.updateBestScoreDisplay();
  }

  updateBestScoreDisplay() {
    const movesKey = `pmh_memory_best_${this.mode}_moves`;
    const bestMoves = window.StorageUtil ? window.StorageUtil.get(movesKey, null) : null;
    if (this.bestMovesEl) {
      this.bestMovesEl.textContent = bestMoves !== null ? `${bestMoves} moves` : '—';
    }
  }

  setupEventListeners() {
    // Card Clicks
    this.boardEl.addEventListener('click', (e) => {
      const card = e.target.closest('.memory-card');
      if (card) this.flipCard(card);
    });

    // Keyboard support for accessibility (Enter/Space on card)
    this.boardEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const card = e.target.closest('.memory-card');
        if (card) {
          e.preventDefault();
          this.flipCard(card);
        }
      }
    });

    // Difficulty Select
    if (this.diffSelectEl) {
      this.diffSelectEl.addEventListener('change', (e) => {
        this.mode = parseInt(e.target.value, 10);
        if (window.SoundFX) window.SoundFX.playClick();
        this.restart();
      });
    }

    // Restart buttons
    if (this.restartBtn) {
      this.restartBtn.addEventListener('click', () => {
        if (window.SoundFX) window.SoundFX.playClick();
        this.restart();
      });
    }

    if (this.overlayRestartBtn) {
      this.overlayRestartBtn.addEventListener('click', () => {
        if (window.SoundFX) window.SoundFX.playClick();
        this.restart();
      });
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new MemoryMatchGame();
});
