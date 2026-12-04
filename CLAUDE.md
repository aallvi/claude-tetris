# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Tetris in vanilla JS + HTML5 Canvas. No dependencies, no build, no tests, no linter. UI text and README are in Spanish.

## Run

Open `index.html` directly, or serve locally (e.g. `python -m http.server`) and visit `localhost:8000`.

## Architecture

Three files, all loaded by `index.html` (`game.js` via a plain `<script>`, no modules):

- `game.js` — all logic, global script-scope state (`board`, `current`, `next`, `score`, `lines`, `level`, `paused`, `gameOver`, `dropInterval`, ...). Grabs DOM elements by id at load, so ids in `index.html` (`board`, `next-canvas`, `score`, `lines`, `level`, `overlay`, `overlay-title`, `overlay-score`, `restart-btn`, `theme-btn`) must stay in sync.
- `index.html` — canvas (300×600 = `COLS*BLOCK` × `ROWS*BLOCK`), HUD panel, overlay for pause/game over. Changing board size means updating both `COLS/ROWS/BLOCK` in `game.js` and canvas attributes here.
- `style.css` — styling only.

Game flow in `game.js`:
- `init()` resets state and starts the `requestAnimationFrame` `loop`; also used by restart button.
- `loop` accumulates `dt` into `dropAccum` and drops/locks the piece when it exceeds `dropInterval`, then calls `draw()`.
- Lock path: `lockPiece()` → `merge()` → `clearLines()` (scoring, level, `dropInterval`) → `spawn()` (game over if the new piece collides).
- Board cells and piece shapes store color indices (1–7) into `COLORS`/`PIECES`; 0 is empty. Rotation is matrix CW (`rotateCW`) with horizontal-only wall kicks `[0,-1,1,-2,2]` in `tryRotate`.
- Pause/game over cancel the RAF; unpausing re-enters `loop` with a fresh `lastTime`.
- Score: `LINE_SCORES[cleared] * level`, +1 per soft drop cell, +2 per hard drop cell. Level = `floor(lines/10)+1`; `dropInterval = max(100, 1000 - (level-1)*90)`.

Theme: colors live as CSS variables in `style.css` (`:root` = dark default, `[data-theme="light"]` overrides). `applyTheme`/`toggleTheme` in `game.js` set `document.documentElement.dataset.theme`, persist to `localStorage['theme']`, read `--grid` for the canvas grid and redraw. A small inline script in `index.html` `<head>` applies the saved theme before first paint. Key `T` toggles.
