/**
 * PlayMiniHub - Snake Game Engine
 * Pure ES6+ Vanilla JavaScript & HTML5 Canvas
 */

class SnakeGame {
  constructor() {
    this.canvas = document.getElementById('snakeCanvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    // Display Elements
    this.scoreValEl = document.getElementById('currentScore');
    this.bestValEl = document.getElementById('bestScore');
    this.overlayEl = document.getElementById('gameOverlay');
    this.overlayTitleEl = document.getElementById('overlayTitle');
    this.overlayDescEl = document.getElementById('overlayDesc');
    this.restartBtn = document.getElementById('restartBtn');
    this.overlayRestartBtn = document.getElementById('overlayRestartBtn');
    this.pauseBtn = document.getElementById('pauseBtn');
    this.wallModeBtn = document.getElementById('wallModeBtn');
    this.wallModeText = document.getElementById('wallModeText');
    this.wallModeIcon = document.getElementById('wallModeIcon');
    this.wallModeStatusBadge = document.getElementById('wallModeStatusBadge');
    this.canvasWrapper = document.getElementById('snakeCanvasWrapper');

    // Wall collision mode: 'solid' (classic game-over on wall) or 'wrap' (teleport across)
    this.wallMode = window.StorageUtil ? window.StorageUtil.get('pmh_snake_wall_mode', 'solid') : 'solid';

    // Grid Specs
    this.gridSize = 20; // 20x20 grid
    this.tileCount = 20;
    this.canvas.width = 400;
    this.canvas.height = 400;

    // Game State
    this.snake = [];
    this.food = { x: 15, y: 10 };
    this.velocity = { x: 1, y: 0 };
    this.directionQueue = [];
    this.score = 0;
    this.bestScore = window.StorageUtil ? window.StorageUtil.get('pmh_snake_highscore', 0) : 0;
    this.isPaused = false;
    this.isGameOver = false;
    this.gameLoopTimer = null;
    this.baseSpeed = 130; // ms per tick

    // Touch Handling Variables
    this.touchStartX = 0;
    this.touchStartY = 0;

    this.init();
  }

  init() {
    this.updateScoreboard();
    this.updateWallModeUI();
    this.setupEventListeners();
    this.reset();
  }

  toggleWallMode() {
    this.wallMode = (this.wallMode === 'solid') ? 'wrap' : 'solid';
    if (window.StorageUtil) window.StorageUtil.set('pmh_snake_wall_mode', this.wallMode);
    this.updateWallModeUI();
    if (window.SoundFX) window.SoundFX.playClick();
    this.draw();
  }

  updateWallModeUI() {
    if (this.wallModeBtn) {
      if (this.wallMode === 'wrap') {
        if (this.wallModeIcon) this.wallModeIcon.textContent = '🌀';
        if (this.wallModeText) this.wallModeText.textContent = 'Walls: Wrap';
        if (this.wallModeStatusBadge) {
          this.wallModeStatusBadge.textContent = 'Wrap-Around Pass';
          this.wallModeStatusBadge.className = 'badge badge-featured';
        }
        if (this.canvasWrapper) this.canvasWrapper.classList.add('mode-wrap');
      } else {
        if (this.wallModeIcon) this.wallModeIcon.textContent = '🧱';
        if (this.wallModeText) this.wallModeText.textContent = 'Walls: Solid';
        if (this.wallModeStatusBadge) {
          this.wallModeStatusBadge.textContent = 'Solid Electric Walls';
          this.wallModeStatusBadge.className = 'badge badge-category';
        }
        if (this.canvasWrapper) this.canvasWrapper.classList.remove('mode-wrap');
      }
    }
  }

  reset() {
    clearTimeout(this.gameLoopTimer);
    this.snake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 }
    ];
    this.velocity = { x: 1, y: 0 };
    this.directionQueue = [];
    this.score = 0;
    this.isGameOver = false;
    this.isPaused = false;
    this.updateScoreboard();
    this.spawnFood();

