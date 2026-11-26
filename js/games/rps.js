/**
 * PlayMiniHub - Rock Paper Scissors Game Engine
 * Pure ES6+ Vanilla JavaScript
 */

class RockPaperScissorsGame {
  constructor() {
    this.playerIconEl = document.getElementById('playerChoiceIcon');
    this.cpuIconEl = document.getElementById('cpuChoiceIcon');
    this.roundBannerEl = document.getElementById('roundBanner');
    this.streakValEl = document.getElementById('currentStreak');
    this.bestStreakEl = document.getElementById('bestStreak');
    this.winsValEl = document.getElementById('winsCount');
    this.lossesValEl = document.getElementById('lossesCount');
    this.drawsValEl = document.getElementById('drawsCount');
    this.historyListEl = document.getElementById('rpsHistoryList');
    this.restartBtn = document.getElementById('restartBtn');

    this.choices = ['rock', 'paper', 'scissors'];
    this.icons = {
      rock: '✊',
      paper: '✋',
      scissors: '✌️'
    };

    // State
    this.isResolving = false;
    this.streak = 0;
    this.bestStreak = window.StorageUtil ? window.StorageUtil.get('pmh_rps_best_streak', 0) : 0;
    this.wins = 0;
    this.losses = 0;
    this.draws = 0;
    this.roundCount = 0;
    this.history = [];

    this.init();
  }

  init() {
    this.updateStatsDisplay();
    this.setupEventListeners();
  }

  playRound(playerChoice) {
    if (this.isResolving) return;
    this.isResolving = true;
    this.roundCount++;

    // Display Player Choice
    if (this.playerIconEl) {
      this.playerIconEl.textContent = this.icons[playerChoice];
    }
    document.querySelectorAll('.duel-combatant').forEach(c => c.classList.remove('winner'));

    if (this.roundBannerEl) {
      this.roundBannerEl.className = 'rps-round-banner';
      this.roundBannerEl.textContent = 'Opponent choosing...';
    }

    if (window.SoundFX) window.SoundFX.playMove();

    // Animated suspense cycling for CPU
    let cycleCount = 0;
    const cycleInterval = setInterval(() => {
      const randomIcon = this.icons[this.choices[cycleCount % 3]];
      if (this.cpuIconEl) this.cpuIconEl.textContent = randomIcon;
      cycleCount++;
    }, 80);

    setTimeout(() => {
      clearInterval(cycleInterval);

      // Determine CPU choice
      const cpuChoice = this.choices[Math.floor(Math.random() * this.choices.length)];
      if (this.cpuIconEl) this.cpuIconEl.textContent = this.icons[cpuChoice];

      // Determine outcome
      this.resolveOutcome(playerChoice, cpuChoice);
      this.isResolving = false;
    }, 640);
  }

  resolveOutcome(playerChoice, cpuChoice) {
    let result = ''; // 'win', 'lose', 'draw'

    if (playerChoice === cpuChoice) {
      result = 'draw';
    } else if (
      (playerChoice === 'rock' && cpuChoice === 'scissors') ||
      (playerChoice === 'paper' && cpuChoice === 'rock') ||
      (playerChoice === 'scissors' && cpuChoice === 'paper')
    ) {
      result = 'win';
    } else {
      result = 'lose';
    }

    const playerBox = document.getElementById('playerCombatant');
    const cpuBox = document.getElementById('cpuCombatant');

    if (result === 'win') {
      this.wins++;
      this.streak++;
      if (this.streak > this.bestStreak) {
        this.bestStreak = this.streak;
        if (window.StorageUtil) window.StorageUtil.set('pmh_rps_best_streak', this.bestStreak);
      }
      if (playerBox) playerBox.classList.add('winner');
      if (this.roundBannerEl) {
        this.roundBannerEl.className = 'rps-round-banner banner-win';
        this.roundBannerEl.textContent = `You Win! ${this.capitalize(playerChoice)} beats ${this.capitalize(cpuChoice)}`;
      }
      if (window.SoundFX) window.SoundFX.playWin();
    } else if (result === 'lose') {
      this.losses++;
      this.streak = 0;
      if (cpuBox) cpuBox.classList.add('winner');
      if (this.roundBannerEl) {
        this.roundBannerEl.className = 'rps-round-banner banner-lose';
        this.roundBannerEl.textContent = `You Lose! ${this.capitalize(cpuChoice)} beats ${this.capitalize(playerChoice)}`;
      }
      if (window.SoundFX) window.SoundFX.playGameOver();
    } else {
      this.draws++;
      if (this.roundBannerEl) {
        this.roundBannerEl.className = 'rps-round-banner banner-draw';
        this.roundBannerEl.textContent = `It's a Draw! Both picked ${this.capitalize(playerChoice)}`;
      }
      if (window.SoundFX) window.SoundFX.playClick();
    }

    this.addHistoryEntry(playerChoice, cpuChoice, result);
    this.updateStatsDisplay();
  }

  capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  addHistoryEntry(playerChoice, cpuChoice, result) {
    this.history.unshift({
      round: this.roundCount,
      player: this.icons[playerChoice],
      cpu: this.icons[cpuChoice],
      result
    });

    if (this.history.length > 8) {
      this.history.pop();
    }

    this.renderHistory();
  }

  renderHistory() {
    if (!this.historyListEl) return;
    this.historyListEl.innerHTML = this.history.map(item => {
      let badgeClass = 'badge-category';
      let text = 'DRAW';
      if (item.result === 'win') {
        badgeClass = 'badge-new';
        text = 'WIN';
      } else if (item.result === 'lose') {
        badgeClass = 'badge-hot';
        text = 'LOSS';
      }

      return `
        <div class="rps-history-item">
          <span>#${item.round}: You ${item.player} vs ${item.cpu} CPU</span>
          <span class="badge ${badgeClass}">${text}</span>
        </div>
      `;
    }).join('');
  }

  updateStatsDisplay() {
    if (this.streakValEl) this.streakValEl.textContent = this.streak;
    if (this.bestStreakEl) this.bestStreakEl.textContent = this.bestStreak;
    if (this.winsValEl) this.winsValEl.textContent = this.wins;
    if (this.lossesValEl) this.lossesValEl.textContent = this.losses;
    if (this.drawsValEl) this.drawsValEl.textContent = this.draws;
  }

  resetAll() {
    this.streak = 0;
    this.wins = 0;
    this.losses = 0;
    this.draws = 0;
    this.roundCount = 0;
    this.history = [];
    if (this.playerIconEl) this.playerIconEl.textContent = '❔';
    if (this.cpuIconEl) this.cpuIconEl.textContent = '❔';
    if (this.roundBannerEl) {
      this.roundBannerEl.className = 'rps-round-banner';
      this.roundBannerEl.textContent = 'Pick your weapon to begin!';
    }
    document.querySelectorAll('.duel-combatant').forEach(c => c.classList.remove('winner'));
    this.updateStatsDisplay();
    this.renderHistory();
  }

  setupEventListeners() {
    // Buttons
    document.querySelectorAll('.rps-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const choice = btn.getAttribute('data-choice');
        if (choice) this.playRound(choice);
      });
    });

    // Keyboard Shortcuts: R, P, S
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      const key = e.key.toLowerCase();
      if (key === 'r') this.playRound('rock');
      else if (key === 'p') this.playRound('paper');
      else if (key === 's') this.playRound('scissors');
    });

    // Reset Button
    if (this.restartBtn) {
      this.restartBtn.addEventListener('click', () => {
        if (window.SoundFX) window.SoundFX.playClick();
        this.resetAll();
      });
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new RockPaperScissorsGame();
});
