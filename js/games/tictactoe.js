/**
 * PlayMiniHub - Tic Tac Toe Engine
 * Supports:
 *  1. Single Player vs AI (Easy, Medium, Unbeatable Minimax)
 *  2. 2 Players Local Pass & Play on 1 Computer
 * Pure ES6+ Vanilla JavaScript
 */

class TicTacToeGame {
  constructor() {
    this.boardEl = document.getElementById('tttBoard');
    if (!this.boardEl) return;

    // Mode Selector Elements
    this.modeAiBtn = document.getElementById('modeAiBtn');
    this.modePvpBtn = document.getElementById('modePvpBtn');
    this.aiDifficultyWrap = document.getElementById('aiDifficultyWrap');
    this.pvpIndicatorWrap = document.getElementById('pvpIndicatorWrap');
    this.tttModeBadge = document.getElementById('tttModeBadge');
    this.scoreLabel1 = document.getElementById('scoreLabel1');
    this.scoreLabel2 = document.getElementById('scoreLabel2');

    // Control & Status Elements
    this.statusTextEl = document.getElementById('turnStatus');
    this.diffSelectEl = document.getElementById('difficultySelect');
    this.restartBtn = document.getElementById('restartBtn');
    this.winsValEl = document.getElementById('winsCount');
    this.lossesValEl = document.getElementById('lossesCount');
    this.drawsValEl = document.getElementById('drawsCount');
    this.totalWinsEl = document.getElementById('totalWins');

    // Winning combos
    this.winningCombinations = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
      [0, 4, 8], [2, 4, 6]             // Diagonals
    ];

    // State
    this.gameMode = 'ai'; // 'ai' (Player vs CPU) or 'pvp' (2 Players Local on 1 PC)
    this.board = Array(9).fill(null);
    this.currentPlayer = 'X';
    this.isGameActive = true;
    this.difficulty = this.diffSelectEl ? this.diffSelectEl.value : 'hard';

    // Stats
    this.stats = {
      wins: 0,
      losses: 0,
      draws: 0,
      totalWins: window.StorageUtil ? window.StorageUtil.get('pmh_ttt_total_wins', 0) : 0
    };

