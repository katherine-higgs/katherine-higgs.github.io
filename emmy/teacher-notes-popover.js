(() => {
  const button = document.getElementById('toggleTeacherNotes');
  const panel = document.getElementById('teacherNotesPopover');
  const close = document.getElementById('closeTeacherNotes');
  const field = document.getElementById('notes');
  if (!button || !panel || !close || !field) return;
  document.body.append(panel); // escape transformed/overflow ancestors

  // The popover is position:fixed and clamped fully inside the viewport,
  // so it can never appear off to the side or be clipped by the toolbar.
  function place() {
    const margin = 12;
    const btn = button.getBoundingClientRect();
    const width = Math.min(390, window.innerWidth - margin * 2);
    panel.style.width = width + 'px';
    const height = panel.offsetHeight || 220;
    let left = btn.right - width;
    left = Math.max(margin, Math.min(left, window.innerWidth - width - margin));
    let top = btn.top - height - 9;
    if (top < margin) top = Math.min(btn.bottom + 9, window.innerHeight - height - margin);
    top = Math.max(margin, top);
    panel.style.left = left + 'px';
    panel.style.top = top + 'px';
    panel.style.right = 'auto';
    panel.style.bottom = 'auto';
  }
  const setOpen = open => {
    panel.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    if (open) requestAnimationFrame(() => { place(); field.focus({ preventScroll: true }); });
  };
  button.addEventListener('click', () => setOpen(panel.hidden));
  close.addEventListener('click', () => { setOpen(false); button.focus(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) { setOpen(false); button.focus(); }
  });
  document.addEventListener('pointerdown', event => {
    if (panel.hidden) return;
    if (!panel.contains(event.target) && !button.contains(event.target)) setOpen(false);
  });
  window.addEventListener('resize', () => { if (!panel.hidden) place(); });
})();
