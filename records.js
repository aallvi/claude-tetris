'use strict';

// Tabla de records local (localStorage). Depende de game.js (init, score, lines).
const Records = (() => {
  const KEY = 'tetris.records';
  const MAX = 5;
  const NAME_MAX = 12;

  const startOverlay = document.getElementById('start-overlay');
  const playBtn = document.getElementById('play-btn');
  const startTable = document.getElementById('start-records');
  const startStats = document.getElementById('start-stats');
  const goTable = document.getElementById('gameover-records');
  const goStats = document.getElementById('gameover-stats');
  const form = document.getElementById('name-form');
  const nameInput = document.getElementById('name-input');
  const resetBtns = document.querySelectorAll('.reset-records-btn');

  let data = load();
  let combo = 0;          // locks consecutivos que limpian lineas (partida actual)
  let runBestCombo = 0;
  let pending = null;     // { score, lines } esperando nombre
  let highlight = -1;

  function empty() { return { entries: [], bestCombo: 0, maxLines: 0 }; }

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY));
      if (!raw || typeof raw !== 'object') return empty();
      const entries = Array.isArray(raw.entries) ? raw.entries : [];
      return {
        entries: entries
          .filter(e => e && Number.isFinite(e.score))
          .map(e => ({
            name: String(e.name ?? '').slice(0, NAME_MAX) || 'Anónimo',
            score: e.score,
            lines: Number.isFinite(e.lines) ? e.lines : 0,
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, MAX),
        bestCombo: Number.isFinite(raw.bestCombo) ? raw.bestCombo : 0,
        maxLines: Number.isFinite(raw.maxLines) ? raw.maxLines : 0,
      };
    } catch (e) {
      return empty();
    }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* ignorar */ }
  }

  function qualifies(s) {
    return s > 0 && (data.entries.length < MAX || s > data.entries[data.entries.length - 1].score);
  }

  function cell(tag, text, cls) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }

  function renderTable(table, hl) {
    table.replaceChildren();
    const head = document.createElement('tr');
    ['#', 'Nombre', 'Puntos', 'Líneas'].forEach(t => head.appendChild(cell('th', t)));
    table.appendChild(head);
    if (!data.entries.length) {
      const tr = document.createElement('tr');
      const td = cell('td', 'Sin records todavía', 'empty');
      td.colSpan = 4;
      tr.appendChild(td);
      table.appendChild(tr);
      return;
    }
    data.entries.forEach((e, i) => {
      const tr = document.createElement('tr');
      if (i === hl) tr.className = 'highlight';
      tr.append(
        cell('td', i + 1),
        cell('td', e.name),
        cell('td', e.score.toLocaleString()),
        cell('td', e.lines),
      );
      table.appendChild(tr);
    });
  }

  function renderStats(el) {
    el.textContent = `Mejor combo: ${data.bestCombo} · Líneas máx.: ${data.maxLines}`;
  }

  function render() {
    renderTable(startTable, -1);
    renderStats(startStats);
    renderTable(goTable, highlight);
    renderStats(goStats);
  }

  function cleanName(s) {
    return String(s).replace(/\s+/g, ' ').trim().slice(0, NAME_MAX) || 'Anónimo';
  }

  function commit(name) {
    if (!pending) return;
    const entry = { name: cleanName(name), score: pending.score, lines: pending.lines };
    // inserta tras los de igual puntuacion (el mas antiguo gana empates)
    let idx = data.entries.findIndex(e => e.score < entry.score);
    if (idx === -1) idx = data.entries.length;
    data.entries.splice(idx, 0, entry);
    data.entries.length = Math.min(data.entries.length, MAX);
    highlight = idx;
    pending = null;
    save();
    form.classList.add('hidden');
    render();
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    commit(nameInput.value);
  });

  resetBtns.forEach(btn => btn.addEventListener('click', () => {
    if (!confirm('¿Borrar todos los records?')) return;
    data = empty();
    pending = null;
    highlight = -1;
    form.classList.add('hidden');
    save();
    render();
  }));

  playBtn.addEventListener('click', () => {
    startOverlay.classList.add('hidden');
    init();
  });

  render();

  return {
    // Llamar al inicio de cada partida (init). Guarda como "Anónimo" si quedo pendiente.
    resetRun() {
      commit('');
      combo = 0;
      runBestCombo = 0;
      highlight = -1;
      form.classList.add('hidden');
    },
    // Llamar en cada lock con el numero de lineas limpiadas.
    onLock(cleared) {
      if (cleared > 0) {
        combo++;
        if (combo > runBestCombo) runBestCombo = combo;
      } else {
        combo = 0;
      }
    },
    // Llamar al terminar la partida.
    onGameOver(finalScore, finalLines) {
      if (runBestCombo > data.bestCombo) data.bestCombo = runBestCombo;
      if (finalLines > data.maxLines) data.maxLines = finalLines;
      save();
      highlight = -1;
      if (qualifies(finalScore)) {
        pending = { score: finalScore, lines: finalLines };
        form.classList.remove('hidden');
        nameInput.value = '';
        render();
        nameInput.focus();
      } else {
        pending = null;
        form.classList.add('hidden');
        render();
      }
    },
  };
})();