    if (this.overlayEl) {
      this.overlayEl.classList.remove('active');
    }
    if (this.pauseBtn) {
      this.pauseBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
        <span>Pause</span>
      `;
    }

    this.tick();
  }

  spawnFood() {
    let valid = false;
    while (!valid) {
      this.food = {
        x: Math.floor(Math.random() * this.tileCount),
        y: Math.floor(Math.random() * this.tileCount)
      };
      // Check collision with snake body
      valid = !this.snake.some(segment => segment.x === this.food.x && segment.y === this.food.y);
    }
  }

  changeDirection(newVx, newVy) {
    if (this.isGameOver || this.isPaused) return;

    // Check last intended direction in queue, or current velocity
    const lastDirection = this.directionQueue.length > 0 
      ? this.directionQueue[this.directionQueue.length - 1] 
      : this.velocity;

    // Prevent direct 180 degree instant reversal
    if (newVx === -lastDirection.x && newVy === -lastDirection.y) {
      return;
    }
    // Avoid duplicate queueing
    if (newVx === lastDirection.x && newVy === lastDirection.y) {
      return;
    }

    // Keep queue at max 2 pending inputs to preserve responsiveness
    if (this.directionQueue.length < 2) {
      this.directionQueue.push({ x: newVx, y: newVy });
      if (window.SoundFX) window.SoundFX.playMove();
    }
  }

  togglePause() {
    if (this.isGameOver) return;
    this.isPaused = !this.isPaused;

    if (this.isPaused) {
      clearTimeout(this.gameLoopTimer);
      if (this.pauseBtn) {
        this.pauseBtn.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
          <span>Resume</span>
        `;
      }
      this.draw(); // Draws pause overlay banner
    } else {
      if (this.pauseBtn) {
        this.pauseBtn.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
          <span>Pause</span>
        `;
      }
      this.tick();
    }
  }

  tick() {
    if (this.isPaused || this.isGameOver) return;

    // Apply next directional step
    if (this.directionQueue.length > 0) {
      this.velocity = this.directionQueue.shift();
    }

    let head = {
      x: this.snake[0].x + this.velocity.x,
      y: this.snake[0].y + this.velocity.y
    };

    // Handle Wall Collision vs Wrap-Around Mode
    if (this.wallMode === 'wrap') {
      if (head.x < 0) head.x = this.tileCount - 1;
      else if (head.x >= this.tileCount) head.x = 0;
      if (head.y < 0) head.y = this.tileCount - 1;
      else if (head.y >= this.tileCount) head.y = 0;
    } else {
      // Solid Wall Collision check
      if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
        this.handleGameOver('wall');
        return;
      }
    }

    // Check Self Collisions
    if (this.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
      this.handleGameOver('self');
      return;
    }

    // Move Snake
    this.snake.unshift(head);

    // Check Food Collision
    if (head.x === this.food.x && head.y === this.food.y) {
      this.score += 10;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        if (window.StorageUtil) window.StorageUtil.set('pmh_snake_highscore', this.bestScore);
      }
      this.updateScoreboard();
      if (window.SoundFX) window.SoundFX.playScore();
      this.spawnFood();
    } else {
      this.snake.pop(); // Remove tail
    }

    this.draw();

    // Calculate Dynamic Speed (Starts at 130ms, speeds up gradually to 55ms minimum)
    const currentSpeed = Math.max(55, this.baseSpeed - Math.floor(this.score / 20) * 4);
    this.gameLoopTimer = setTimeout(() => this.tick(), currentSpeed);
  }

  handleGameOver(reason = 'wall') {
    this.isGameOver = true;
    clearTimeout(this.gameLoopTimer);
    if (window.SoundFX) window.SoundFX.playGameOver();

    if (this.overlayTitleEl) {
      this.overlayTitleEl.textContent = 'Game Over!';
      this.overlayTitleEl.className = 'overlay-title gameover';
    }
    if (this.overlayDescEl) {
      const reasonMsg = reason === 'wall'
        ? 'You crashed into the electric perimeter wall!'
        : 'You collided with your own body!';
      this.overlayDescEl.textContent = `${reasonMsg} Score: ${this.score} pts. (Best: ${this.bestScore})`;
    }
    if (this.overlayEl) {
      this.overlayEl.classList.add('active');
    }
  }

  updateScoreboard() {
    if (this.scoreValEl) this.scoreValEl.textContent = this.score;
    if (this.bestValEl) this.bestValEl.textContent = this.bestScore;
  }

  draw() {
    const ctx = this.ctx;
    const tile = this.canvas.width / this.tileCount;

    // Clear background
    ctx.fillStyle = '#070a12';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Subtle Grid pattern
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let i = 0; i < this.tileCount; i++) {
      ctx.beginPath();
      ctx.moveTo(i * tile, 0);
      ctx.lineTo(i * tile, this.canvas.height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * tile);
      ctx.lineTo(this.canvas.width, i * tile);
      ctx.stroke();
    }

    // Draw Food (Pulsing Red Neon)
    ctx.save();
    ctx.shadowBlur = 14;
    ctx.shadowColor = '#ef4444';
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(
      this.food.x * tile + tile / 2,
      this.food.y * tile + tile / 2,
      tile / 2 - 2,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();

    // Draw Snake
    this.snake.forEach((segment, index) => {
      ctx.save();
      const isHead = index === 0;

      if (isHead) {
        ctx.fillStyle = '#00f0ff';
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#00f0ff';
      } else {
        // Gradient fade to body
        const alpha = Math.max(0.4, 1 - (index / this.snake.length) * 0.6);
        ctx.fillStyle = `rgba(0, 240, 255, ${alpha})`;
      }

      const pad = 1.5;
      const radius = isHead ? 6 : 4;
      this._drawRoundedRect(
        ctx,
        segment.x * tile + pad,
        segment.y * tile + pad,
        tile - pad * 2,
        tile - pad * 2,
        radius
      );
      ctx.fill();

      // Eyes on Head
      if (isHead) {
        ctx.fillStyle = '#070a12';
        const eyeSize = 2.5;
        let eye1X = segment.x * tile + 5;
        let eye1Y = segment.y * tile + 5;
        let eye2X = segment.x * tile + tile - 7;
        let eye2Y = segment.y * tile + 5;

        if (this.velocity.y !== 0) {
          eye1Y = eye2Y = segment.y * tile + (this.velocity.y > 0 ? tile - 6 : 6);
        } else if (this.velocity.x !== 0) {
          eye1X = eye2X = segment.x * tile + (this.velocity.x > 0 ? tile - 6 : 6);
          eye1Y = segment.y * tile + 5;
          eye2Y = segment.y * tile + tile - 7;
        }

        ctx.beginPath();
        ctx.arc(eye1X, eye1Y, eyeSize, 0, Math.PI * 2);
        ctx.arc(eye2X, eye2Y, eyeSize, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // Paused Visual Watermark
    if (this.isPaused) {
      ctx.fillStyle = 'rgba(11, 15, 25, 0.75)';
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      ctx.fillStyle = '#00f0ff';
      ctx.font = 'bold 24px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', this.canvas.width / 2, this.canvas.height / 2);
    }

    // Draw Electric Perimeter Wall Boundary
    ctx.save();
    if (this.wallMode === 'solid') {
      ctx.strokeStyle = '#00f0ff';
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 3;
      ctx.setLineDash([]);
    } else {
      ctx.strokeStyle = '#a855f7';
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 10;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
    }
    ctx.strokeRect(1.5, 1.5, this.canvas.width - 3, this.canvas.height - 3);
    ctx.restore();
  }

  _drawRoundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  setupEventListeners() {
    // Keyboard Controls
    window.addEventListener('keydown', (e) => {
      // Prevent browser scroll on arrow keys and space
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          this.changeDirection(0, -1);
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          this.changeDirection(0, 1);
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          this.changeDirection(-1, 0);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          this.changeDirection(1, 0);
          break;
        case ' ':
          this.togglePause();
          break;
      }
    });

    // Mobile D-Pad Buttons
    const bindDpad = (id, vx, vy) => {
      const btn = document.getElementById(id);
      if (btn) {
        const handler = (e) => {
          e.preventDefault();
          this.changeDirection(vx, vy);
        };
        btn.addEventListener('touchstart', handler, { passive: false });
        btn.addEventListener('click', handler);
      }
    };
    bindDpad('dpadUp', 0, -1);
    bindDpad('dpadDown', 0, 1);
    bindDpad('dpadLeft', -1, 0);
    bindDpad('dpadRight', 1, 0);

    // Touch Swipe Gestures on Canvas
    this.canvas.addEventListener('touchstart', (e) => {
      const touch = e.touches[0];
      this.touchStartX = touch.clientX;
      this.touchStartY = touch.clientY;
    }, { passive: true });

    this.canvas.addEventListener('touchend', (e) => {
      if (!this.touchStartX || !this.touchStartY) return;
      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - this.touchStartX;
      const deltaY = touch.clientY - this.touchStartY;
      const minSwipeDistance = 25;

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        if (Math.abs(deltaX) > minSwipeDistance) {
          if (deltaX > 0) this.changeDirection(1, 0);
          else this.changeDirection(-1, 0);
        }
      } else {
        if (Math.abs(deltaY) > minSwipeDistance) {
          if (deltaY > 0) this.changeDirection(0, 1);
          else this.changeDirection(0, -1);
        }
      }
    }, { passive: true });

    // Buttons
    if (this.restartBtn) {
      this.restartBtn.addEventListener('click', () => {
        if (window.SoundFX) window.SoundFX.playClick();
        this.reset();
      });
    }

    if (this.overlayRestartBtn) {
      this.overlayRestartBtn.addEventListener('click', () => {
        if (window.SoundFX) window.SoundFX.playClick();
        this.reset();
      });
    }

    if (this.pauseBtn) {
      this.pauseBtn.addEventListener('click', () => {
        if (window.SoundFX) window.SoundFX.playClick();
        this.togglePause();
      });
    }

    if (this.wallModeBtn) {
      this.wallModeBtn.addEventListener('click', () => {
        this.toggleWallMode();
      });
    }
  }
}

// Instantiate on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  new SnakeGame();
});
