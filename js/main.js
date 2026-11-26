/**
 * PlayMiniHub - Main Shared Utilities & Audio Engine
 * Pure ES6+ Vanilla JavaScript
 */

// ---------------------------------------------------------------------------
// 1. Safe LocalStorage Wrapper
// ---------------------------------------------------------------------------
const StorageUtil = {
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      if (item === null) return defaultValue;
      return JSON.parse(item);
    } catch (err) {
      console.warn(`StorageUtil.get failed for key "${key}":`, err);
      return defaultValue;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.warn(`StorageUtil.set failed for key "${key}":`, err);
      return false;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (err) {
      console.warn(`StorageUtil.remove failed for key "${key}":`, err);
      return false;
    }
  }
};

// ---------------------------------------------------------------------------
// 2. Web Audio API Procedural Sound Synthesizer
// ---------------------------------------------------------------------------
class SoundFXEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = StorageUtil.get('pmh_audio_muted', false);
    this.initialized = false;
    this._initUserGestureListener();
  }

  _initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _initUserGestureListener() {
    const unlockAudio = () => {
      this._initContext();
      this.initialized = true;
      ['click', 'touchstart', 'keydown'].forEach(evt => {
        document.removeEventListener(evt, unlockAudio);
      });
    };
    ['click', 'touchstart', 'keydown'].forEach(evt => {
      document.addEventListener(evt, unlockAudio, { once: true, passive: true });
    });
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    StorageUtil.set('pmh_audio_muted', this.isMuted);
    this.updateSoundButtons();
    return this.isMuted;
  }

  setMute(muted) {
    this.isMuted = !!muted;
    StorageUtil.set('pmh_audio_muted', this.isMuted);
    this.updateSoundButtons();
  }

  updateSoundButtons() {
    const buttons = document.querySelectorAll('.sound-toggle-btn');
    buttons.forEach(btn => {
      if (this.isMuted) {
        btn.classList.remove('active');
        btn.setAttribute('aria-label', 'Sound Muted. Click to Unmute');
        btn.innerHTML = `
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="1" y1="1" x2="23" y2="23"></line>
            <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"></path>
            <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"></path>
            <line x1="12" y1="19" x2="12" y2="23"></line>
            <line x1="8" y1="23" x2="16" y2="23"></line>
          </svg>
        `;
      } else {
        btn.classList.add('active');
        btn.setAttribute('aria-label', 'Sound Enabled. Click to Mute');
        btn.innerHTML = `
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
          </svg>
        `;
      }
    });
  }

  // --- Sound Generation Methods ---
  playTone(freq, type = 'sine', duration = 0.1, gainVal = 0.15) {
    if (this.isMuted) return;
    try {
      this._initContext();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      // Ignore audio synthesis errors on locked browsers
    }
  }

  playClick() {
    if (this.isMuted) return;
    try {
      this._initContext();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.04);
    } catch (e) {}
  }

  playMove() {
    this.playTone(320, 'sine', 0.06, 0.1);
  }

  playScore() {
    if (this.isMuted) return;
    try {
      this._initContext();
      if (!this.ctx) return;
      const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          this.playTone(freq, 'sine', 0.09, 0.18);
        }, idx * 60);
      });
    } catch (e) {}
  }

  playWin() {
    if (this.isMuted) return;
    try {
      this._initContext();
      if (!this.ctx) return;
      const melody = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      melody.forEach((freq, idx) => {
        setTimeout(() => {
          this.playTone(freq, 'triangle', 0.18, 0.22);
        }, idx * 90);
      });
    } catch (e) {}
  }

  playGameOver() {
    if (this.isMuted) return;
    try {
      this._initContext();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(280, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(70, this.ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.35);
    } catch (e) {}
  }

  playMerge() {
    if (this.isMuted) return;
    try {
      this._initContext();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, this.ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch (e) {}
  }

  playMatch() {
    this.playScore();
  }

  playMismatch() {
    if (this.isMuted) return;
    try {
      this._initContext();
      if (!this.ctx) return;
      this.playTone(180, 'square', 0.12, 0.08);
    } catch (e) {}
  }
}

// ---------------------------------------------------------------------------
// 5. Fullscreen Controller (HTML5 Fullscreen API + Mobile CSS Fallback)
// ---------------------------------------------------------------------------
function initFullscreenController() {
  const fullscreenBtns = document.querySelectorAll('.fullscreen-toggle-btn');
  if (!fullscreenBtns.length) return;

  const updateButtonState = (btn, isFs) => {
    btn.setAttribute('aria-pressed', String(isFs));
    btn.setAttribute('title', isFs ? 'Exit Fullscreen' : 'Enter Fullscreen');
    btn.innerHTML = isFs ? `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="4 14 10 14 10 20"></polyline>
        <polyline points="20 10 14 10 14 4"></polyline>
        <line x1="14" y1="10" x2="21" y2="3"></line>
        <line x1="3" y1="21" x2="10" y2="14"></line>
      </svg>
      <span>Exit Full</span>
    ` : `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="15 3 21 3 21 9"></polyline>
        <polyline points="9 21 3 21 3 15"></polyline>
        <line x1="21" y1="3" x2="14" y2="10"></line>
        <line x1="3" y1="21" x2="10" y2="14"></line>
      </svg>
      <span>Full Screen</span>
    `;
  };

  fullscreenBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const stage = btn.closest('.game-stage') || document.querySelector('.game-stage');
      if (!stage) return;

      const isFs = stage.classList.contains('is-fullscreen') || !!document.fullscreenElement;

      if (!isFs) {
        // Enter Fullscreen
        stage.classList.add('is-fullscreen');
        document.body.classList.add('has-fullscreen-game');
        updateButtonState(btn, true);

        if (stage.requestFullscreen) {
          stage.requestFullscreen().catch(() => {});
        } else if (stage.webkitRequestFullscreen) {
          stage.webkitRequestFullscreen();
        }
        if (window.SoundFX) window.SoundFX.playClick();
      } else {
        // Exit Fullscreen
        stage.classList.remove('is-fullscreen');
        document.body.classList.remove('has-fullscreen-game');
        updateButtonState(btn, false);

        if (document.exitFullscreen && document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        } else if (document.webkitExitFullscreen && document.webkitFullscreenElement) {
          document.webkitExitFullscreen();
        }
        if (window.SoundFX) window.SoundFX.playClick();
      }
    });
  });

  // Listen for native escape key or OS fullscreen exit
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(evt => {
    document.addEventListener(evt, () => {
      const isNativeFs = !!document.fullscreenElement || !!document.webkitFullscreenElement;
      if (!isNativeFs) {
        document.querySelectorAll('.game-stage').forEach(stage => {
          stage.classList.remove('is-fullscreen');
        });
        document.body.classList.remove('has-fullscreen-game');
        fullscreenBtns.forEach(b => updateButtonState(b, false));
      }
    });
  });
}

