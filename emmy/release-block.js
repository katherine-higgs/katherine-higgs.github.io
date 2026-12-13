// Emmy release: missing-block placeholder (□) for equations, e.g. "4 □ 5"
// for mini-whiteboard symbol questions. Stored as a plain □ character in
// text/prompts (or \square in LaTeX), so it survives save/load/autosave and
// exports as □. Presentation/insertion only — no lesson-format change.
(() => {
  'use strict';
  const BLOCK = '\u25a1'; // □
  const isLatex = (el) => el.id === 'latex' || el.hasAttribute('data-p3-latex') || /latex/i.test(el.getAttribute('aria-label') || '');
  function insert(el) {
    if (!el || !('selectionStart' in el)) return;
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? start;
    const before = el.value[start - 1] || '';
    const after = el.value[end] || '';
    const value = isLatex(el) ? '\\square ' : (before && !/\s/.test(before) ? ' ' : '') + BLOCK + (after && !/\s/.test(after) ? ' ' : '');
    el.setRangeText(value, start, end, 'end');
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.focus({ preventScroll: true });
  }
  // Ctrl/Cmd+Shift+B inserts a missing block in any text field.
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'B' || e.key === 'b')) {
      const el = document.activeElement;
      if (el && (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT')) {
        e.preventDefault();
        insert(el);
      }
    }
  });
  // Discoverable button beside LaTeX and question/exposition prompt fields.
  function decorate(root) {
    const fields = root.querySelectorAll
      ? root.querySelectorAll('textarea#latex, textarea[data-inline-prop="prompt"], input[data-p3-latex], textarea[data-p3-prop="prompt"]')
      : [];
    for (const el of fields) {
      if (el.dataset.blockBtn) continue;
      el.dataset.blockBtn = '1';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'missing-block-btn';
      btn.textContent = BLOCK + ' Missing block';
      btn.title = 'Insert a missing block for pupils to fill in (Ctrl/Cmd+Shift+B), e.g. 4 ' + BLOCK + ' 5';
      btn.setAttribute('aria-label', btn.title);
      btn.addEventListener('pointerdown', (e) => e.preventDefault());
      btn.addEventListener('click', () => insert(el));
      el.insertAdjacentElement('afterend', btn);
    }
  }
  decorate(document);
  new MutationObserver((muts) => {
    for (const m of muts) for (const n of m.addedNodes) if (n.nodeType === 1) decorate(n.parentNode || document);
  }).observe(document.body, { childList: true, subtree: true });
  window.EmmyMissingBlock = { insert, BLOCK };
})();
