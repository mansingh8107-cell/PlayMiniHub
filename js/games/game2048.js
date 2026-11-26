/**
 * PlayMiniHub - 2048 Game Engine
 * Pure ES6+ Vanilla JavaScript
 */

class Game2048 {
  constructor() {
    this.boardEl = document.getElementById('game2048Board');
    if (!this.boardEl) return;

    this.scoreValEl = document.getElementById('currentScore');
    this.bestValEl = document.getElementById('bestScore');
    this.restartBtn = document.getElementById('restartBtn');
    this.overlayEl = document.getElementById('gameOverlay');
    this.overlayTitleEl = document.getElementById('overlayTitle');
    this.overlayDescEl = document.getElementById('overlayDesc');
    this.overlayRestartBtn = document.getElementById('overlayRestartBtn');
    this.keepPlayingBtn = document.getElementById('keepPlayingBtn');

    this.size = 4;
    this.grid = [];
    this.score = 0;
    this.bestScore = window.StorageUtil ? window.StorageUtil.get('pmh_2048_best', 0) : 0;
    this.won = false;
    this.keepPlaying = false;
    this.over = false;

    // Swipe Coordinates
    this.touchStartX = 0;
    this.touchStartY = 0;

    this.init();
  }

  init() {
    this.updateScoreboard();
    this.setupEventListeners();
    this.restart();
  }

  restart() {
    this.grid = Array.from({ length: this.size }, () => Array(this.size).fill(0));
    this.score = 0;
    this.won = false;
    this.keepPlaying = false;
    this.over = false;
    this.updateScoreboard();

    if (this.overlayEl) {
      this.overlayEl.classList.remove('active');
    }
    if (this.keepPlayingBtn) {
      this.keepPlayingBtn.style.display = 'none';
    }

    this.spawnTile();
    this.spawnTile();
    this.render();
  }