    this.init();
  }

  init() {
    this.renderBoard();
    this.updateStatsDisplay();
    this.setupEventListeners();
    this.setMode('ai');
  }

  setMode(mode) {
    this.gameMode = mode;

    if (mode === 'ai') {
      if (this.modeAiBtn) {
        this.modeAiBtn.classList.add('active');
        this.modeAiBtn.setAttribute('aria-selected', 'true');
      }
      if (this.modePvpBtn) {
        this.modePvpBtn.classList.remove('active');
        this.modePvpBtn.setAttribute('aria-selected', 'false');
      }
      if (this.aiDifficultyWrap) this.aiDifficultyWrap.style.display = 'flex';
      if (this.pvpIndicatorWrap) this.pvpIndicatorWrap.style.display = 'none';
      if (this.tttModeBadge) {
        this.tttModeBadge.textContent = 'vs CPU';
        this.tttModeBadge.className = 'badge badge-featured';
      }
      if (this.scoreLabel1) this.scoreLabel1.textContent = 'You (X)';
      if (this.scoreLabel2) this.scoreLabel2.textContent = 'CPU (O)';
    } else {
      // 2 Players Local
      if (this.modePvpBtn) {
        this.modePvpBtn.classList.add('active');
        this.modePvpBtn.setAttribute('aria-selected', 'true');
      }
      if (this.modeAiBtn) {
        this.modeAiBtn.classList.remove('active');
        this.modeAiBtn.setAttribute('aria-selected', 'false');
      }
      if (this.aiDifficultyWrap) this.aiDifficultyWrap.style.display = 'none';
      if (this.pvpIndicatorWrap) this.pvpIndicatorWrap.style.display = 'flex';
      if (this.tttModeBadge) {
        this.tttModeBadge.textContent = '2 Players';
        this.tttModeBadge.className = 'badge badge-hot';
      }
      if (this.scoreLabel1) this.scoreLabel1.textContent = 'Player 1 (X)';
      if (this.scoreLabel2) this.scoreLabel2.textContent = 'Player 2 (O)';
    }

    this.stats.wins = 0;
    this.stats.losses = 0;
    this.stats.draws = 0;
    this.updateStatsDisplay();
    this.resetGame();
  }

  renderBoard() {
    this.boardEl.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const cell = document.createElement('button');
      cell.className = 'ttt-cell';
      cell.setAttribute('data-index', i);
      cell.setAttribute('aria-label', `Row ${Math.floor(i / 3) + 1}, Column ${(i % 3) + 1}, Empty`);
      this.boardEl.appendChild(cell);
    }
  }

  setupEventListeners() {
    // Mode Buttons
    if (this.modeAiBtn) {
      this.modeAiBtn.addEventListener('click', () => {
        if (window.SoundFX) window.SoundFX.playClick();
        this.setMode('ai');
      });
    }

    if (this.modePvpBtn) {
      this.modePvpBtn.addEventListener('click', () => {
        if (window.SoundFX) window.SoundFX.playClick();
        this.setMode('pvp');
      });
    }

    // Cell Clicks
    this.boardEl.addEventListener('click', (e) => {
      const cell = e.target.closest('.ttt-cell');
      if (!cell || !this.isGameActive) return;

      const idx = parseInt(cell.getAttribute('data-index'), 10);
      if (this.board[idx] !== null) return;

      if (this.gameMode === 'ai') {
        // Only allow human click on 'X' turn
        if (this.currentPlayer === 'X') {
          this.makeMove(idx, 'X');
        }
      } else {
        // 2-Player Local Pass & Play: alternate between X and O
        this.makeMove(idx, this.currentPlayer);
      }
    });

    // Difficulty selector
    if (this.diffSelectEl) {
      this.diffSelectEl.addEventListener('change', (e) => {
        this.difficulty = e.target.value;
        if (window.SoundFX) window.SoundFX.playClick();
        this.resetGame();
      });
    }

    // Restart button
    if (this.restartBtn) {
      this.restartBtn.addEventListener('click', () => {
        if (window.SoundFX) window.SoundFX.playClick();
        this.resetGame();
      });
    }
  }

  resetGame() {
    this.board = Array(9).fill(null);
    this.currentPlayer = 'X';
    this.isGameActive = true;

    const cells = this.boardEl.querySelectorAll('.ttt-cell');
    cells.forEach((cell, idx) => {
      cell.textContent = '';
      cell.className = 'ttt-cell';
      cell.setAttribute('aria-label', `Row ${Math.floor(idx / 3) + 1}, Column ${(idx % 3) + 1}, Empty`);
    });

    this.updateTurnStatusUI();
  }

  updateTurnStatusUI() {
    if (!this.statusTextEl) return;

    if (this.gameMode === 'ai') {
      if (this.currentPlayer === 'X') {
        this.statusTextEl.textContent = 'Your Turn (X)';
        this.statusTextEl.style.color = 'var(--accent-cyan)';
      } else {
        this.statusTextEl.textContent = 'AI is thinking...';
        this.statusTextEl.style.color = 'var(--accent-purple)';
      }
    } else {
      // 2 Players Mode
      if (this.currentPlayer === 'X') {
        this.statusTextEl.textContent = "Player 1's Turn (X)";
        this.statusTextEl.style.color = 'var(--accent-cyan)';
      } else {
        this.statusTextEl.textContent = "Player 2's Turn (O)";
        this.statusTextEl.style.color = 'var(--accent-purple)';
      }
    }
  }

  makeMove(index, player) {
    if (this.board[index] !== null || !this.isGameActive) return;

    this.board[index] = player;
    const cell = this.boardEl.querySelector(`[data-index="${index}"]`);
    if (cell) {
      cell.textContent = player;
      cell.classList.add('taken', player.toLowerCase());
      cell.setAttribute('aria-label', `Cell ${index + 1}, ${player}`);
    }

    if (window.SoundFX) window.SoundFX.playMove();

    // Check Win/Draw
    const winResult = this.checkWin(this.board, player);
    if (winResult) {
      this.handleGameEnd(player, winResult.combo);
      return;
    }

    if (this.isBoardFull(this.board)) {
      this.handleGameEnd('draw');
      return;
    }

    // Switch turn
    this.currentPlayer = (player === 'X') ? 'O' : 'X';
    this.updateTurnStatusUI();

    // If AI Mode and now O's turn, trigger CPU
    if (this.gameMode === 'ai' && this.currentPlayer === 'O') {
      setTimeout(() => this.triggerAIMove(), 320);
    }
  }

  triggerAIMove() {
    if (!this.isGameActive || this.gameMode !== 'ai') return;
    const aiMoveIndex = this.getAIMove();
    if (aiMoveIndex !== null && aiMoveIndex !== undefined) {
      this.makeMove(aiMoveIndex, 'O');
    }
  }

  getAIMove() {
    const available = this.getAvailableIndices(this.board);
    if (available.length === 0) return null;

    if (this.difficulty === 'easy') {
      return available[Math.floor(Math.random() * available.length)];
    }

    if (this.difficulty === 'medium') {
      // 1. Can AI win?
      for (let idx of available) {
        const boardCopy = [...this.board];
        boardCopy[idx] = 'O';
        if (this.checkWin(boardCopy, 'O')) return idx;
      }
      // 2. Can Player win? Block them
      for (let idx of available) {
        const boardCopy = [...this.board];
        boardCopy[idx] = 'X';
        if (this.checkWin(boardCopy, 'X')) return idx;
      }
      // 3. Take center if open
      if (available.includes(4) && Math.random() < 0.6) return 4;
      // 4. Otherwise random
      return available[Math.floor(Math.random() * available.length)];
    }

    // 'hard': Unbeatable Minimax
    return this.findBestMinimaxMove();
  }

  findBestMinimaxMove() {
    let bestVal = -Infinity;
    let bestMove = null;
    const available = this.getAvailableIndices(this.board);

    if (available.length === 9) {
      return 4; // center opening
    }

    for (let idx of available) {
      this.board[idx] = 'O';
      const moveVal = this.minimax(this.board, 0, false, -Infinity, Infinity);
      this.board[idx] = null;

      if (moveVal > bestVal) {
        bestVal = moveVal;
        bestMove = idx;
      }
    }
    return bestMove;
  }

  minimax(board, depth, isMaximizing, alpha, beta) {
    if (this.checkWin(board, 'O')) return 10 - depth;
    if (this.checkWin(board, 'X')) return depth - 10;
    if (this.isBoardFull(board)) return 0;

    const available = this.getAvailableIndices(board);

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (let idx of available) {
        board[idx] = 'O';
        const evaluation = this.minimax(board, depth + 1, false, alpha, beta);
        board[idx] = null;
        maxEval = Math.max(maxEval, evaluation);
        alpha = Math.max(alpha, evaluation);
        if (beta <= alpha) break;
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (let idx of available) {
        board[idx] = 'X';
        const evaluation = this.minimax(board, depth + 1, true, alpha, beta);
        board[idx] = null;
        minEval = Math.min(minEval, evaluation);
        beta = Math.min(beta, evaluation);
        if (beta <= alpha) break;
      }
      return minEval;
    }
  }

  getAvailableIndices(board) {
    const indices = [];
    board.forEach((val, i) => {
      if (val === null) indices.push(i);
    });
    return indices;
  }

  isBoardFull(board) {
    return board.every(val => val !== null);
  }

  checkWin(board, player) {
    for (let combo of this.winningCombinations) {
      const [a, b, c] = combo;
      if (board[a] === player && board[b] === player && board[c] === player) {
        return { winner: player, combo };
      }
    }
    return null;
  }

  handleGameEnd(winner, winningCombo = null) {
    this.isGameActive = false;

    if (this.gameMode === 'ai') {
      if (winner === 'X') {
        this.stats.wins++;
        this.stats.totalWins++;
        if (window.StorageUtil) window.StorageUtil.set('pmh_ttt_total_wins', this.stats.totalWins);
        if (this.statusTextEl) {
          this.statusTextEl.textContent = '🎉 You Won!';
          this.statusTextEl.style.color = 'var(--accent-emerald)';
        }
        if (window.SoundFX) window.SoundFX.playWin();
      } else if (winner === 'O') {
        this.stats.losses++;
        if (this.statusTextEl) {
          this.statusTextEl.textContent = 'CPU Won!';
          this.statusTextEl.style.color = 'var(--accent-pink)';
        }
        if (window.SoundFX) window.SoundFX.playGameOver();
      } else {
        this.stats.draws++;
        if (this.statusTextEl) {
          this.statusTextEl.textContent = "It's a Draw!";
          this.statusTextEl.style.color = 'var(--accent-amber)';
        }
        if (window.SoundFX) window.SoundFX.playClick();
      }
    } else {
      // 2 Players Mode
      if (winner === 'X') {
        this.stats.wins++; // Player 1
        if (this.statusTextEl) {
          this.statusTextEl.textContent = '🎉 Player 1 (X) Won!';
          this.statusTextEl.style.color = 'var(--accent-emerald)';
        }
        if (window.SoundFX) window.SoundFX.playWin();
      } else if (winner === 'O') {
        this.stats.losses++; // Player 2
        if (this.statusTextEl) {
          this.statusTextEl.textContent = '🎉 Player 2 (O) Won!';
          this.statusTextEl.style.color = 'var(--accent-purple)';
        }
        if (window.SoundFX) window.SoundFX.playWin();
      } else {
        this.stats.draws++;
        if (this.statusTextEl) {
          this.statusTextEl.textContent = "It's a Draw!";
          this.statusTextEl.style.color = 'var(--accent-amber)';
        }
        if (window.SoundFX) window.SoundFX.playClick();
      }
    }

    // Highlight winning row
    if (winningCombo) {
      winningCombo.forEach(idx => {
        const cell = this.boardEl.querySelector(`[data-index="${idx}"]`);
        if (cell) cell.classList.add('winning-cell');
      });
    }

    this.updateStatsDisplay();
  }

  updateStatsDisplay() {
    if (this.winsValEl) this.winsValEl.textContent = this.stats.wins;
    if (this.lossesValEl) this.lossesValEl.textContent = this.stats.losses;
    if (this.drawsValEl) this.drawsValEl.textContent = this.stats.draws;
    if (this.totalWinsEl) this.totalWinsEl.textContent = this.stats.totalWins;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new TicTacToeGame();
});
