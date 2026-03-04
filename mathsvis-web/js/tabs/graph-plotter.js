/* ═══════════════════════════ GRAPH PLOTTER ═══════════════════════════ */
MathsVis.register('graph', (() => {
  let canvas, ctx;
  const COLS = ['#FF6B35','#4A90D9','#52B788'];
  const funcs = [
    {expr:'sin(x)',    color:COLS[0]},
    {expr:'x**2/5',   color:COLS[1]},
    {expr:'',         color:COLS[2]},
  ];
  let xMin=-10, xMax=10, yMin=-8, yMax=8;

  function build() {
    canvas = document.getElementById('graph-canvas');
    ctx = canvas.getContext('2d');
    const ctrl = document.getElementById('graph-controls');
    ctrl.innerHTML = `
      ${funcs.map((f,i)=>`
        <label class="ctrl-label" style="color:${f.color}">y${i+1} =</label>
        <input type="text" id="gf${i}" value="${f.expr}" style="width:130px;border-color:${f.color}">
      `).join('<div class="divider"></div>')}
      <div class="divider"></div>
      <label class="ctrl-label">x</label>
      <input type="number" id="gxmin" value="-10" style="width:64px">
      <label class="ctrl-label">to</label>
      <input type="number" id="gxmax" value="10"  style="width:64px">
      <button class="btn" id="gplot">Plot</button>
    `;
    document.getElementById('gplot').onclick = () => {
      funcs.forEach((f,i) => f.expr = document.getElementById(`gf${i}`).value.trim());
      xMin = parseFloat(document.getElementById('gxmin').value) || -10;
      xMax = parseFloat(document.getElementById('gxmax').value) ||  10;
      draw();
    };
    // re-plot on enter
    ctrl.querySelectorAll('input').forEach(inp => inp.addEventListener('keydown', e => { if(e.key==='Enter') document.getElementById('gplot').click(); }));
  }

  function safeEval(expr, x) {
    try {
      const fn = new Function('x','sin','cos','tan','sqrt','abs','log','PI','E',
        `"use strict"; return (${expr.replace(/\^/g,'**')});`);
      const v = fn(x,Math.sin,Math.cos,Math.tan,Math.sqrt,Math.abs,Math.log,Math.PI,Math.E);
      return isFinite(v) ? v : null;
    } catch { return null; }
  }

  function toCanvas(x, y, W, H) {
    return [
      (x - xMin) / (xMax - xMin) * W,
      H - (y - yMin) / (yMax - yMin) * H,
    ];
  }

  function niceStep(rng, target=8) {
    if(rng===0) return 1;
    const rough=rng/target, mag=10**Math.floor(Math.log10(Math.abs(rough))), n=rough/mag;
    return (n<1.5?1:n<3.5?2:n<7.5?5:10)*mag;
  }

  function draw() {
    const W=canvas.width, H=canvas.height;
    const t=MathsVis.getThemeColors();
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle=t.canvasBg; ctx.fillRect(0,0,W,H);

    // dynamic y-range
    let allY=[];
    funcs.forEach(f=>{ if(!f.expr) return; for(let x=xMin;x<=xMax;x+=(xMax-xMin)/200){ const y=safeEval(f.expr,x); if(y!==null) allY.push(y); } });
    if(allY.length){ yMin=Math.min(...allY)-1; yMax=Math.max(...allY)+1; }

    // grid
    const xStep=niceStep(xMax-xMin); const yStep=niceStep(yMax-yMin);
    ctx.strokeStyle=t.gridMinor; ctx.lineWidth=0.8;
    for(let x=Math.ceil(xMin/xStep)*xStep; x<=xMax; x+=xStep) {
      const [px]=toCanvas(x,0,W,H); ctx.beginPath(); ctx.moveTo(px,0); ctx.lineTo(px,H); ctx.stroke();
    }
    for(let y=Math.ceil(yMin/yStep)*yStep; y<=yMax; y+=yStep) {
      const [,py]=toCanvas(0,y,W,H); ctx.beginPath(); ctx.moveTo(0,py); ctx.lineTo(W,py); ctx.stroke();
    }
    // axes
    ctx.strokeStyle=t.gridMajor; ctx.lineWidth=1.5;
    const [ax]=toCanvas(0,0,W,H); ctx.beginPath(); ctx.moveTo(ax,0); ctx.lineTo(ax,H); ctx.stroke();
    const [,ay]=toCanvas(0,0,W,H); ctx.beginPath(); ctx.moveTo(0,ay); ctx.lineTo(W,ay); ctx.stroke();

    // labels
    ctx.font='10px JetBrains Mono,monospace'; ctx.fillStyle=t.muted; ctx.textAlign='center';
    for(let x=Math.ceil(xMin/xStep)*xStep; x<=xMax; x+=xStep) {
      if(Math.abs(x)<0.001) continue;
      const [px,py]=toCanvas(x,0,W,H); ctx.fillText(x.toFixed(Math.abs(x)<1?1:0),px,Math.min(H-4,py+14));
    }
    ctx.textAlign='right';
    for(let y=Math.ceil(yMin/yStep)*yStep; y<=yMax; y+=yStep) {
      if(Math.abs(y)<0.001) continue;
      const [px,py]=toCanvas(0,y,W,H); ctx.fillText(y.toFixed(Math.abs(y)<1?1:0),Math.max(30,ax-6),py+4);
    }

    // plot
    funcs.forEach(f=>{
      if(!f.expr) return;
      ctx.strokeStyle=f.color; ctx.lineWidth=2.5; ctx.beginPath();
      let first=true;
      for(let i=0;i<=800;i++){
        const x=xMin+(xMax-xMin)*i/800; const y=safeEval(f.expr,x);
        if(y===null||y<yMin-1||y>yMax+1){ first=true; continue; }
        const [px,py]=toCanvas(x,y,W,H);
        first?(ctx.moveTo(px,py),first=false):ctx.lineTo(px,py);
      }
      ctx.stroke();
    });
  }

  return { build, draw, show(){draw();} };
})());