// Global Sound Instance
const SoundFX = new SoundFXEngine();
window.SoundFX = SoundFX;
window.StorageUtil = StorageUtil;
window.initFullscreenController = initFullscreenController;

// ---------------------------------------------------------------------------
// 3. UI Helpers: Toasts & Nav Setup
// ---------------------------------------------------------------------------
function showToast(message, type = 'info', duration = 3000) {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', 'alert');

  const iconSvg = type === 'success' 
    ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
    : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00f0ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;

  toast.innerHTML = `${iconSvg}<span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 250);
  }, duration);
}
window.showToast = showToast;

// ---------------------------------------------------------------------------
// 4. Mobile Drawer & Navigation Initialization
// ---------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  // Sync Audio Buttons
  SoundFX.updateSoundButtons();
  document.querySelectorAll('.sound-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      SoundFX.toggleMute();
      SoundFX.playClick();
    });
  });

  // Mobile Drawer Toggle
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (hamburgerBtn && mobileDrawer) {
    const toggleDrawer = (open) => {
      const isOpen = open !== undefined ? open : !mobileDrawer.classList.contains('open');
      hamburgerBtn.classList.toggle('open', isOpen);
      hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
      mobileDrawer.classList.toggle('open', isOpen);
      if (isOpen) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    };

    hamburgerBtn.addEventListener('click', () => toggleDrawer());

    // Close on link click
    mobileDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => toggleDrawer(false));
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
        toggleDrawer(false);
      }
    });

    // Close on click outside
    document.addEventListener('click', (e) => {
      if (mobileDrawer.classList.contains('open') && 
          !mobileDrawer.contains(e.target) && 
          !hamburgerBtn.contains(e.target)) {
        toggleDrawer(false);
      }
    });
  }

  // Active Link Highlighting
  const currentPath = window.location.pathname.replace(/\/index\.html$/, '/');
  document.querySelectorAll('.nav-link').forEach(link => {
    const linkPath = link.getAttribute('href');
    if (!linkPath) return;

    // Normalizing relative links for comparison
    const url = new URL(linkPath, window.location.href);
    if (url.pathname === currentPath || (currentPath.endsWith('/') && url.pathname.endsWith('/index.html'))) {
      link.classList.add('active');
    }
  });

  // Initialize Fullscreen Toggle Buttons
  initFullscreenController();

  // Remove any skeleton elements once initialized
  document.querySelectorAll('.initial-skeleton').forEach(el => {
    el.classList.remove('skeleton', 'initial-skeleton');
  });
});
