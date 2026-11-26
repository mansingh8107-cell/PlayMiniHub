/**
 * PlayMiniHub - Snake Game Engine
 * Features:
 *  - Responsive HTML5 Canvas & Anti-180° direction buffering
 *  - Multi-Level Progression (Levels 1 to 5+ with dynamic speeds & obstacles)
 *  - Collectibles & Power-Ups (Diamonds, Shields, Slow-Mo Freeze, 2x Stars)
 *  - Solid Electric Walls vs Wrap-Around mode
 *  - Desktop & Mobile touch/D-pad controls + Fullscreen support
 * Pure ES6+ Vanilla JavaScript
 */

class SnakeGame {
  constructor() {
    this.canvas = document.getElementById('snakeCanvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    // UI & Status Elements
    this.scoreValEl = document.getElementById('currentScore');
    this.bestValEl = document.getElementById('bestScore');
    this.levelValEl = document.getElementById('currentLevel');
    this.levelGoalText = document.getElementById('levelGoalText');
    this.levelProgressFill = document.getElementById('levelProgressFill');
    this.activePowerupText = document.getElementById('activePowerupText');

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

    // Wall collision mode: 'solid' (classic game-over) or 'wrap' (teleport across)
    this.wallMode = window.StorageUtil ? window.StorageUtil.get('pmh_snake_wall_mode', 'solid') : 'solid';

    // Grid Specs
    this.gridSize = 20; // 20x20 grid
    this.tileCount = 20;
    this.canvas.width = 400;
    this.canvas.height = 400;

    // Game State
    this.snake = [];
    this.food = { x: 15, y: 10 };
    this.specialItem = null; // { x, y, type, timeLeft }
    this.obstacles = [];
    this.velocity = { x: 1, y: 0 };
    this.directionQueue = [];

    // Levels & Collectibles
    this.level = 1;
    this.itemsCollected = 0;
    this.itemsToNextLevel = 5;

    // Active Power-Up Buffs
    this.hasShield = false;
    this.freezeTicks = 0;
    this.multiplierTicks = 0;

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
    this.updateLevelHUD();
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
    this.level = 1;
    this.itemsCollected = 0;
    this.itemsToNextLevel = 5;
    this.hasShield = false;
    this.freezeTicks = 0;
    this.multiplierTicks = 0;
    this.specialItem = null;
    this.obstacles = [];
    this.baseSpeed = 130;
    this.isGameOver = false;
    this.isPaused = false;

    this.updateScoreboard();
    this.updateLevelHUD();
    this.spawnFood();

    if (this.overlayEl) {
      this.overlayEl.classList.remove('active');
    }
    if (this.pauseBtn) {
      this.pauseBtn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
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
      // Check collision with snake body or obstacles
      const onSnake = this.snake.some(s => s.x === this.food.x && s.y === this.food.y);
      const onObstacle = this.obstacles.some(o => o.x === this.food.x && o.y === this.food.y);
      valid = !onSnake && !onObstacle;
    }
  }

  spawnSpecialCollectible() {
    if (this.specialItem) return;

    const types = ['diamond', 'shield', 'freeze', 'star'];
    const chosenType = types[Math.floor(Math.random() * types.length)];

    let valid = false;
    let pos = { x: 0, y: 0 };
    let attempts = 0;

    while (!valid && attempts < 50) {
      attempts++;
      pos = {
        x: Math.floor(Math.random() * this.tileCount),
        y: Math.floor(Math.random() * this.tileCount)
      };
      const onSnake = this.snake.some(s => s.x === pos.x && s.y === pos.y);
      const onFood = this.food.x === pos.x && this.food.y === pos.y;
      const onObstacle = this.obstacles.some(o => o.x === pos.x && o.y === pos.y);
      valid = !onSnake && !onFood && !onObstacle;
    }

    if (valid) {
      this.specialItem = {
        x: pos.x,
        y: pos.y,
        type: chosenType,
        timeLeft: 90 // ~12 seconds
      };
    }
  }

  generateLevelObstacles() {
    this.obstacles = [];
    if (this.level < 3) return;

    // In Level 3+ spawn obstacle blocks away from the center
    const obstacleCount = Math.min(6, (this.level - 2) * 2);
    for (let i = 0; i < obstacleCount; i++) {
      let valid = false;
      let pos = { x: 0, y: 0 };
      let attempts = 0;
      while (!valid && attempts < 50) {
        attempts++;
        pos = {
          x: Math.floor(Math.random() * (this.tileCount - 4)) + 2,
          y: Math.floor(Math.random() * (this.tileCount - 4)) + 2
        };
        const onSnake = this.snake.some(s => Math.abs(s.x - pos.x) <= 1 && Math.abs(s.y - pos.y) <= 1);
        const onFood = this.food.x === pos.x && this.food.y === pos.y;
        valid = !onSnake && !onFood;
      }
      if (valid) this.obstacles.push(pos);
    }
  }

  levelUp() {
    this.level++;
    this.itemsCollected = 0;
    this.itemsToNextLevel = 5 + (this.level - 1) * 3;
    this.baseSpeed = Math.max(60, 130 - (this.level - 1) * 12);

    this.generateLevelObstacles();
    this.updateLevelHUD();
    this.updateScoreboard();

    if (window.SoundFX) window.SoundFX.playWin();

    // Show Level Up Floating Banner
    const toast = document.createElement('div');
    toast.className = 'level-up-toast';
    toast.innerHTML = `
      <h3 style="color: var(--accent-cyan); font-size: 1.4rem; font-weight: 900; margin-bottom: 0.35rem;">🚀 LEVEL ${this.level} UNLOCKED!</h3>
      <p style="color: #ffffff; font-size: 0.95rem;">Speed boosted &amp; bonus power-ups active!</p>
    `;
    const viewport = document.querySelector('.snake-viewport') || this.canvas.parentElement;
    if (viewport) {
      viewport.appendChild(toast);
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 2000);
    }
  }

