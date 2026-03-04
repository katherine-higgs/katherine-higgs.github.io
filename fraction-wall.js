/* ═══════════════════════════ FRACTION WALL ═══════════════════════════ */
MathsVis.register('frac', (() => {
  let canvas, ctx;
  function build(){
    canvas=document.getElementById('frac-canvas'); ctx=canvas.getContext('2d');
    const ctrl=document.getElementById('frac-controls');
    ctrl.innerHTML=`
      <label class="ctrl-label">Rows (max denominator)</label>
      <input type="number" id="frac-rows" value="10" min="2" max="20" style="width:72px">
      <button class="btn" id="frac-draw">Draw</button>
      <span class="text-muted" style="margin-left:12px">Hover bricks to see equivalents</span>
    `;
    document.getElementById('frac-draw').onclick=draw;
    canvas.addEventListener('mousemove',onHover);
  }

  let hoverFrac=null;
  function onHover(e){
    if(!canvas) return;
    const W=canvas.width,H=canvas.height,rows=parseInt(document.getElementById('frac-rows')?.value)||10;
    const bh=Math.min(36,(H-20)/rows),bx=40,bw=W-80;
    const {offsetX:mx,offsetY:my}=e;
    let found=null;
    for(let d=1;d<=rows;d++){
      const y=20+(d-1)*bh;
      for(let n=0;n<d;n++){
        const x=bx+n/d*bw;
        const w=bw/d;
        if(mx>=x&&mx<=x+w&&my>=y&&my<=y+bh){ found={n:n+1,d}; break; }
      }
      if(found) break;
    }
    if(JSON.stringify(found)!==JSON.stringify(hoverFrac)){ hoverFrac=found; draw(); }
  }

  function gcd(a,b){ while(b){[a,b]=[b,a%b];} return a; }

  function draw(){
    if(!canvas) return;
    const W=canvas.width,H=canvas.height;
    const t=MathsVis.getThemeColors();
    ctx.clearRect(0,0,W,H); ctx.fillStyle=t.canvasBg; ctx.fillRect(0,0,W,H);
    const rows=parseInt(document.getElementById('frac-rows')?.value)||10;
    const bh=Math.min(36,(H-20)/rows),bx=40,bw=W-80;
    const COLS=[t.colA,t.colB,t.colC,t.colD,t.colE];

    for(let d=1;d<=rows;d++){
      const y=20+(d-1)*bh;
      const col=COLS[(d-1)%5];
      for(let n=0;n<d;n++){
        const x=bx+n/d*bw, w=bw/d;
        const frac={n:n+1,d};
        const isHighlight=hoverFrac&&n+1===hoverFrac.n&&d===hoverFrac.d;
        const g=gcd(n+1,d); const sn=(n+1)/g, sd=d/g;
        const matchHover=hoverFrac&&sn===Math.floor(hoverFrac.n/gcd(hoverFrac.n,hoverFrac.d))&&sd===Math.floor(hoverFrac.d/gcd(hoverFrac.n,hoverFrac.d));
        ctx.fillStyle=isHighlight?t.accent:matchHover?col+'BB':col+'66';
        ctx.fillRect(x,y,w,bh);
        ctx.strokeStyle='#fff'; ctx.lineWidth=1.5; ctx.strokeRect(x,y,w,bh);
        if(w>28){
          ctx.fillStyle=isHighlight?'#fff':t.text;
          ctx.font=`bold ${Math.min(12,Math.floor(w*0.4))}px Nunito`;
          ctx.textAlign='center'; ctx.textBaseline='middle';
          ctx.fillText(`${n+1}/${d}`,x+w/2,y+bh/2);
        }
      }
      ctx.fillStyle=t.muted; ctx.font='11px Nunito'; ctx.textAlign='left'; ctx.textBaseline='middle';
      ctx.fillText(`1/${d}`,2,y+bh/2);
    }
    if(hoverFrac){
      ctx.fillStyle=t.accent; ctx.font='bold 13px Nunito'; ctx.textAlign='center'; ctx.textBaseline='alphabetic';
      const g=gcd(hoverFrac.n,hoverFrac.d);
      ctx.fillText(`${hoverFrac.n}/${hoverFrac.d} = ${hoverFrac.n/g}/${hoverFrac.d/g} (simplified)  — highlighted bricks are equivalent`,W/2,H-8);
    }
    ctx.textAlign='left';
  }
  return {build,draw,show(){draw();}};
})());


