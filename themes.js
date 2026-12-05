'use strict';

// Skins: cada tema define colores (indices 1-8; 8 = barra negra), grid y dibujo de bloque.
// Cargado antes de game.js. game.js delega drawBlock/drawGrid en `activeTheme`.

const SKIN_KEY = 'tetris.skin';

function roundRectPath(context, x, y, w, h, r) {
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + w, y, x + w, y + h, r);
  context.arcTo(x + w, y + h, x, y + h, r);
  context.arcTo(x, y + h, x, y, r);
  context.arcTo(x, y, x + w, y, r);
  context.closePath();
}

function gridLines(context, color, width) {
  // COLS/ROWS/BLOCK vienen de game.js (se leen al dibujar, ya cargado)
  context.save();
  context.strokeStyle = color;
  context.lineWidth = width;
  for (let c = 1; c < COLS; c++) {
    context.beginPath();
    context.moveTo(c * BLOCK, 0);
    context.lineTo(c * BLOCK, ROWS * BLOCK);
    context.stroke();
  }
  for (let r = 1; r < ROWS; r++) {
    context.beginPath();
    context.moveTo(0, r * BLOCK);
    context.lineTo(COLS * BLOCK, r * BLOCK);
    context.stroke();
  }
  context.restore();
}

const THEMES = {
  retro: {
    label: 'Retro',
    colors: [null, '#4dd0e1', '#ffd54f', '#ba68c8', '#81c784', '#e57373', '#7986cb', '#ffb74d', '#000000'],
    drawGrid(context) { gridLines(context, '#22222e', 0.5); },
    drawBlock(context, x, y, idx, size, alpha) {
      context.save();
      context.globalAlpha = alpha ?? 1;
      context.fillStyle = this.colors[idx];
      context.fillRect(x * size + 1, y * size + 1, size - 2, size - 2);
      if (idx === 8) {
        context.strokeStyle = '#cfd3e6';
        context.lineWidth = 1;
        context.strokeRect(x * size + 1.5, y * size + 1.5, size - 3, size - 3);
      } else {
        context.fillStyle = 'rgba(255,255,255,0.12)';
        context.fillRect(x * size + 1, y * size + 1, size - 2, 4);
      }
      context.restore();
    },
  },

  neon: {
    label: 'Neon',
    colors: [null, '#00f0ff', '#fff200', '#d400ff', '#39ff14', '#ff2050', '#4d6bff', '#ff8a00', '#000000'],
    drawGrid(context) { gridLines(context, 'rgba(0,240,255,0.10)', 0.5); },
    drawBlock(context, x, y, idx, size, alpha) {
      const color = this.colors[idx];
      const stroke = idx === 8 ? '#ffffff' : color;
      context.save();
      context.globalAlpha = alpha ?? 1;
      context.shadowColor = stroke;
      context.shadowBlur = 12;
      context.fillStyle = idx === 8 ? '#000000' : 'rgba(0,0,0,0.85)';
      context.fillRect(x * size + 2, y * size + 2, size - 4, size - 4);
      context.strokeStyle = stroke;
      context.lineWidth = 2;
      context.strokeRect(x * size + 3, y * size + 3, size - 6, size - 6);
      if (idx !== 8) {
        context.shadowBlur = 0;
        context.fillStyle = color;
        context.globalAlpha = (alpha ?? 1) * 0.35;
        context.fillRect(x * size + 6, y * size + 6, size - 12, size - 12);
      }
      context.restore();
    },
  },

  pastel: {
    label: 'Pastel',
    colors: [null, '#a8e6ef', '#ffe9a8', '#dcb8f0', '#b8e8c0', '#f7b6b6', '#b8c0f0', '#ffd0a0', '#000000'],
    drawGrid(context) { gridLines(context, '#ecdfe9', 0.5); },
    drawBlock(context, x, y, idx, size, alpha) {
      context.save();
      context.globalAlpha = alpha ?? 1;
      const px = x * size + 1.5, py = y * size + 1.5, s = size - 3;
      roundRectPath(context, px, py, s, s, 7);
      context.fillStyle = this.colors[idx];
      context.fill();
      if (idx === 8) {
        context.strokeStyle = '#8a7a99';
        context.lineWidth = 1.5;
        context.stroke();
      } else {
        context.fillStyle = 'rgba(255,255,255,0.45)';
        roundRectPath(context, px + 3, py + 3, s - 6, 5, 2.5);
        context.fill();
      }
      context.restore();
    },
  },

  pixel: {
    label: 'Pixel art',
    colors: [null, '#3cc8dc', '#f5c518', '#a040c8', '#48b848', '#d83838', '#4860c8', '#f08c1c', '#000000'],
    drawGrid(context) { gridLines(context, '#1f1f2b', 1); },
    drawBlock(context, x, y, idx, size, alpha) {
      context.save();
      context.globalAlpha = alpha ?? 1;
      const px = x * size + 1, py = y * size + 1, s = size - 2, u = Math.floor(s / 6);
      context.fillStyle = this.colors[idx];
      context.fillRect(px, py, s, s);
      if (idx === 8) {
        context.fillStyle = '#d0d0e0';
        context.fillRect(px, py, s, u / 2);
        context.fillRect(px, py + s - u / 2, s, u / 2);
        context.fillRect(px, py, u / 2, s);
        context.fillRect(px + s - u / 2, py, u / 2, s);
      } else {
        context.fillStyle = 'rgba(255,255,255,0.45)';
        context.fillRect(px, py, s, u);
        context.fillRect(px, py, u, s);
        context.fillStyle = 'rgba(0,0,0,0.4)';
        context.fillRect(px, py + s - u, s, u);
        context.fillRect(px + s - u, py, u, s);
        // textura: tablero de ajedrez de pixeles
        context.fillStyle = 'rgba(0,0,0,0.14)';
        for (let i = 1; i < 5; i++)
          for (let j = 1; j < 5; j++)
            if ((i + j) % 2 === 0) context.fillRect(px + i * u, py + j * u, u, u);
      }
      context.restore();
    },
  },
};

let activeTheme = THEMES.retro;

function loadSkin() {
  try {
    const v = localStorage.getItem(SKIN_KEY);
    if (v && Object.prototype.hasOwnProperty.call(THEMES, v)) return v;
  } catch (e) { /* localStorage no disponible */ }
  return 'retro';
}

function setSkin(name, persist) {
  if (!Object.prototype.hasOwnProperty.call(THEMES, name)) name = 'retro';
  activeTheme = THEMES[name];
  for (const k of Object.keys(THEMES)) document.body.classList.toggle('skin-' + k, k === name);
  if (persist) {
    try { localStorage.setItem(SKIN_KEY, name); } catch (e) { /* ignorar */ }
  }
  const sel = document.getElementById('skin-select');
  if (sel && sel.value !== name) sel.value = name;
  if (typeof redraw === 'function') redraw();
}

(function initSkinSelector() {
  const sel = document.getElementById('skin-select');
  if (sel) {
    sel.innerHTML = '';
    for (const k of Object.keys(THEMES)) {
      const o = document.createElement('option');
      o.value = k;
      o.textContent = THEMES[k].label;
      sel.appendChild(o);
    }
    sel.addEventListener('change', () => { setSkin(sel.value, true); sel.blur(); });
    // teclas de juego no deben cambiar el select
    sel.addEventListener('keydown', e => {
      if (!['Tab', 'Escape', 'Enter'].includes(e.code)) {
        e.preventDefault();
        sel.blur();
      }
    });
  }
  setSkin(loadSkin(), false);
})();