  spawnTile() {
    const emptyCells = [];
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (this.grid[r][c] === 0) emptyCells.push({ r, c });
      }
    }

    if (emptyCells.length > 0) {
      const { r, c } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      // 90% chance of 2, 10% chance of 4
      this.grid[r][c] = Math.random() < 0.9 ? 2 : 4;
    }
  }

  render() {
    this.boardEl.innerHTML = '';
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const val = this.grid[r][c];
        const slot = document.createElement('div');
        slot.className = 'tile-slot';

        if (val > 0) {
          const tile = document.createElement('div');
          const tileClass = val <= 2048 ? `tile-${val}` : 'tile-super';
          tile.className = `tile ${tileClass}`;
          tile.textContent = val;
          tile.setAttribute('data-value', val);
          slot.appendChild(tile);
        }
        this.boardEl.appendChild(slot);
      }
    }
  }

  // --- Move & Merge Core Mechanics ---
  slideAndMergeRow(row) {
    // 1. Filter out zeros
    let filtered = row.filter(val => val !== 0);
    let mergedRow = [];
    let scoreGained = 0;
    let didMerge = false;

    // 2. Strict single merge rule
    for (let i = 0; i < filtered.length; i++) {
      if (i < filtered.length - 1 && filtered[i] === filtered[i + 1]) {
        const mergedVal = filtered[i] * 2;
        mergedRow.push(mergedVal);
        scoreGained += mergedVal;
        didMerge = true;
        i++; // Skip merged partner
      } else {
        mergedRow.push(filtered[i]);
      }
    }

    // 3. Pad with zeros to size
    while (mergedRow.length < this.size) {
      mergedRow.push(0);
    }

    return { row: mergedRow, scoreGained, didMerge };
  }

  moveLeft() {
    let boardChanged = false;
    let anyMerge = false;

    for (let r = 0; r < this.size; r++) {
      const original = [...this.grid[r]];
      const { row: newRow, scoreGained, didMerge } = this.slideAndMergeRow(original);

      if (didMerge) anyMerge = true;
      this.score += scoreGained;

      for (let c = 0; c < this.size; c++) {
        if (this.grid[r][c] !== newRow[c]) {
          boardChanged = true;
        }
      }
      this.grid[r] = newRow;
    }

    return { boardChanged, anyMerge };
  }

  rotateBoardClockwise() {
    const newGrid = Array.from({ length: this.size }, () => Array(this.size).fill(0));
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        newGrid[c][this.size - 1 - r] = this.grid[r][c];
      }
    }
    this.grid = newGrid;
  }

  move(direction) {
    if (this.over) return;

    let rotations = 0;
    if (direction === 'left') rotations = 0;
    else if (direction === 'down') rotations = 1;
    else if (direction === 'right') rotations = 2;
    else if (direction === 'up') rotations = 3;

    // Rotate board to make any direction equivalent to moving left
    for (let i = 0; i < rotations; i++) {
      this.rotateBoardClockwise();
    }

    const { boardChanged, anyMerge } = this.moveLeft();

    // Rotate back to original orientation
    const reverseRotations = (4 - rotations) % 4;
    for (let i = 0; i < reverseRotations; i++) {
      this.rotateBoardClockwise();
    }

    if (boardChanged) {
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        if (window.StorageUtil) window.StorageUtil.set('pmh_2048_best', this.bestScore);
      }
      this.updateScoreboard();

      if (anyMerge) {
        if (window.SoundFX) window.SoundFX.playMerge();
      } else {
        if (window.SoundFX) window.SoundFX.playMove();
      }

      this.spawnTile();
      this.render();
      this.checkGameStatus();
    }
  }

  checkGameStatus() {
    // Check 2048 Win
    if (!this.won && !this.keepPlaying) {
      for (let r = 0; r < this.size; r++) {
        for (let c = 0; c < this.size; c++) {
          if (this.grid[r][c] === 2048) {
            this.won = true;
            if (window.SoundFX) window.SoundFX.playWin();
            this.showOverlay('You Reached 2048! 🏆', 'Sensational! Continue playing or restart.', true);
            return;
          }
        }
      }
    }

    // Check Game Over
    if (!this.canMove()) {
      this.over = true;
      if (window.SoundFX) window.SoundFX.playGameOver();
      this.showOverlay('Game Over', `No moves left! Final Score: ${this.score}`, false);
    }
  }

  canMove() {
    // 1. Any empty cells?
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (this.grid[r][c] === 0) return true;
      }
    }

    // 2. Any adjacent equal neighbors?
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const val = this.grid[r][c];
        if (r + 1 < this.size && this.grid[r + 1][c] === val) return true;
        if (c + 1 < this.size && this.grid[r][c + 1] === val) return true;
      }
    }

    return false;
  }

  showOverlay(title, desc, isWin) {
    if (this.overlayTitleEl) {
      this.overlayTitleEl.textContent = title;
      this.overlayTitleEl.className = isWin ? 'overlay-title win' : 'overlay-title gameover';
    }
    if (this.overlayDescEl) {
      this.overlayDescEl.textContent = desc;
    }
    if (this.keepPlayingBtn) {
      this.keepPlayingBtn.style.display = isWin ? 'inline-flex' : 'none';
    }
    if (this.overlayEl) {
      this.overlayEl.classList.add('active');
    }
  }

  updateScoreboard() {
    if (this.scoreValEl) this.scoreValEl.textContent = this.score;
    if (this.bestValEl) this.bestValEl.textContent = this.bestScore;
  }

  setupEventListeners() {
    // Arrow keys & WASD
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'W', 's', 'S', 'a', 'A', 'd', 'D'].includes(e.key)) {
        e.preventDefault();
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          this.move('up');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          this.move('down');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          this.move('left');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          this.move('right');
          break;
      }
    });

    // Mobile D-Pad Buttons
    const bindBtn = (id, direction) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          this.move(direction);
        });
      }
    };
    bindBtn('dpadUp', 'up');
    bindBtn('dpadDown', 'down');
    bindBtn('dpadLeft', 'left');
    bindBtn('dpadRight', 'right');

    // Touch Swipe Gestures
    this.boardEl.addEventListener('touchstart', (e) => {
      const touch = e.touches[0];
      this.touchStartX = touch.clientX;
      this.touchStartY = touch.clientY;
    }, { passive: true });

    this.boardEl.addEventListener('touchend', (e) => {
      if (!this.touchStartX || !this.touchStartY) return;
      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - this.touchStartX;
      const deltaY = touch.clientY - this.touchStartY;
      const minDistance = 25;

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        if (Math.abs(deltaX) > minDistance) {
          if (deltaX > 0) this.move('right');
          else this.move('left');
        }
      } else {
        if (Math.abs(deltaY) > minDistance) {
          if (deltaY > 0) this.move('down');
          else this.move('up');
        }
      }
    }, { passive: true });

    // Buttons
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

    if (this.keepPlayingBtn) {
      this.keepPlayingBtn.addEventListener('click', () => {
        if (window.SoundFX) window.SoundFX.playClick();
        this.keepPlaying = true;
        if (this.overlayEl) this.overlayEl.classList.remove('active');
      });
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new Game2048();
});