/* ═══════════════════════════ PRIME FACTORS ═══════════════════════════ */
MathsVis.register('primes', (() => {
  let canvas, ctx;
  function build(){
    canvas=document.getElementById('primes-canvas'); ctx=canvas.getContext('2d');
    const ctrl=document.getElementById('primes-controls');
    ctrl.innerHTML=`
      <label class="ctrl-label">Number A</label>
      <input type="number" id="pr-a" value="60" style="width:88px" min="2" max="9999">
      <label class="ctrl-label">Number B (optional — HCF/LCM)</label>
      <input type="number" id="pr-b" value="" style="width:88px" min="2" max="9999" placeholder="optional">
      <button class="btn" id="pr-draw">Draw Tree</button>
    `;
    document.getElementById('pr-draw').onclick=draw;
  }

  function primeFactors(n){ const f=[]; let d=2; while(d*d<=n){while(n%d===0){f.push(d);n=Math.floor(n/d);}d++;} if(n>1)f.push(n); return f; }
  function isPrime(n){ if(n<2)return false; for(let i=2;i*i<=n;i++)if(n%i===0)return false; return true; }
  function gcd(a,b){ while(b){[a,b]=[b,a%b];} return a; }

  function drawTree(n,x,y,level,col){
    ctx.fillStyle=isPrime(n)?t_.colE:t_.colA;
    ctx.beginPath(); ctx.arc(x,y,22,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle='#fff'; ctx.font='bold 12px Nunito'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(n,x,y);
    if(isPrime(n)||n===1) return;
    let d=2; while(n%d!==0)d++;
    const other=n/d;
    const spread=120/(level+1);
    const ly=y+70;
    ctx.strokeStyle=t_.border; ctx.lineWidth=1.5;
    [d,other].forEach((v,i)=>{
      const lx=x+(i===0?-spread:spread);
      ctx.beginPath(); ctx.moveTo(x,y+22); ctx.lineTo(lx,ly-22); ctx.stroke();
      drawTree(v,lx,ly,level+1,col);
    });
  }

  let t_={};
  function draw(){
    if(!canvas) return;
    const W=canvas.width,H=canvas.height;
    t_=MathsVis.getThemeColors();
    ctx.clearRect(0,0,W,H); ctx.fillStyle=t_.canvasBg; ctx.fillRect(0,0,W,H);
    const a=parseInt(document.getElementById('pr-a')?.value)||60;
    const bval=document.getElementById('pr-b')?.value;
    const b=bval&&bval.trim()?parseInt(bval):null;

    const fa=primeFactors(a);
    if(!b){
      drawTree(a,W/2,50,0,t_.colA);
      ctx.fillStyle=t_.text; ctx.font='bold 13px Nunito'; ctx.textAlign='center'; ctx.textBaseline='alphabetic';
      ctx.fillText(`${a} = ${fa.join(' × ')}`,W/2,H-20);
    } else {
      const fb=primeFactors(b);
      drawTree(a,W/3,50,0,t_.colA);
      drawTree(b,2*W/3,50,0,t_.colB);
      const g=gcd(a,b), lcm=a*b/g;
      ctx.fillStyle=t_.text; ctx.font='bold 12px Nunito'; ctx.textAlign='center'; ctx.textBaseline='alphabetic';
      ctx.fillText(`${a} = ${fa.join(' × ')}`,W/3,H-42);
      ctx.fillText(`${b} = ${fb.join(' × ')}`,2*W/3,H-42);
      ctx.fillStyle=t_.accent;
      ctx.fillText(`HCF(${a},${b}) = ${g}     LCM(${a},${b}) = ${lcm}`,W/2,H-12);
    }
    ctx.textAlign='left';
  }
  return {build,draw,show(){draw();}};
})());


/* ═══════════════════════════ STATISTICS ═══════════════════════════ */
MathsVis.register('stats', (() => {
  let canvas, ctx;
  function build(){
    canvas=document.getElementById('stats-canvas'); ctx=canvas.getContext('2d');
    const ctrl=document.getElementById('stats-controls');
    ctrl.innerHTML=`
      <div class="radio-group">
        <label><input type="radio" name="stmode" value="box" checked> Box Plot</label>
        <label><input type="radio" name="stmode" value="hist"> Histogram</label>
        <label><input type="radio" name="stmode" value="scatter"> Scatter</label>
      </div>
      <div class="divider"></div>
      <label class="ctrl-label" id="st-lbl">Data</label>
      <input type="text" id="st-data" value="12,15,18,22,24,26,28,30,32,35,40,45" style="width:240px">
      <span id="st-extra"></span>
      <button class="btn" id="st-draw">Plot</button>
    `;
    document.querySelectorAll('input[name="stmode"]').forEach(r=>r.addEventListener('change',modeChange));
    document.getElementById('st-draw').onclick=draw;
    modeChange();
  }

  function modeChange(){
    const m=document.querySelector('input[name="stmode"]:checked')?.value;
    const ex=document.getElementById('st-extra');
    if(m==='scatter') ex.innerHTML=`<label class="ctrl-label" style="margin-left:8px">Y data</label><input type="text" id="st-y" value="14,20,15,25,28,22,35,32,38,42,44,50" style="width:200px">`;
    else ex.innerHTML='';
    draw();
  }

  function fiveNum(d){ const s=[...d].sort((a,b)=>a-b),n=s.length; const med=(arr)=>arr.length%2?arr[Math.floor(arr.length/2)]:(arr[arr.length/2-1]+arr[arr.length/2])/2; return {min:s[0],q1:med(s.slice(0,Math.floor(n/2))),med:med(s),q3:med(s.slice(Math.ceil(n/2))),max:s[n-1]}; }

  function draw(){
    if(!canvas) return;
    const W=canvas.width,H=canvas.height;
    const t=MathsVis.getThemeColors();
    ctx.clearRect(0,0,W,H); ctx.fillStyle=t.canvasBg; ctx.fillRect(0,0,W,H);
    const m=document.querySelector('input[name="stmode"]:checked')?.value||'box';
    const rawD=(document.getElementById('st-data')?.value||'').split(',').map(s=>parseFloat(s.trim())).filter(v=>!isNaN(v));
    if(rawD.length<3){ ctx.fillStyle=t.muted; ctx.font='14px Nunito'; ctx.textAlign='center'; ctx.fillText('Need at least 3 data points',W/2,H/2); return; }

    if(m==='box'){
      const {min,q1,med,q3,max}=fiveNum(rawD);
      const mx=60,bx=mx,bw=W-mx*2,by=H/2,bh=60;
      const sc=(v)=>bx+(v-min)/(max-min||1)*bw;
      // whiskers
      ctx.strokeStyle=t.colA; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(sc(min),by); ctx.lineTo(sc(q1),by); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sc(q3),by); ctx.lineTo(sc(max),by); ctx.stroke();
      // caps
      [min,max].forEach(v=>{ctx.beginPath();ctx.moveTo(sc(v),by-15);ctx.lineTo(sc(v),by+15);ctx.stroke();});
      // box
      ctx.fillStyle=t.colA+'44'; ctx.fillRect(sc(q1),by-bh/2,sc(q3)-sc(q1),bh);
      ctx.strokeStyle=t.colA; ctx.lineWidth=2; ctx.strokeRect(sc(q1),by-bh/2,sc(q3)-sc(q1),bh);
      // median
      ctx.strokeStyle=t.accent; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(sc(med),by-bh/2); ctx.lineTo(sc(med),by+bh/2); ctx.stroke();
      // labels
      ctx.fillStyle=t.text; ctx.font='11px JetBrains Mono'; ctx.textAlign='center';
      [[min,'Min'],[q1,'Q1'],[med,'Med'],[q3,'Q3'],[max,'Max']].forEach(([v,l])=>{ ctx.fillText(v.toFixed(1),sc(v),by-bh/2-22); ctx.fillStyle=t.muted; ctx.font='10px Nunito'; ctx.fillText(l,sc(v),by-bh/2-8); ctx.fillStyle=t.text; ctx.font='11px JetBrains Mono'; });
      ctx.fillStyle=t.muted; ctx.font='12px Nunito'; ctx.textAlign='left'; ctx.textBaseline='alphabetic';
      ctx.fillText(`n=${rawD.length}   IQR=${(q3-q1).toFixed(2)}   Range=${(max-min).toFixed(2)}`,mx,H-14);
    } else if(m==='hist'){
      const bins=Math.max(4,Math.min(10,Math.round(rawD.length/2)));
      const min=Math.min(...rawD),max=Math.max(...rawD),binW=(max-min)/bins;
      const counts=new Array(bins).fill(0);
      rawD.forEach(v=>{ const i=Math.min(bins-1,Math.floor((v-min)/binW)); counts[i]++; });
      const maxC=Math.max(...counts);
      const mx=50,my=30,bw=(W-mx-30)/bins,bh=H-my-50;
      ctx.fillStyle=t.colA; ctx.textAlign='center';
      counts.forEach((c,i)=>{
        const x=mx+i*bw, barH=c/maxC*bh;
        ctx.fillStyle=t.colA+'BB'; ctx.fillRect(x,my+bh-barH,bw-2,barH);
        ctx.strokeStyle='#fff'; ctx.lineWidth=1; ctx.strokeRect(x,my+bh-barH,bw-2,barH);
        ctx.fillStyle=t.text; ctx.font='11px Nunito'; ctx.fillText(c,x+bw/2,my+bh-barH-6);
        ctx.fillStyle=t.muted; ctx.font='9px Nunito'; ctx.fillText((min+i*binW).toFixed(1),x,my+bh+16);
      });
      const mean=rawD.reduce((a,b)=>a+b,0)/rawD.length;
      ctx.fillStyle=t.muted; ctx.font='12px Nunito'; ctx.textAlign='left'; ctx.textBaseline='alphabetic';
      ctx.fillText(`Mean=${mean.toFixed(2)}   Min=${Math.min(...rawD)}   Max=${Math.max(...rawD)}   n=${rawD.length}`,mx,H-8);
    } else {
      const rawY=(document.getElementById('st-y')?.value||'').split(',').map(s=>parseFloat(s.trim())).filter(v=>!isNaN(v));
      const n=Math.min(rawD.length,rawY.length);
      if(n<2){ ctx.fillStyle=t.muted; ctx.textAlign='center'; ctx.fillText('Need X and Y data',W/2,H/2); return; }
      const xs=rawD.slice(0,n),ys=rawY.slice(0,n);
      const xMin=Math.min(...xs),xMax=Math.max(...xs),yMin=Math.min(...ys),yMax=Math.max(...ys);
      const mx=60,my=30,bw=W-mx-20,bh=H-my-50;
      const toC=(x,y)=>([mx+(x-xMin)/(xMax-xMin||1)*bw, my+bh-(y-yMin)/(yMax-yMin||1)*bh]);
      // axes
      ctx.strokeStyle=t.gridMajor; ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.moveTo(mx,my); ctx.lineTo(mx,my+bh); ctx.lineTo(mx+bw,my+bh); ctx.stroke();
      // points
      ctx.fillStyle=t.colA;
      xs.forEach((x,i)=>{ const [px,py]=toC(x,ys[i]); ctx.beginPath(); ctx.arc(px,py,5,0,Math.PI*2); ctx.fill(); });
      // LOBF
      const mx_=xs.reduce((a,b)=>a+b,0)/n, my_=ys.reduce((a,b)=>a+b,0)/n;
      const ssxy=xs.reduce((s,x,i)=>s+(x-mx_)*(ys[i]-my_),0);
      const ssx=xs.reduce((s,x)=>s+(x-mx_)**2,0);
      const m2=ssx?ssxy/ssx:0, b2=my_-m2*mx_;
      const [x1c,y1c]=toC(xMin,m2*xMin+b2), [x2c,y2c]=toC(xMax,m2*xMax+b2);
      ctx.strokeStyle=t.accent; ctx.lineWidth=2.5; ctx.setLineDash([8,5]);
      ctx.beginPath(); ctx.moveTo(x1c,y1c); ctx.lineTo(x2c,y2c); ctx.stroke(); ctx.setLineDash([]);
      const ssy=ys.reduce((s,y)=>s+(y-my_)**2,0);
      const r=ssx&&ssy?ssxy/Math.sqrt(ssx*ssy):0;
      ctx.fillStyle=t.text; ctx.font='12px JetBrains Mono'; ctx.textAlign='left'; ctx.textBaseline='alphabetic';
      ctx.fillText(`y = ${m2.toFixed(3)}x + ${b2.toFixed(3)}   r = ${r.toFixed(3)}`,mx,H-8);
    }
    ctx.textAlign='left'; ctx.textBaseline='alphabetic';
  }
  return {build,draw,show(){draw();}};
})());


