/* ═══════════════════════════════════════════════════════
   MathsVis  —  App Shell  (navigation + theming)
═══════════════════════════════════════════════════════ */

const CATEGORIES = {
  algebra:  { label:'🔣 Algebra',   tabs:['tiles','graph','seqs'] },
  geometry: { label:'📐 Geometry',  tabs:['angle','pyth','circle','xform','vectors','shapes'] },
  number:   { label:'🔢 Number',    tabs:['bars','frac','primes'] },
  data:     { label:'📊 Data',      tabs:['stats','prob'] },
  practice: { label:'🧠 Practice',  tabs:['mental'] },
};

const TAB_LABELS = {
  tiles:'Algebra Tiles', graph:'Graph Plotter', seqs:'Sequences',
  angle:'Angle Explorer', pyth:'Pythagoras & Trig', circle:'Circle Theorems',
  xform:'Transformations', vectors:'Vectors', shapes:'Areas & Volumes',
  bars:'Bar Models', frac:'Fraction Wall', primes:'Prime Factors',
  stats:'Statistics', prob:'Probability Tree', mental:'Mental Maths',
};

// Registered tab controllers (each tab script calls MathsVis.register)
const TAB_CONTROLLERS = {};

const MathsVis = {
  currentTab: null,
  currentCat: null,
  theme: 'classic-light',

  register(key, controller) {
    TAB_CONTROLLERS[key] = controller;
  },

  init() {
    this._buildCatBar();
    this._bindThemePicker();
    this._switchCat('algebra');
    window.addEventListener('resize', () => this._onResize());
  },

  _buildCatBar() {
    document.querySelectorAll('.cat-btn').forEach(btn => {
      btn.addEventListener('click', () => this._switchCat(btn.dataset.cat));
    });
  },

  _switchCat(cat) {
    this.currentCat = cat;
    document.querySelectorAll('.cat-btn').forEach(b =>
      b.classList.toggle('active', b.dataset.cat === cat));
    this._buildSubBar(cat);
    this._switchTab(CATEGORIES[cat].tabs[0]);
  },

  _buildSubBar(cat) {
    const bar = document.getElementById('sub-bar');
    bar.innerHTML = '';
    CATEGORIES[cat].tabs.forEach(key => {
      const btn = document.createElement('button');
      btn.className = 'sub-btn';
      btn.textContent = TAB_LABELS[key];
      btn.addEventListener('click', () => this._switchTab(key));
      btn.dataset.tab = key;
      bar.appendChild(btn);
    });
  },

  _switchTab(key) {
    // hide old
    if (this.currentTab) {
      document.getElementById(`tab-${this.currentTab}`)?.classList.remove('active');
      document.querySelector(`.sub-btn[data-tab="${this.currentTab}"]`)?.classList.remove('active');
    }
    this.currentTab = key;
    document.getElementById(`tab-${key}`)?.classList.add('active');
    document.querySelector(`.sub-btn[data-tab="${key}"]`)?.classList.add('active');

    const ctrl = TAB_CONTROLLERS[key];
    if (ctrl) {
      if (!ctrl._initialised) {
        ctrl.build?.();
        ctrl._initialised = true;
      }
      ctrl.show?.();
      // resize canvases
      this._resizeCanvasesIn(`tab-${key}`);
      setTimeout(() => { this._resizeCanvasesIn(`tab-${key}`); ctrl.draw?.(); }, 50);
    }
  },

  _resizeCanvasesIn(panelId) {
    const panel = document.getElementById(panelId);
    if (!panel) return;
    panel.querySelectorAll('canvas').forEach(cv => {
      const wrap = cv.parentElement;
      cv.width  = wrap.clientWidth  || cv.offsetWidth;
      cv.height = wrap.clientHeight || cv.offsetHeight;
    });
  },

  _onResize() {
    if (this.currentTab) {
      this._resizeCanvasesIn(`tab-${this.currentTab}`);
      TAB_CONTROLLERS[this.currentTab]?.draw?.();
    }
  },

  _bindThemePicker() {
    const btn  = document.getElementById('theme-btn');
    const menu = document.getElementById('theme-menu');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.classList.toggle('hidden');
    });
    document.addEventListener('click', () => menu.classList.add('hidden'));
    document.querySelectorAll('.theme-item').forEach(item => {
      item.addEventListener('click', () => {
        this.applyTheme(item.dataset.theme);
        document.querySelectorAll('.theme-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
      });
    });
  },

  applyTheme(name) {
    this.theme = name;
    document.documentElement.setAttribute('data-theme', name);
    // redraw current tab so canvas colours update
    if (this.currentTab) {
      setTimeout(() => TAB_CONTROLLERS[this.currentTab]?.draw?.(), 0);
    }
  },

  // ── shared canvas helpers ────────────────────────────────────────────────

  getThemeColors() {
    const s = getComputedStyle(document.documentElement);
    const g = (v) => s.getPropertyValue(v).trim();
    return {
      bg:        g('--bg'),
      panelBg:   g('--panel-bg'),
      border:    g('--border'),
      text:      g('--text'),
      muted:     g('--muted'),
      canvasBg:  g('--canvas-bg'),
      gridMinor: g('--grid-minor'),
      gridMajor: g('--grid-major'),
      accent:    g('--accent'),
      colA:      g('--col-a'),
      colB:      g('--col-b'),
      colC:      g('--col-c'),
      colD:      g('--col-d'),
      colE:      g('--col-e'),
    };
  },

  drawGrid(ctx, W, H) {
    const t = this.getThemeColors();
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = t.canvasBg;
    ctx.fillRect(0, 0, W, H);
    // minor grid
    ctx.strokeStyle = t.gridMinor;
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 20) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
    for (let y = 0; y < H; y += 20) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }
    // axes
    ctx.strokeStyle = t.gridMajor;
    ctx.setLineDash([6,4]);
    ctx.beginPath(); ctx.moveTo(W/2,0); ctx.lineTo(W/2,H); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0,H/2); ctx.lineTo(W,H/2); ctx.stroke();
    ctx.setLineDash([]);
  },

  // label helper
  label(ctx, x, y, text, color, font = "bold 13px Lora,serif") {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  },
};

document.addEventListener('DOMContentLoaded', () => MathsVis.init());
