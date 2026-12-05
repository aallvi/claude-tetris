'use strict';

// Menú de pausa: nivel inicial, ver controles, reanudar.
// Depende de game.js (togglePause, startLevel, paused, gameOver, overlay).
(function () {
  const resumeBtn = document.getElementById('resume-btn');
  const controlsBtn = document.getElementById('controls-btn');
  const backBtn = document.getElementById('controls-back-btn');
  const controlsView = document.getElementById('controls-view');
  const mainView = document.getElementById('pause-main');
  const extraView = document.getElementById('pause-extra');
  const restart = document.getElementById('restart-btn');
  const select = document.getElementById('start-level-select');

  for (let i = 1; i <= 10; i++) select.add(new Option(i, i));
  select.value = startLevel;
  select.addEventListener('change', () => { startLevel = parseInt(select.value, 10) || 1; });

  function showControls(show) {
    controlsView.hidden = !show;
    mainView.hidden = show;
    extraView.hidden = show;
    restart.hidden = show;
    (show ? backBtn : resumeBtn).focus();
  }

  resumeBtn.addEventListener('click', () => { if (paused) togglePause(); });
  controlsBtn.addEventListener('click', () => showControls(true));
  backBtn.addEventListener('click', () => showControls(false));

  // Al abrir: vista principal con foco en Reanudar. Al cerrar: soltar foco (Space no debe activar botones).
  new MutationObserver(() => {
    if (overlay.classList.contains('hidden')) {
      showControls(false);
      if (overlay.contains(document.activeElement)) document.activeElement.blur();
    } else if (overlay.dataset.mode === 'pause') {
      select.value = startLevel;
      showControls(false);
    } else {
      restart.hidden = false;
      restart.focus();
    }
  }).observe(overlay, { attributes: true, attributeFilter: ['class'] });

  // Menú abierto: game.js ya ignora teclas de juego (paused). Aquí evitamos scroll/acciones por defecto.
  document.addEventListener('keydown', e => {
    if (!paused || gameOver) return;
    if (e.code === 'Space' && e.target.tagName !== 'BUTTON') e.preventDefault();
    if (e.code.startsWith('Arrow') && e.target.tagName !== 'SELECT') e.preventDefault();
  });
})();