/* ═══════════════════════════ PROBABILITY TREE ═══════════════════════════ */
MathsVis.register('prob', (() => {
  let canvas, ctx, zoom=1;
  function build(){
    canvas=document.getElementById('prob-canvas'); ctx=canvas.getContext('2d');
    const ctrl=document.getElementById('prob-controls');
    ctrl.innerHTML=`
      <label class="ctrl-label">Branches</label>
      <div class="radio-group"><label><input type="radio" name="pb" value="2" checked>2</label><label><input type="radio" name="pb" value="3">3</label></div>
      <label class="ctrl-label" style="margin-left:10px">Stages</label>
      <div class="radio-group"><label><input type="radio" name="ps" value="1">1</label><label><input type="radio" name="ps" value="2" checked>2</label><label><input type="radio" name="ps" value="3">3</label></div>
      <div class="divider"></div>
      <label class="ctrl-label">Labels S1</label><input type="text" id="pb-l1" value="H,T" style="width:80px">
      <label class="ctrl-label">Probs</label><input type="text" id="pb-p1" value="1/2,1/2" style="width:90px">
      <label class="ctrl-label">S2</label><input type="text" id="pb-l2" value="H,T" style="width:80px">
      <label class="ctrl-label">Probs</label><input type="text" id="pb-p2" value="1/2,1/2" style="width:90px">
      <button class="btn" id="pb-draw">Draw</button>
      <div class="divider"></div>
      <button class="btn zoom small" id="pb-zm">−</button>
      <span class="zoom-label" id="pb-zlbl">100%</span>
      <button class="btn zoom small" id="pb-zp">+</button>
    `;
    document.getElementById('pb-draw').onclick=draw;
    document.getElementById('pb-zp').onclick=()=>{ zoom=Math.min(3,zoom*1.25); document.getElementById('pb-zlbl').textContent=`${Math.round(zoom*100)}%`; draw(); };
    document.getElementById('pb-zm').onclick=()=>{ zoom=Math.max(0.3,zoom*0.8); document.getElementById('pb-zlbl').textContent=`${Math.round(zoom*100)}%`; draw(); };
    canvas.addEventListener('wheel',e=>{ e.preventDefault(); zoom=e.deltaY<0?Math.min(3,zoom*1.2):Math.max(0.3,zoom*0.83); document.getElementById('pb-zlbl').textContent=`${Math.round(zoom*100)}%`; draw(); },{passive:false});
  }

  function parseFrac(s){ s=s.trim(); if(s.includes('/'))return parseFloat(s.split('/')[0])/parseFloat(s.split('/')[1]); return parseFloat(s); }

  function draw(){
    if(!canvas) return;
    const W=canvas.width,H=canvas.height;
    const t=MathsVis.getThemeColors();
    ctx.clearRect(0,0,W,H); ctx.fillStyle=t.canvasBg; ctx.fillRect(0,0,W,H);
    const b=parseInt(document.querySelector('input[name="pb"]:checked')?.value||2);
    const stages=parseInt(document.querySelector('input[name="ps"]:checked')?.value||2);
    const lbls=[[],[]];
    const probs=[[],[]];
    for(let s=0;s<2;s++){
      const ll=(document.getElementById(`pb-l${s+1}`)?.value||'H,T').split(',').map(v=>v.trim()).slice(0,b);
      const pp=(document.getElementById(`pb-p${s+1}`)?.value||'1/2,1/2').split(',').map(v=>parseFrac(v)).slice(0,b);
      while(ll.length<b)ll.push('?');
      while(pp.length<b)pp.push(0);
      const sum=pp.reduce((a,v)=>a+v,0)||1;
      lbls[s]=ll; probs[s]=pp.map(v=>v/sum);
    }
    const COLS=[t.colA,t.colB,t.colC,t.colD,t.colE];
    const outcomes=[];
    const mx=60*zoom;
    const sw=(W-mx-160*zoom)/(stages||1)*zoom;
    const startX=mx;

    function drawNode(stage,px,py,cumP,cumL){
      if(stage>=stages){ outcomes.push({x:px,y:py,lbl:cumL,p:cumP}); return; }
      const n=b**stage, spread=(H*0.8*zoom)/Math.max(n,1);
      for(let i=0;i<b;i++){
        const nx=px+sw, ny=py+spread*(i-(b-1)/2);
        ctx.strokeStyle=COLS[i%5]; ctx.lineWidth=1.8;
        ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(nx,ny); ctx.stroke();
        ctx.fillStyle=COLS[i%5]; ctx.font=`bold ${Math.round(11*zoom)}px Nunito`; ctx.textAlign='center';
        ctx.fillText(`${lbls[stage][i]} (${probs[stage][i].toFixed(3)})`,(px+nx)/2,ny-8*zoom);
        ctx.fillStyle=COLS[i%5]; ctx.beginPath(); ctx.arc(nx,ny,9*zoom,0,Math.PI*2); ctx.fill();
        ctx.fillStyle='#fff'; ctx.fillText(lbls[stage][i],nx,ny+4*zoom);
        drawNode(stage+1,nx,ny,cumP*probs[stage][i],cumL+(cumL?',':'')+lbls[stage][i]);
      }
    }

    ctx.fillStyle=t.text; ctx.beginPath(); ctx.arc(startX,H/2,11*zoom,0,Math.PI*2); ctx.fill();

    drawNode(0,startX,H/2,1,'');

    let total=0;
    outcomes.forEach((o,i)=>{
      total+=o.p;
      const x=o.x+18*zoom, y=o.y+i*0;
      ctx.fillStyle=t.muted; ctx.font=`${Math.round(10*zoom)}px JetBrains Mono`; ctx.textAlign='left'; ctx.textBaseline='middle';
      ctx.fillText(`${o.lbl}: ${o.p.toFixed(4)}`,x,o.y);
    });
    ctx.fillStyle=t.accent; ctx.font=`bold ${Math.round(11*zoom)}px Nunito`; ctx.textAlign='left'; ctx.textBaseline='alphabetic';
    ctx.fillText(`Σ = ${total.toFixed(4)} (should be 1.000)`,mx,H-14);
    ctx.textAlign='left'; ctx.textBaseline='alphabetic';
  }
  return {build,draw,show(){draw();}};
})());


