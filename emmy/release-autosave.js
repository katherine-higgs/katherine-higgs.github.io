// Emmy release: autosave the current lesson to this browser and restore it
// on the next visit, so closing the tab never loses work. The lesson JSON
// format and all existing storage keys are unchanged; this adds one key.
(() => {
  'use strict';
  const KEY = 'emmy-autosave-lesson-v1';
  let timer = null;
  let restoring = false;
  let otherTabSaved = false;
  let changedInTab = false;

  function saveNow() {
    if (otherTabSaved || !changedInTab) return; // a newer tab owns the autosave; don't overwrite on close
    if (restoring || typeof lesson === 'undefined' || !lesson) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ savedAt: new Date().toISOString(), lesson }));
      const status = document.getElementById('status');
      if (status) status.textContent = 'Saved in this browser';
      changedInTab = false;
    } catch {
      if (typeof dirty !== 'undefined') dirty = true;
      const status = document.getElementById('status');
      if (status) status.textContent = 'Could not autosave — save your lesson file'; if (typeof toast === 'function') toast('Could not autosave in this browser — please save your lesson file');
    }
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(saveNow, 400);
  }

  // Wrap changed() last, after planner3's undo-history wrapper, so every
  // edit path (plan, slides, notes, title) schedules an autosave.
  if (typeof changed === 'function') {
    const previousChanged = changed;
    changed = function (...args) {
      const result = previousChanged.apply(this, args);
      otherTabSaved = false; changedInTab = true; // editing here means this tab takes over
      schedule();
      return result;
    };
  }
  // Opening/creating a lesson should also become the autosaved lesson.
  if (typeof switchLesson === 'function') {
    const previousSwitch = switchLesson;
    switchLesson = function (...args) {
      const result = previousSwitch.apply(this, args);
      if (!restoring) changedInTab = true;
      schedule();
      return result;
    };
  }
  window.addEventListener('storage', (e) => {
    if (e.key === KEY && e.newValue) {
      otherTabSaved = true;
      const status = document.getElementById('status');
      if (status) status.textContent = 'Lesson also open in another tab — edits there are being saved';
    }
  });
  window.addEventListener('pagehide', saveNow);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveNow();
  });

  // Restore the autosaved lesson, validated through the same cleanProject
  // path as opening a lesson file. A corrupt autosave is ignored.
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data && data.lesson && typeof cleanProject === 'function' &&
          typeof switchLesson === 'function') {
        restoring = true;
        const restored = cleanProject(clone(data.lesson));
        switchLesson(restored);
        restoring = false;
        const status = document.getElementById('status');
        if (status) status.textContent = 'Restored from this browser · saved automatically';
        if (typeof dirty !== 'undefined') dirty = true; // restored copy is not a saved file
      }
    }
  } catch {
    // Keep the raw autosave for recovery; do not delete on error. But make
    // sure what is on screen really is a fresh lesson, not a half-restored
    // corrupt one.
    try {
      restoring = true;
      if (typeof switchLesson === 'function' && typeof newLesson === 'function') switchLesson(newLesson());
    } catch { /* keep whatever fresh lesson was already showing */ }
    restoring = false;
    changedInTab = false;
    const status = document.getElementById('status');
    if (status) status.textContent = 'Saved lesson could not be restored — starting fresh';
  }
})();
