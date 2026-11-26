# PlayMiniHub 🎮

> **Instant Browser Mini-Games — Zero Downloads, Zero Sign-Up, Pure Performance.**

PlayMiniHub is a complete, production-grade, multi-page static web gaming portal built with pure HTML5, CSS3, and modern ES6+ Vanilla JavaScript. It requires zero frameworks, zero external paid libraries, and zero build steps.

---

## 🌟 Features

- **5 Complete Playable Games**:
  - 🐍 **Snake**: HTML5 canvas engine with smooth grid movement, responsive d-pad & touch gestures, anti-180° reversal protection, and score acceleration.
  - ⭕ **Tic Tac Toe vs AI**: 3×3 grid featuring Easy, Medium tactical, and Unbeatable Minimax AI with win streak tracking and winning row highlights.
  - 🔢 **2048**: Authentic 4×4 tile-merging mechanics, strict single-merge rules, 90/10 spawn distribution, and 2048 victory detection with freeplay continuation.
  - 🃏 **Memory Card Match**: 4×4 (16 cards) and 6×4 (24 cards) grid modes with CSS 3D card flips, move counting, live timer, and personal record tracking.
  - ✊ **Rock Paper Scissors**: Interactive choices (with keyboard shortcuts `R`, `P`, `S`), animated CPU reveals, round history logs, and win streaks.
- **Audio Synthesizer (Web Audio API)**:
  - Custom procedural retro SFX (click, score, win, game over) created purely through Web Audio API oscillators—zero external `.mp3` or `.wav` dependencies.
  - Global audio mute toggle persisted in `localStorage`.
- **Theme & Design System**:
  - Deep obsidian dark background (`#0b0f19`), elevated card surfaces (`#131a2a`), subtle glassmorphism (`rgba(255, 255, 255, 0.08)`), and electric neon cyan (`#00f0ff`), purple (`#a855f7`), and emerald (`#22c55e`) accents.
  - Fluid mobile-first responsive layout with zero horizontal overflow.
  - Full `prefers-reduced-motion` compliance.
- **SEO & Social Optimization**:
  - Dedicated pages for every game (`games/*.html`) with Open Graph tags, canonical links, and valid schema.org `VideoGame` JSON-LD structured data.
  - `sitemap.xml` and `robots.txt` configured for search engine crawl efficiency.
- **Monetization-Ready Ad Containers**:
  - Structured, CLS-guarded `<div data-ad-slot="...">` containers with fixed minimum heights and subtle labels ("Advertisement Space Reserved").
  - Zero fake ads or intrusive popups; 100% compliant with standard ad networks (Google AdSense, Mediavine, etc.).
- **Info & Legal Compliance**:
  - Interactive Contact form with client-side validation and feedback states.
  - Privacy policy disclosing browser `localStorage` usage and future third-party advertising cookies.
  - Terms of Service for browser gaming.

---

## 📁 Project Structure

```
playminihub/
├── index.html                    # Homepage & game discovery catalog
├── robots.txt                    # Search crawler rules
├── sitemap.xml                   # XML sitemap for all pages
├── netlify.toml                  # Netlify build, security, and cache headers
├── README.md                     # Setup, architecture & deployment guide
├── assets/
│   └── favicon.svg               # Custom neon SVG gamepad favicon
├── css/
│   └── styles.css                # Global design system, neon theme & responsive layout
├── js/
│   ├── main.js                   # Shared navbar, audio engine, LocalStorage, loading state
│   ├── home.js                   # Game catalog data, live search & category filters
│   └── games/
│       ├── snake.js              # Snake canvas game engine
│       ├── tictactoe.js          # Tic Tac Toe minimax AI engine
│       ├── game2048.js           # 2048 tile-merging engine
│       ├── memory.js             # Memory card flip matching engine
│       └── rps.js                # Rock Paper Scissors engine
├── games/
│   ├── snake.html                # Dedicated SEO page for Snake
│   ├── tictactoe.html            # Dedicated SEO page for Tic Tac Toe
│   ├── 2048.html                 # Dedicated SEO page for 2048
│   ├── memory.html               # Dedicated SEO page for Memory Card Match
│   └── rock-paper-scissors.html  # Dedicated SEO page for Rock Paper Scissors
└── pages/
    ├── about.html                # About Us & vision
    ├── contact.html              # Contact Us form with validation
    ├── privacy.html              # Privacy Policy (localStorage & ad cookies)
    └── terms.html                # Terms of Service
```

---

## 🚀 Running Locally

No npm build or compile steps are needed. You can run PlayMiniHub with any standard local HTTP server:

### Option 1: Python 3
```bash
cd playminihub
python -m http.server 8080
```
Open [http://localhost:8080](http://localhost:8080) in your browser.

### Option 2: Node.js (npx serve)
```bash
cd playminihub
npx serve .
```

### Option 3: VS Code Live Server
Right-click `index.html` inside VS Code and choose **"Open with Live Server"**.

---

## 🚢 GitHub to Netlify Deployment

1. **Initialize Git Repository & Commit**:
   ```bash
   cd playminihub
   git init
   git add .
   git commit -m "Initial commit of PlayMiniHub static gaming portal"
   ```

2. **Push to GitHub**:
   - Create a new repository on [GitHub](https://github.com/new) named `playminihub`.
   - Push your code:
     ```bash
     git remote add origin https://github.com/YOUR_USERNAME/playminihub.git
     git branch -M main
     git push -u origin main
     ```

3. **Deploy on Netlify**:
   - Log in to [Netlify](https://app.netlify.com).
   - Click **Add new site** > **Import an existing project**.
   - Select **GitHub** and authorize access to your `playminihub` repository.
   - Netlify will automatically detect the configuration in `netlify.toml`:
     - **Build command**: *(leave blank)*
     - **Publish directory**: `.`
   - Click **Deploy site**. Your site will be live on a custom Netlify subdomain within seconds!

---

## 💰 Monetization Setup (Ad Networks)

PlayMiniHub includes pre-configured, CLS-safe advertisement containers located at:
- `data-ad-slot="top-leaderboard"` (Homepage responsive banner, 728×90 / 320×50)
- `data-ad-slot="in-feed-banner"` (Catalog divider)
- `data-ad-slot="game-sidebar"` (Desktop side panel on game pages, 300×250 / 300×600)
- `data-ad-slot="game-bottom"` (Under game container banner)

### How to insert real ad tags (e.g. Google AdSense):
1. In `index.html` and `games/*.html`, locate the `<div class="ad-container" data-ad-slot="...">` elements.
2. Replace the inner `.ad-placeholder` placeholder markup with your official ad snippet:
   ```html
   <!-- Example Google AdSense replacement -->
   <ins class="adsbygoogle"
        style="display:block"
        data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
        data-ad-slot="YYYYYYYYYY"
        data-ad-format="auto"
        data-full-width-responsive="true"></ins>
   <script>
        (adsbygoogle = window.adsbygoogle || []).push({});
   </script>
   ```
3. Update `netlify.toml` Content-Security-Policy to allow scripts from your ad provider (e.g., `https://pagead2.googlesyndication.com`).

---

## 🛡️ License

MIT License. Free to use, modify, and host for personal and commercial gaming platforms.
