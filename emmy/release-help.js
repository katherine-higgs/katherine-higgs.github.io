// Emmy release: planner Help dialog. Presentation only — it never reads or
// writes lesson state, so it cannot interfere with planning or presenting.
(() => {
  const btn = document.getElementById('emmyHelpBtn');
  const dialog = document.getElementById('emmyHelp');
  if (!btn || !dialog || typeof dialog.showModal !== 'function') return;
  btn.setAttribute('aria-expanded', 'false');
  btn.addEventListener('click', () => { if (!dialog.open) { dialog.showModal(); btn.setAttribute('aria-expanded', 'true'); } });
  dialog.addEventListener('close', () => btn.setAttribute('aria-expanded', 'false'));
  // Clicking the backdrop closes the dialog (Esc and the button already do).
  dialog.addEventListener('click', (event) => {
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
})();
