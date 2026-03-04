/* ═══════════════════════════ ALGEBRA TILES ═══════════════════════════ */
MathsVis.register('tiles', (() => {
  const TILE_CFG = {
    x2:  { bw:60, bh:60, posCol:'#4A90D9', negCol:'#C1666B', label:'x²' },
    x:   { bw:20, bh:60, posCol:'#52B788', negCol:'#E07B54', label:'x'  },
    one: { bw:20, bh:20, posCol:'#9D8DF1', negCol:'#888',    label:'1'  },
  };
  let canvas, ctx, tiles = [], zoom = 1.0;

  function build() {
    canvas = document.getElementById('tiles-canvas');
    ctx = canvas.getContext('2d');

    // sidebar
    const sb = document.getElementById('tiles-sidebar');
    sb.innerHTML = `<div class="sidebar-title">Add Tiles</div>`;
    [['x²','x2',true],['−x²','x2',false],['x','x',true],['−x','x',false],['1','one',true],['−1','one',false]].forEach(([lbl,kind,pos]) => {
      const btn = document.createElement('button');
      btn.className = 'sidebar-btn';
      const cfg = TILE_CFG[kind];
      const col = pos ? cfg.posCol : cfg.negCol;
      btn.innerHTML = `<span style="display:inline-block;width:12px;height:12px;background:${col};border-radius:2px;margin-right:8px;vertical-align:middle"></span>${lbl}`;
      btn.onclick = () => { spawnTile(kind, pos); draw(); };
      sb.appendChild(btn);
    });
    sb.innerHTML += `<div class="sidebar-title" style="margin-top:12px">Presets</div>`;
    const presets = [
      ['x²+2x+1',[['x2',true],['x',true],['x',true],['one',true]]],
      ['x²−1',  [['x2',true],['one',false]]],
      ['2x+4',  [['x',true],['x',true],['one',true],['one',true],['one',true],['one',true]]],
    ];
    presets.forEach(([lbl,td]) => {
      const btn = document.createElement('button');
      btn.className = 'sidebar-btn';
      btn.innerHTML = `<span style="color:var(--accent)">${lbl}</span>`;
      btn.onclick = () => { tiles=[]; td.forEach(([k,p])=>spawnTile(k,p)); draw(); };
      sb.appendChild(btn);
    });

    // bottom bar
    const bb = document.getElementById('tiles-bottom');
    bb.innerHTML = `
      <button class="btn danger small" id="tiles-clear">Clear All</button>
      <button class="btn muted small" id="tiles-zero">Remove Zero Pairs</button>
      <div class="divider"></div>
      <button class="btn zoom small" id="tiles-zm">−</button>
      <span class="zoom-label" id="tiles-zlbl">100%</span>
      <button class="btn zoom small" id="tiles-zp">+</button>
      <div style="flex:1"></div>
      <span id="tiles-expr" style="font-family:Lora,serif;font-size:1.1rem;font-weight:700;color:#fff">–</span>
    `;
    document.getElementById('tiles-clear').onclick = () => { tiles=[]; draw(); updateExpr(); };
    document.getElementById('tiles-zero').onclick = removeZeroPairs;
    document.getElementById('tiles-zp').onclick = () => { zoom=Math.min(3,zoom+0.25); updateZoomLabel(); tiles.forEach(t=>t.redraw()); draw(); };
    document.getElementById('tiles-zm').onclick = () => { zoom=Math.max(0.25,zoom-0.25); updateZoomLabel(); tiles.forEach(t=>t.redraw()); draw(); };

    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      zoom = e.deltaY < 0 ? Math.min(3,zoom+0.25) : Math.max(0.25,zoom-0.25);
      updateZoomLabel(); tiles.forEach(t=>t.redraw()); draw();
    }, {passive:false});

    setupDrag();
  }

  function updateZoomLabel() {
    document.getElementById('tiles-zlbl').textContent = `${Math.round(zoom*100)}%`;
  }

  function spawnTile(kind, positive) {
    const n = tiles.length;
    tiles.push({ kind, positive, x: 20+((n%10)*14), y: 20+Math.floor(n/10)*14, angle:0,
      get w() { const c=TILE_CFG[this.kind]; return Math.round((this.angle===0?c.bw:c.bh)*zoom); },
      get h() { const c=TILE_CFG[this.kind]; return Math.round((this.angle===0?c.bh:c.bw)*zoom); },
      redraw() {},
      get value() { return this.positive?1:-1; }
    });
  }

  function draw() {
    const W=canvas.width, H=canvas.height;
    const t=MathsVis.getThemeColors();
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle=t.canvasBg; ctx.fillRect(0,0,W,H);
    // grid
    ctx.strokeStyle=t.gridMinor; ctx.lineWidth=1;
    for(let x=0;x<W;x+=20){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
    for(let y=0;y<H;y+=20){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}

    tiles.forEach(tile => {
      const cfg=TILE_CFG[tile.kind];
      const col=tile.positive?cfg.posCol:cfg.negCol;
      const {x,y,w,h}=tile;
      // shadow
      ctx.fillStyle='rgba(0,0,0,0.12)'; ctx.fillRect(x+4,y+4,w,h);
      // body
      ctx.fillStyle=col; ctx.fillRect(x,y,w,h);
      // label
      ctx.fillStyle='rgba(255,255,255,0.95)';
      const lbl=(tile.positive?'':'-')+cfg.label;
      const fs=Math.max(8,Math.round((tile.kind==='x2'?14:tile.kind==='x'?9:10)*zoom));
      ctx.font=`bold ${fs}px Lora,serif`;
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText(lbl,x+w/2,y+h/2);
    });
    ctx.textAlign='left'; ctx.textBaseline='alphabetic';
    updateExpr();
  }

  function updateExpr() {
    let x2=0,x=0,one=0;
    tiles.forEach(t=>{
      if(t.kind==='x2')  x2  +=t.value;
      else if(t.kind==='x')   x   +=t.value;
      else                    one +=t.value;
    });
    let parts=[];
    if(x2!==0) parts.push(x2===1?'x²':x2===-1?'−x²':`${x2}x²`);
    if(x!==0)  parts.push(x===1?'x':x===-1?'−x':`${x}x`);
    if(one!==0) parts.push(`${one}`);
    const expr = parts.join(' + ').replace(/\+ −/g,'− ') || '(empty)';
    const el=document.getElementById('tiles-expr');
    if(el) el.textContent=expr;
  }

  function removeZeroPairs() {
    const groups={x2:{p:[],n:[]},x:{p:[],n:[]},one:{p:[],n:[]}};
    tiles.forEach(t=>(t.positive?groups[t.kind].p:groups[t.kind].n).push(t));
    const toRemove=new Set();
    Object.values(groups).forEach(g=>{
      const n=Math.min(g.p.length,g.n.length);
      g.p.slice(0,n).forEach(t=>toRemove.add(t));
      g.n.slice(0,n).forEach(t=>toRemove.add(t));
    });
    tiles=tiles.filter(t=>!toRemove.has(t));
    draw();
  }

  function setupDrag() {
    let dragging=null, ox=0, oy=0;
    canvas.addEventListener('mousedown', e=>{
      const {offsetX:mx,offsetY:my}=e;
      for(let i=tiles.length-1;i>=0;i--){
        const t=tiles[i];
        if(mx>=t.x&&mx<=t.x+t.w&&my>=t.y&&my<=t.y+t.h){
          dragging=t; ox=mx-t.x; oy=my-t.y;
          tiles.splice(i,1); tiles.push(t); // bring to front
          break;
        }
      }
    });
    canvas.addEventListener('mousemove', e=>{
      if(!dragging) return;
      dragging.x=e.offsetX-ox; dragging.y=e.offsetY-oy; draw();
    });
    canvas.addEventListener('mouseup', ()=>{
      if(dragging){ const s=10; dragging.x=Math.round(dragging.x/s)*s; dragging.y=Math.round(dragging.y/s)*s; dragging=null; draw(); }
    });
    canvas.addEventListener('dblclick', e=>{
      const {offsetX:mx,offsetY:my}=e;
      for(let i=tiles.length-1;i>=0;i--){
        const t=tiles[i];
        if(mx>=t.x&&mx<=t.x+t.w&&my>=t.y&&my<=t.y+t.h){
          t.angle=t.angle===0?90:0; draw(); break;
        }
      }
    });
    canvas.addEventListener('contextmenu', e=>{
      e.preventDefault();
      const {offsetX:mx,offsetY:my}=e;
      for(let i=tiles.length-1;i>=0;i--){
        const t=tiles[i];
        if(mx>=t.x&&mx<=t.x+t.w&&my>=t.y&&my<=t.y+t.h){
          t.positive=!t.positive; draw(); break;
        }
      }
    });
  }

  return { build, draw, show(){ draw(); } };
})());