  updateLevelHUD() {
    if (this.levelValEl) this.levelValEl.textContent = this.level;
    if (this.levelGoalText) {
      this.levelGoalText.textContent = `Level ${this.level}: Collect ${this.itemsToNextLevel - this.itemsCollected} more items to advance`;
    }
    if (this.levelProgressFill) {
      const pct = Math.min(100, Math.round((this.itemsCollected / this.itemsToNextLevel) * 100));
      this.levelProgressFill.style.width = `${pct}%`;
    }
    if (this.activePowerupText) {
      let buffs = [];
      if (this.hasShield) buffs.push('🛡️ Shield Active');
      if (this.freezeTicks > 0) buffs.push(`⚡ Slow-Mo (${Math.ceil(this.freezeTicks / 7)}s)`);
      if (this.multiplierTicks > 0) buffs.push(`⭐ 2x Score (${Math.ceil(this.multiplierTicks / 7)}s)`);

      if (buffs.length > 0) {
        this.activePowerupText.style.display = 'inline';
        this.activePowerupText.textContent = buffs.join(' | ');
      } else {
        this.activePowerupText.style.display = 'none';
      }
    }
  }

  changeDirection(newVx, newVy) {
    if (this.isGameOver || this.isPaused) return;

    const lastDirection = this.directionQueue.length > 0 
      ? this.directionQueue[this.directionQueue.length - 1] 
      : this.velocity;

    // Prevent direct 180 degree instant reversal
    if (newVx === -lastDirection.x && newVy === -lastDirection.y) return;
    if (newVx === lastDirection.x && newVy === lastDirection.y) return;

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
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
          <span>Resume</span>
        `;
      }
      this.draw();
    } else {
      if (this.pauseBtn) {
        this.pauseBtn.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
          <span>Pause</span>
        `;
      }
      this.tick();
    }
  }

  tick() {
    if (this.isPaused || this.isGameOver) return;

    if (this.directionQueue.length > 0) {
      this.velocity = this.directionQueue.shift();
    }

    let head = {
      x: this.snake[0].x + this.velocity.x,
      y: this.snake[0].y + this.velocity.y
    };

    // Check Wall Collision vs Wrap-Around Mode
    let hitWall = false;
    if (this.wallMode === 'wrap') {
      if (head.x < 0) head.x = this.tileCount - 1;
      else if (head.x >= this.tileCount) head.x = 0;
      if (head.y < 0) head.y = this.tileCount - 1;
      else if (head.y >= this.tileCount) head.y = 0;
    } else {
      if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
        hitWall = true;
      }
    }

    // Check Obstacle Collisions
    const hitObstacle = this.obstacles.some(o => o.x === head.x && o.y === head.y);

    // Check Self Collisions
    const hitSelf = this.snake.some(segment => segment.x === head.x && segment.y === head.y);

    if (hitWall || hitObstacle || hitSelf) {
      // Shield Protection Check: Shield absorbs 1 collision!
      if (this.hasShield) {
        this.hasShield = false;
        this.updateLevelHUD();
        if (window.showToast) window.showToast('🛡️ Energy Shield Absorbed the Impact!', 'info');
        if (window.SoundFX) window.SoundFX.playScore();

        // Reposition head safely or rebound to avoid dying on this step
        if (hitWall) {
          head.x = (head.x + this.tileCount) % this.tileCount;
          head.y = (head.y + this.tileCount) % this.tileCount;
        } else {
          // Cancel forward step for obstacle / self
          head = { x: this.snake[0].x, y: this.snake[0].y };
        }
      } else {
        const reason = hitWall ? 'wall' : (hitObstacle ? 'obstacle' : 'self');
        this.handleGameOver(reason);
        return;
      }
    }

    // Move Snake
    this.snake.unshift(head);

    // Score multiplier logic
    const multiplier = this.multiplierTicks > 0 ? 2 : 1;

    // Check Normal Food Collision
    if (head.x === this.food.x && head.y === this.food.y) {
      this.score += 10 * multiplier;
      this.itemsCollected++;

      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        if (window.StorageUtil) window.StorageUtil.set('pmh_snake_highscore', this.bestScore);
      }

      if (window.SoundFX) window.SoundFX.playScore();
      this.spawnFood();

      // Check level advancement
      if (this.itemsCollected >= this.itemsToNextLevel) {
        this.levelUp();
      } else {
        this.updateLevelHUD();
        this.updateScoreboard();
      }

      // Chance to spawn special collectible
      if (!this.specialItem && Math.random() < 0.4) {
        this.spawnSpecialCollectible();
      }
    } else if (this.specialItem && head.x === this.specialItem.x && head.y === this.specialItem.y) {
      // Consumed Special Collectible!
      this.consumeSpecialItem(this.specialItem.type, multiplier);
      this.specialItem = null;
      this.updateLevelHUD();
      this.updateScoreboard();
    } else {
      this.snake.pop(); // Normal slither without growth
    }

    // Update Special Item Expiration timer
    if (this.specialItem) {
      this.specialItem.timeLeft--;
      if (this.specialItem.timeLeft <= 0) {
        this.specialItem = null;
      }
    }

    // Update Active Buffs
    if (this.freezeTicks > 0) {
      this.freezeTicks--;
      if (this.freezeTicks === 0) this.updateLevelHUD();
    }
    if (this.multiplierTicks > 0) {
      this.multiplierTicks--;
      if (this.multiplierTicks === 0) this.updateLevelHUD();
    }

    this.draw();

    // Calculate current speed: freeze power-up slows down speed
    let currentSpeed = Math.max(55, this.baseSpeed - Math.floor(this.score / 25) * 3);
    if (this.freezeTicks > 0) {
      currentSpeed = Math.floor(currentSpeed * 1.6); // Slow-mo chill
    }

    this.gameLoopTimer = setTimeout(() => this.tick(), currentSpeed);
  }

  consumeSpecialItem(type, multiplier) {
    if (window.SoundFX) window.SoundFX.playWin();

    if (type === 'diamond') {
      const pts = 50 * multiplier;
      this.score += pts;
      if (window.showToast) window.showToast(`💎 Rare Diamond! +${pts} Points!`, 'success');
    } else if (type === 'shield') {
      this.hasShield = true;
      if (window.showToast) window.showToast('🛡️ Shield Equipped! (Protected from 1 Crash)', 'success');
    } else if (type === 'freeze') {
      this.freezeTicks = 55; // ~8 seconds
      if (window.showToast) window.showToast('⚡ Slow-Mo Freeze! Easy Handling Active!', 'info');
    } else if (type === 'star') {
      this.multiplierTicks = 70; // ~10 seconds
      this.score += 25 * multiplier;
      if (window.showToast) window.showToast('⭐ 2X Score Multiplier Active for 10s!', 'success');
    }

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      if (window.StorageUtil) window.StorageUtil.set('pmh_snake_highscore', this.bestScore);
    }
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
      let reasonMsg = 'You crashed into the electric perimeter wall!';
      if (reason === 'obstacle') reasonMsg = 'You crashed into a maze obstacle pillar!';
      else if (reason === 'self') reasonMsg = 'You collided with your own tail!';

      this.overlayDescEl.textContent = `${reasonMsg} Level: ${this.level} | Score: ${this.score} pts. (Best: ${this.bestScore})`;
    }
    if (this.overlayEl) {
      this.overlayEl.classList.add('active');
    }
  }

  updateScoreboard() {
    if (this.scoreValEl) this.scoreValEl.textContent = this.score;
    if (this.bestValEl) this.bestValEl.textContent = this.bestScore;
    if (this.levelValEl) this.levelValEl.textContent = this.level;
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

    // Draw Obstacles (Level 3+)
    if (this.obstacles.length > 0) {
      this.obstacles.forEach(obs => {
        ctx.save();
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 1.5;
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#a855f7';
        ctx.fillRect(obs.x * tile + 2, obs.y * tile + 2, tile - 4, tile - 4);
        ctx.strokeRect(obs.x * tile + 2, obs.y * tile + 2, tile - 4, tile - 4);

        // Danger Cross inside
        ctx.beginPath();
        ctx.moveTo(obs.x * tile + 4, obs.y * tile + 4);
        ctx.lineTo(obs.x * tile + tile - 4, obs.y * tile + tile - 4);
        ctx.moveTo(obs.x * tile + tile - 4, obs.y * tile + 4);
        ctx.lineTo(obs.x * tile + 4, obs.y * tile + tile - 4);
        ctx.stroke();
        ctx.restore();
      });
    }

    // Draw Normal Food (Glowing Red Apple with leaf)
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

    // Apple Stem / Leaf
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(this.food.x * tile + tile / 2 - 1, this.food.y * tile + 2, 2, 4);
    ctx.restore();

    // Draw Special Collectibles ("Get Something")
    if (this.specialItem) {
      ctx.save();
      const cx = this.specialItem.x * tile + tile / 2;
      const cy = this.specialItem.y * tile + tile / 2;
      const r = tile / 2 - 2;

      if (this.specialItem.type === 'diamond') {
        // Cyan Glowing Diamond
        ctx.shadowBlur = 16;
        ctx.shadowColor = '#00f0ff';
        ctx.fillStyle = '#00f0ff';
        ctx.beginPath();
        ctx.moveTo(cx, cy - r);
        ctx.lineTo(cx + r, cy);
        ctx.lineTo(cx, cy + r);
        ctx.lineTo(cx - r, cy);
        ctx.closePath();
        ctx.fill();
      } else if (this.specialItem.type === 'shield') {
        // Emerald Shield Orb
        ctx.shadowBlur = 16;
        ctx.shadowColor = '#22c55e';
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (this.specialItem.type === 'freeze') {
        // Yellow Slow-Mo Bolt
        ctx.shadowBlur = 14;
        ctx.shadowColor = '#f59e0b';
        ctx.fillStyle = '#f59e0b';
        ctx.font = 'bold 14px system-ui';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚡', cx, cy);
      } else if (this.specialItem.type === 'star') {
        // Gold Star
        ctx.shadowBlur = 14;
        ctx.shadowColor = '#fbbf24';
        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 14px system-ui';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⭐', cx, cy);
      }
      ctx.restore();
    }

    // Draw Snake
    this.snake.forEach((segment, index) => {
      ctx.save();
      const isHead = index === 0;

      if (isHead) {
        ctx.fillStyle = '#00f0ff';
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#00f0ff';

        // If Shield is active, draw a protective green energy aura!
        if (this.hasShield) {
          ctx.strokeStyle = '#22c55e';
          ctx.lineWidth = 2.5;
          ctx.shadowColor = '#22c55e';
          ctx.shadowBlur = 18;
          ctx.strokeRect(segment.x * tile - 2, segment.y * tile - 2, tile + 4, tile + 4);
        }
      } else {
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