/* ═══════════════════════════ MENTAL MATHS ═══════════════════════════ */
MathsVis.register('mental', (() => {
  const DIFF={
    Easy:  {add:[1,20],sub:[1,20],mul:[1,5],div:[1,5]},
    Medium:{add:[10,99],sub:[10,99],mul:[2,12],div:[2,12]},
    Hard:  {add:[50,500],sub:[50,500],mul:[6,25],div:[6,25]},
    Expert:{add:[100,9999],sub:[100,999],mul:[11,99],div:[11,49]},
  };
  const GOOD=['Great job! 🎉','Correct! ✓','Nailed it! ⭐','Excellent! 🔥','Perfect! 💯'];
  const BAD=['Not quite…','Try again next time','Nearly there!'];
  let score=0,total=0,streak=0,best=0,answer=null,timerID=null,elapsed=0,timerOn=false,timerLimit=15;

  function build(){
    const sb=document.getElementById('mental-sidebar');
    sb.innerHTML=`
      <div class="sidebar-title">Operators</div>
      <label style="display:flex;align-items:center;gap:6px;padding:6px 10px;font-size:0.83rem;font-weight:700;cursor:pointer;color:var(--text)"><input type="checkbox" id="op-add" checked style="accent-color:var(--accent)"> Addition +</label>
      <label style="display:flex;align-items:center;gap:6px;padding:6px 10px;font-size:0.83rem;font-weight:700;cursor:pointer;color:var(--text)"><input type="checkbox" id="op-sub" style="accent-color:var(--accent)"> Subtraction −</label>
      <label style="display:flex;align-items:center;gap:6px;padding:6px 10px;font-size:0.83rem;font-weight:700;cursor:pointer;color:var(--text)"><input type="checkbox" id="op-mul" style="accent-color:var(--accent)"> Multiplication ×</label>
      <label style="display:flex;align-items:center;gap:6px;padding:6px 10px;font-size:0.83rem;font-weight:700;cursor:pointer;color:var(--text)"><input type="checkbox" id="op-div" style="accent-color:var(--accent)"> Division ÷</label>
      <hr style="border-color:var(--border);margin:10px 0">
      <div class="sidebar-title">Difficulty</div>
      ${Object.keys(DIFF).map(d=>`<label style="display:flex;align-items:center;gap:6px;padding:6px 10px;font-size:0.83rem;font-weight:700;cursor:pointer;color:var(--text)"><input type="radio" name="diff" value="${d}" ${d==='Medium'?'checked':''} style="accent-color:var(--accent)"> ${d}</label>`).join('')}
      <hr style="border-color:var(--border);margin:10px 0">
      <label style="display:flex;align-items:center;gap:6px;padding:6px 10px;font-size:0.83rem;font-weight:700;cursor:pointer;color:var(--text)"><input type="checkbox" id="use-timer" style="accent-color:var(--accent)"> Timer</label>
      <div style="padding:4px 10px"><input type="range" id="timer-limit" min="5" max="60" value="15" style="width:140px"><br><span style="font-size:0.75rem;color:var(--muted)" id="timer-disp">15s</span></div>
      <hr style="border-color:var(--border);margin:10px 0">
      <button class="btn" style="width:calc(100% - 20px);margin:0 10px" id="new-q">New Question</button>
      <button class="btn secondary" style="width:calc(100% - 20px);margin:6px 10px 0" id="reset-sc">Reset Score</button>
    `;
    const main=document.getElementById('mental-main');
    main.innerHTML=`
      <div id="mental-score-bar">
        <div class="score-chip">Score: <span id="sc-score">0/0</span></div>
        <div class="score-chip">Streak: <span id="sc-streak">0 🔥</span></div>
        <div class="score-chip">Best: <span id="sc-best">0</span></div>
        <div style="flex:1"></div>
        <div id="mental-timer"></div>
      </div>
      <div id="mental-question">–</div>
      <div id="mental-answer-row">
        <input type="number" id="mental-ans" placeholder="?" autocomplete="off">
        <button class="btn" id="mental-check">Check ↵</button>
      </div>
      <div id="mental-feedback">Type your answer and press Enter</div>
    `;
    document.getElementById('timer-limit').oninput=function(){ timerLimit=+this.value; document.getElementById('timer-disp').textContent=this.value+'s'; };
    document.getElementById('new-q').onclick=newQ;
    document.getElementById('reset-sc').onclick=resetScore;
    document.getElementById('mental-check').onclick=check;
    document.getElementById('mental-ans').addEventListener('keydown',e=>{ if(e.key==='Enter') check(); });
    document.querySelectorAll('input[name="diff"]').forEach(r=>r.addEventListener('change',newQ));
    newQ();
  }

  function getOps(){ return [['add','+'],['sub','−'],['mul','×'],['div','÷']].filter(([id])=>document.getElementById(`op-${id}`)?.checked).map(([,sym])=>sym); }

  function ri(a,b){ return Math.floor(Math.random()*(b-a+1))+a; }

  function newQ(){
    if(timerID){ clearInterval(timerID); timerID=null; }
    const ops=getOps(); if(!ops.length) return;
    const diff=document.querySelector('input[name="diff"]:checked')?.value||'Medium';
    const cfg=DIFF[diff];
    const sym=ops[Math.floor(Math.random()*ops.length)];
    let a,b,ans;
    if(sym==='+'){  a=ri(...cfg.add); b=ri(...cfg.add); ans=a+b; }
    else if(sym==='−'){ a=ri(...cfg.sub); b=ri(...cfg.sub); if(b>a){[a,b]=[b,a];} ans=a-b; }
    else if(sym==='×'){ a=ri(...cfg.mul); b=ri(...cfg.mul); ans=a*b; }
    else { b=ri(...cfg.div); ans=ri(...cfg.div); a=b*ans; }
    answer=ans;
    document.getElementById('mental-question').textContent=`${a}  ${sym}  ${b}  =  ?`;
    document.getElementById('mental-question').style.color='';
    document.getElementById('mental-ans').value='';
    document.getElementById('mental-feedback').textContent='Type your answer and press Enter';
    document.getElementById('mental-feedback').style.color='';
    document.getElementById('mental-ans').focus();

    timerOn=document.getElementById('use-timer')?.checked;
    timerLimit=parseInt(document.getElementById('timer-limit')?.value)||15;
    if(timerOn){ elapsed=0; updateTimerDisp(); timerID=setInterval(tick,1000); }
    else document.getElementById('mental-timer').textContent='';
  }

  function tick(){
    elapsed++;
    const rem=timerLimit-elapsed;
    updateTimerDisp(rem);
    if(rem<=0){ clearInterval(timerID); timerID=null; showFeedback(false,true); }
  }
  function updateTimerDisp(rem=timerLimit){
    document.getElementById('mental-timer').textContent=`⏱ ${rem}s`;
  }

  function check(){
    if(answer===null) return;
    if(timerID){ clearInterval(timerID); timerID=null; }
    const user=parseInt(document.getElementById('mental-ans').value);
    if(isNaN(user)){ document.getElementById('mental-feedback').textContent='⚠ Enter a whole number'; return; }
    const ok=user===answer;
    total++; if(ok){ score++; streak++; best=Math.max(best,streak); } else streak=0;
    updateScores(); showFeedback(ok);
  }

  function showFeedback(ok,timeout=false){
    const q=document.getElementById('mental-question');
    const fb=document.getElementById('mental-feedback');
    const t=MathsVis.getThemeColors();
    if(timeout){ q.style.color='#C1666B'; fb.style.color='#C1666B'; fb.textContent=`Time's up! Answer was ${answer}`; }
    else if(ok){ q.style.color='#52B788'; fb.style.color='#52B788'; fb.textContent=GOOD[Math.floor(Math.random()*GOOD.length)]; }
    else { q.style.color='#C1666B'; fb.style.color='#C1666B'; fb.textContent=`${BAD[Math.floor(Math.random()*BAD.length)]} — Answer was ${answer}`; }
    setTimeout(newQ,1500);
  }

  function updateScores(){
    document.getElementById('sc-score').textContent=`${score}/${total} (${Math.round(100*score/total)}%)`;
    document.getElementById('sc-streak').textContent=`${streak} 🔥`;
    document.getElementById('sc-best').textContent=best;
  }

  function resetScore(){ score=total=streak=best=0; updateScores(); newQ(); }

  return {build,show(){if(document.getElementById('mental-ans'))document.getElementById('mental-ans').focus();}};
})());
