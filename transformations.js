/* ═══════════════════════════ TRANSFORMATIONS ═══════════════════════════ */
MathsVis.register('xform', (() => {
  let canvas, ctx;
  const SHAPES = {
    Square:   [[1,1],[3,1],[3,3],[1,3]],
    Triangle: [[0,0],[4,0],[2,4]],
    Arrow:    [[0,1],[2,1],[2,0],[4,2],[2,4],[2,3],[0,3]],
    'L-Shape':[[0,0],[2,0],[2,2],[4,2],[4,4],[0,4]],
  };
  let original=SHAPES.Square.map(p=>[...p]), transformed=null, scale=45, originX=0, originY=0;

  function build(){
    canvas=document.getElementById('xform-canvas'); ctx=canvas.getContext('2d');
    const ctrl=document.getElementById('xform-controls');
    ctrl.innerHTML=`
      <label class="ctrl-label">Shape</label>
      <select id="xf-shape">${Object.keys(SHAPES).map(s=>`<option>${s}</option>`).join('')}</select>
      <div class="divider"></div>
      <div class="radio-group">
        <label><input type="radio" name="xftype" value="reflect" checked> Reflect</label>
        <label><input type="radio" name="xftype" value="rotate">  Rotate</label>
        <label><input type="radio" name="xftype" value="translate"> Translate</label>
        <label><input type="radio" name="xftype" value="enlarge"> Enlarge</label>
      </div>
      <div class="divider"></div>
      <span id="xf-params"></span>
      <button class="btn" id="xf-apply">Apply</button>
      <button class="btn secondary small" id="xf-reset">Reset</button>
    `;
    document.getElementById('xf-shape').onchange=()=>{ original=SHAPES[document.getElementById('xf-shape').value].map(p=>[...p]); transformed=null; draw(); };
    document.querySelectorAll('input[name="xftype"]').forEach(r=>r.addEventListener('change',buildParams));
    document.getElementById('xf-apply').onclick=applyTransform;
    document.getElementById('xf-reset').onclick=()=>{ original=SHAPES[document.getElementById('xf-shape').value].map(p=>[...p]); transformed=null; draw(); };
    buildParams();
  }

  function buildParams(){
    const m=document.querySelector('input[name="xftype"]:checked')?.value;
    const el=document.getElementById('xf-params');
    if(m==='reflect')    el.innerHTML=`<label class="ctrl-label">Line</label><select id="xf-p1"><option>y=0 (x-axis)</option><option>x=0 (y-axis)</option><option>y=x</option><option>y=−x</option></select>`;
    else if(m==='rotate')    el.innerHTML=`<label class="ctrl-label">Centre x</label><input type="number" id="xf-p1" value="0" style="width:60px"> <label class="ctrl-label">y</label><input type="number" id="xf-p2" value="0" style="width:60px"> <label class="ctrl-label">Angle°</label><input type="number" id="xf-p3" value="90" style="width:64px">`;
    else if(m==='translate') el.innerHTML=`<label class="ctrl-label">Vector x</label><input type="number" id="xf-p1" value="3" style="width:60px"> <label class="ctrl-label">y</label><input type="number" id="xf-p2" value="2" style="width:60px">`;
    else                     el.innerHTML=`<label class="ctrl-label">Centre x</label><input type="number" id="xf-p1" value="0" style="width:60px"> <label class="ctrl-label">y</label><input type="number" id="xf-p2" value="0" style="width:60px"> <label class="ctrl-label">Scale</label><input type="number" id="xf-p3" value="2" style="width:60px" step="0.5">`;
  }

  function gp(id){const el=document.getElementById(`xf-p${id}`);return el?(el.tagName==='SELECT'?el.value:parseFloat(el.value)||0):0;}

  function applyTransform(){
    const m=document.querySelector('input[name="xftype"]:checked')?.value;
    if(m==='reflect'){
      const line=gp(1);
      transformed=original.map(([x,y])=>{
        if(line==='y=0 (x-axis)') return [x,-y];
        if(line==='x=0 (y-axis)') return [-x,y];
        if(line==='y=x') return [y,x];
        return [-y,-x];
      });
    } else if(m==='rotate'){
      const [cx2,cy2,ang]=[gp(1),gp(2),gp(3)*Math.PI/180];
      transformed=original.map(([x,y])=>{const dx=x-cx2,dy=y-cy2;return [cx2+dx*Math.cos(ang)-dy*Math.sin(ang),cy2+dx*Math.sin(ang)+dy*Math.cos(ang)];});
    } else if(m==='translate'){
      const [vx,vy]=[gp(1),gp(2)]; transformed=original.map(([x,y])=>[x+vx,y+vy]);
    } else {
      const [cx2,cy2,sf]=[gp(1),gp(2),gp(3)]; transformed=original.map(([x,y])=>[cx2+sf*(x-cx2),cy2+sf*(y-cy2)]);
    }
    draw();
  }

  function toC(x,y,W,H){ return [W/2+x*scale,H/2-y*scale]; }

  function draw(){
    if(!canvas) return;
    const W=canvas.width,H=canvas.height;
    const t=MathsVis.getThemeColors();
    ctx.clearRect(0,0,W,H); ctx.fillStyle=t.canvasBg; ctx.fillRect(0,0,W,H);
    MathsVis.drawGrid(ctx,W,H);

    function drawShape(pts,col,dash=false,lbl=''){
      const cpts=pts.map(([x,y])=>toC(x,y,W,H));
      ctx.beginPath(); ctx.moveTo(...cpts[0]); cpts.slice(1).forEach(p=>ctx.lineTo(...p)); ctx.closePath();
      ctx.fillStyle=col+'40'; ctx.fill();
      ctx.strokeStyle=col; ctx.lineWidth=2.5;
      if(dash) ctx.setLineDash([8,5]);
      ctx.stroke(); ctx.setLineDash([]);
      if(lbl){ const cx2=cpts.reduce((s,p)=>s+p[0],0)/cpts.length, cy2=cpts.reduce((s,p)=>s+p[1],0)/cpts.length;
        ctx.fillStyle=col; ctx.font='bold 12px Nunito'; ctx.textAlign='center'; ctx.fillText(lbl,cx2,cy2); }
    }
    drawShape(original,t.colA,false,'Object');
    if(transformed) drawShape(transformed,t.colB,true,'Image');
    ctx.textAlign='left'; ctx.textBaseline='alphabetic';
  }

  return {build,draw,show(){draw();}};
})());


/* ═══════════════════════════ VECTORS ═══════════════════════════ */
MathsVis.register('vectors', (() => {
  let canvas, ctx, vectors=[];
  const VCOLS=['#4A90D9','#52B788','#C1666B','#9D8DF1','#F4B942'];

  function build(){
    canvas=document.getElementById('vectors-canvas'); ctx=canvas.getContext('2d');
    const ctrl=document.getElementById('vectors-controls');
    ctrl.innerHTML=`
      <label class="ctrl-label">Name</label><input type="text" id="vec-name" value="a" style="width:44px">
      <label class="ctrl-label">x</label><input type="number" id="vec-x" value="3" style="width:64px">
      <label class="ctrl-label">y</label><input type="number" id="vec-y" value="2" style="width:64px">
      <button class="btn" id="vec-add">Add Vector</button>
      <button class="btn secondary small" id="vec-clear">Clear</button>
      <div class="divider"></div>
      <span id="vec-info" style="font-size:0.8rem;color:var(--muted)"></span>
    `;
    document.getElementById('vec-add').onclick=()=>{
      const name=document.getElementById('vec-name').value||'v';
      const x=parseFloat(document.getElementById('vec-x').value)||0;
      const y=parseFloat(document.getElementById('vec-y').value)||0;
      vectors.push({name,x,y,col:VCOLS[vectors.length%5]});
      draw();
    };
    document.getElementById('vec-clear').onclick=()=>{ vectors=[]; draw(); };
  }

  function draw(){
    if(!canvas) return;
    const W=canvas.width,H=canvas.height;
    const t=MathsVis.getThemeColors();
    ctx.clearRect(0,0,W,H); ctx.fillStyle=t.canvasBg; ctx.fillRect(0,0,W,H);
    MathsVis.drawGrid(ctx,W,H);
    const sc=30, ox=W/2, oy=H/2;
    let cx=0,cy=0;

    function arrow(x1,y1,x2,y2,col,lbl){
      ctx.strokeStyle=col; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
      const ang=Math.atan2(y2-y1,x2-x1), al=12, aa=0.45;
      ctx.fillStyle=col; ctx.beginPath();
      ctx.moveTo(x2,y2);
      ctx.lineTo(x2-al*Math.cos(ang-aa),y2-al*Math.sin(ang-aa));
      ctx.lineTo(x2-al*Math.cos(ang+aa),y2-al*Math.sin(ang+aa));
      ctx.closePath(); ctx.fill();
      if(lbl){ ctx.fillStyle=col; ctx.font='bold 12px Nunito'; ctx.textAlign='center';
        ctx.fillText(lbl,(x1+x2)/2+10,(y1+y2)/2-10); }
    }

    vectors.forEach(v=>{
      const x1=ox+cx*sc, y1=oy-cy*sc, x2=ox+(cx+v.x)*sc, y2=oy-(cy+v.y)*sc;
      arrow(x1,y1,x2,y2,v.col,`${v.name}(${v.x},${v.y})`);
      cx+=v.x; cy+=v.y;
    });

    if(vectors.length>1){
      arrow(W/2,H/2,ox+cx*sc,oy-cy*sc,t.accent,'resultant');
      ctx.setLineDash([8,4]); ctx.strokeStyle=t.accent+'88'; ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.moveTo(W/2,H/2); ctx.lineTo(ox+cx*sc,oy-cy*sc); ctx.stroke(); ctx.setLineDash([]);
      const mag=Math.sqrt(cx*cx+cy*cy);
      document.getElementById('vec-info').textContent=`Resultant: (${cx.toFixed(2)}, ${cy.toFixed(2)})  |r| = ${mag.toFixed(3)}`;
    } else {
      document.getElementById('vec-info').textContent=vectors.length===0?'Add vectors tip-to-tail':`|v| = ${Math.sqrt(vectors[0].x**2+vectors[0].y**2).toFixed(3)}`;
    }
    ctx.textAlign='left'; ctx.textBaseline='alphabetic';
  }

  return {build,draw,show(){draw();}};
})());


/* ═══════════════════════════ SHAPES (Areas/Volumes/SA) ═══════════════════════════ */
MathsVis.register('shapes', (() => {
  let canvas, ctx, currentCat='Areas', currentShape='Rectangle';

  const SHAPE_DATA = {
    Areas:{
      Rectangle: {params:[['Length l','l',6],['Width w','w',4]], formula:'A = l × w', calc:p=>p.l*p.w, draw:'rect'},
      Triangle:  {params:[['Base b','b',8],['Height h','h',5]],   formula:'A = ½ × b × h', calc:p=>0.5*p.b*p.h, draw:'tri'},
      Circle:    {params:[['Radius r','r',5]],                     formula:'A = π × r²', calc:p=>Math.PI*p.r**2, draw:'circ'},
      Trapezium: {params:[['Top a','a',4],['Bottom b','b',8],['Height h','h',5]], formula:'A = ½(a+b)×h', calc:p=>0.5*(p.a+p.b)*p.h, draw:'trap'},
      Parallelogram:{params:[['Base b','b',8],['Height h','h',5]],formula:'A = b × h', calc:p=>p.b*p.h, draw:'para'},
      Sector:    {params:[['Radius r','r',5],['Angle θ°','θ',60]],formula:'A = ½r²θ (rad)', calc:p=>0.5*p.r**2*(p.θ*Math.PI/180), draw:'sector'},
    },
    Volumes:{
      Cuboid:   {params:[['l','l',6],['w','w',4],['h','h',3]],    formula:'V = l×w×h',       calc:p=>p.l*p.w*p.h, draw:'cuboid'},
      Cylinder: {params:[['r','r',3],['h','h',8]],                 formula:'V = πr²h',         calc:p=>Math.PI*p.r**2*p.h, draw:'cyl'},
      Sphere:   {params:[['r','r',4]],                             formula:'V = (4/3)πr³',    calc:p=>(4/3)*Math.PI*p.r**3, draw:'sphere'},
      Cone:     {params:[['r','r',3],['h','h',8]],                 formula:'V = (1/3)πr²h',   calc:p=>(1/3)*Math.PI*p.r**2*p.h, draw:'cone'},
    },
    'Surface Area':{
      Cuboid:   {params:[['l','l',6],['w','w',4],['h','h',3]],    formula:'SA = 2(lw+lh+wh)', calc:p=>2*(p.l*p.w+p.l*p.h+p.w*p.h), draw:'cuboid'},
      Cylinder: {params:[['r','r',3],['h','h',8]],                 formula:'SA = 2πr²+2πrh',  calc:p=>2*Math.PI*p.r**2+2*Math.PI*p.r*p.h, draw:'cyl'},
      Sphere:   {params:[['r','r',4]],                             formula:'SA = 4πr²',        calc:p=>4*Math.PI*p.r**2, draw:'sphere'},
      Cone:     {params:[['r','r',3],['h','h',8]],                 formula:'SA = πr²+πrl',     calc:p=>Math.PI*p.r**2+Math.PI*p.r*Math.sqrt(p.r**2+p.h**2), draw:'cone'},
    },
  };

  function build(){
    canvas=document.getElementById('shapes-canvas'); ctx=canvas.getContext('2d');
    buildCatBar(); buildSidebar(); buildControls();
  }

  function buildCatBar(){
    const bar=document.getElementById('shapes-cat-bar');
    bar.innerHTML='';
    Object.keys(SHAPE_DATA).forEach(cat=>{
      const btn=document.createElement('button');
      btn.className='btn'+(cat===currentCat?'':' secondary')+' small';
      btn.textContent=cat; btn.style.marginRight='4px';
      btn.onclick=()=>{ currentCat=cat; currentShape=Object.keys(SHAPE_DATA[cat])[0]; buildCatBar(); buildSidebar(); buildControls(); };
      bar.appendChild(btn);
    });
  }

  function buildSidebar(){
    const sb=document.getElementById('shapes-sidebar');
    sb.innerHTML=`<div class="sidebar-title">${currentCat}</div>`;
    Object.keys(SHAPE_DATA[currentCat]).forEach(name=>{
      const btn=document.createElement('button');
      btn.className='sidebar-btn'+(name===currentShape?' active':'');
      btn.textContent=name; btn.onclick=()=>{ currentShape=name; buildSidebar(); buildControls(); };
      sb.appendChild(btn);
    });
  }

  function buildControls(){
    const sd=SHAPE_DATA[currentCat][currentShape];
    const ctrl=document.getElementById('shapes-controls');
    ctrl.innerHTML=sd.params.map(([lbl,key,def])=>`<label class="ctrl-label">${lbl}</label><input type="number" id="sp-${key}" value="${def}" style="width:72px" step="0.5">`).join('')
      +`<button class="btn" id="shapes-calc">Calculate</button>`
      +`<label class="ctrl-label" style="margin-left:12px">Units</label><input type="text" id="sp-unit" value="cm" style="width:44px">`;
    document.getElementById('shapes-calc').onclick=calc;
    ctrl.querySelectorAll('input').forEach(i=>i.addEventListener('keydown',e=>{ if(e.key==='Enter') calc(); }));
    document.getElementById('shapes-result').textContent=sd.formula;
    calc();
  }

  function getP(){
    const sd=SHAPE_DATA[currentCat][currentShape]; const p={};
    sd.params.forEach(([,key])=>{ const v=parseFloat(document.getElementById(`sp-${key}`)?.value); if(!isNaN(v))p[key]=v; });
    return p;
  }

  function calc(){
    const sd=SHAPE_DATA[currentCat][currentShape]; const p=getP();
    try {
      const val=sd.calc(p), unit=document.getElementById('sp-unit')?.value||'cm';
      const suf=currentCat==='Volumes'?'³':'²';
      document.getElementById('shapes-result').innerHTML=`<strong>${sd.formula}</strong> &nbsp;→&nbsp; <span class="result-accent">${val.toFixed(4)} ${unit}${suf}</span>`;
    } catch(e){ document.getElementById('shapes-result').textContent='⚠ Check inputs'; }
    draw();
  }

  function draw(){
    if(!canvas) return;
    const W=canvas.width,H=canvas.height;
    const t=MathsVis.getThemeColors();
    ctx.clearRect(0,0,W,H); ctx.fillStyle=t.canvasBg; ctx.fillRect(0,0,W,H);
    const p=getP(); if(!p) return;
    const sd=SHAPE_DATA[currentCat][currentShape];
    const cx=W/2,cy=H/2,sc=Math.min(W,H)/2-60;
    ctx.textAlign='center'; ctx.textBaseline='middle';

    const dtype=sd.draw;
    if(dtype==='rect'){
      const l=p.l||6,w=p.w||4,ratio=l/Math.max(w,0.01);
      const pw=Math.min(sc,sc*Math.min(ratio,2)/2),ph=pw/ratio;
      ctx.fillStyle=t.colA+'55'; ctx.fillRect(cx-pw,cy-ph,pw*2,ph*2);
      ctx.strokeStyle=t.colA; ctx.lineWidth=3; ctx.strokeRect(cx-pw,cy-ph,pw*2,ph*2);
      ctx.fillStyle=t.colB; ctx.font='bold 13px Nunito'; ctx.fillText(`l = ${l}`,cx,cy+ph+22); ctx.fillText(`w = ${w}`,cx-pw-32,cy);
    } else if(dtype==='tri'){
      const b=p.b||8,h=p.h||5,bs=Math.min(sc*1.5/b,sc*1.2/h);
      const bw=b*bs,hh=h*bs;
      ctx.fillStyle=t.colA+'55'; ctx.beginPath(); ctx.moveTo(cx-bw/2,cy+hh/2); ctx.lineTo(cx+bw/2,cy+hh/2); ctx.lineTo(cx,cy-hh/2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle=t.colA; ctx.lineWidth=3; ctx.stroke();
      ctx.fillStyle=t.colB; ctx.font='bold 13px Nunito'; ctx.fillText(`b = ${b}`,cx,cy+hh/2+22); ctx.fillText(`h = ${h}`,cx+bw/2+36,cy);
      ctx.setLineDash([6,4]); ctx.strokeStyle=t.colB; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(cx,cy-hh/2); ctx.lineTo(cx,cy+hh/2); ctx.stroke(); ctx.setLineDash([]);
    } else if(dtype==='circ'){
      const r=p.r||5,pr=Math.min(sc*0.8,sc);
      ctx.fillStyle=t.colA+'55'; ctx.beginPath(); ctx.arc(cx,cy,pr,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle=t.colA; ctx.lineWidth=3; ctx.stroke();
      ctx.strokeStyle=t.colB; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+pr,cy); ctx.stroke();
      ctx.fillStyle=t.colB; ctx.font='bold 13px Nunito'; ctx.fillText(`r = ${r}`,cx+pr/2,cy-18);
    } else if(dtype==='trap'){
      const a=p.a||4,b=p.b||8,h=p.h||5,bs=Math.min(sc*1.5/b,sc/h);
      const bw=b*bs,aw=a*bs,hh=h*bs;
      ctx.fillStyle=t.colA+'55'; ctx.beginPath(); ctx.moveTo(cx-bw/2,cy+hh/2); ctx.lineTo(cx+bw/2,cy+hh/2); ctx.lineTo(cx+aw/2,cy-hh/2); ctx.lineTo(cx-aw/2,cy-hh/2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle=t.colA; ctx.lineWidth=3; ctx.stroke();
      ctx.fillStyle=t.colB; ctx.font='bold 12px Nunito'; ctx.fillText(`b=${b}`,cx,cy+hh/2+20); ctx.fillText(`a=${a}`,cx,cy-hh/2-14); ctx.fillText(`h=${h}`,cx+bw/2+36,cy);
    } else if(dtype==='sector'){
      const r=p.r||5,theta=p.θ||60,pr=sc*0.8;
      ctx.fillStyle=t.colA+'55'; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.arc(cx,cy,pr,0,-theta*Math.PI/180,true); ctx.closePath(); ctx.fill();
      ctx.strokeStyle=t.colA; ctx.lineWidth=3; ctx.stroke();
      ctx.fillStyle=t.colB; ctx.font='bold 12px Nunito'; ctx.fillText(`r=${r}`,cx+pr/2,cy-16); ctx.fillText(`θ=${theta}°`,cx+20,cy-30);
    } else if(dtype==='cuboid'){
      const l=p.l||6,w=p.w||4,h=p.h||3,s=Math.min(sc/3,50);
      const dz=s*1.5,dy=s*1.2,dx=s;
      const ox2=cx-dz/2-dx/2, oy2=cy+dy/2;
      ctx.fillStyle=t.colA+'55'; ctx.fillRect(ox2,oy2-dy,dz,dy);
      ctx.strokeStyle=t.colA; ctx.lineWidth=2; ctx.strokeRect(ox2,oy2-dy,dz,dy);
      ctx.fillStyle=t.colB+'55';
      ctx.beginPath(); ctx.moveTo(ox2,oy2-dy); ctx.lineTo(ox2+dx,oy2-dy-dx*0.4); ctx.lineTo(ox2+dz+dx,oy2-dy-dx*0.4); ctx.lineTo(ox2+dz,oy2-dy); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle=t.colC+'55';
      ctx.beginPath(); ctx.moveTo(ox2+dz,oy2); ctx.lineTo(ox2+dz+dx,oy2-dx*0.4); ctx.lineTo(ox2+dz+dx,oy2-dy-dx*0.4); ctx.lineTo(ox2+dz,oy2-dy); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle=t.text; ctx.font='bold 11px Nunito'; ctx.textAlign='center';
      ctx.fillText(`l=${l}`,ox2+dz/2,oy2+18); ctx.fillText(`h=${h}`,ox2-22,oy2-dy/2); ctx.fillText(`w=${w}`,ox2+dz+dx+28,oy2-dy/2);
    } else if(dtype==='cyl'){
      const r=p.r||3,h=p.h||8,pr=Math.min(sc*0.5,50),ph=Math.min(sc*0.8,120);
      const ew=pr,eh=pr*0.3;
      ctx.fillStyle=t.colA+'55'; ctx.fillRect(cx-pr,cy-ph/2,pr*2,ph);
      ctx.strokeStyle=t.colA; ctx.lineWidth=2; ctx.strokeRect(cx-pr,cy-ph/2,pr*2,ph);
      ctx.beginPath(); ctx.ellipse(cx,cy+ph/2,ew,eh,0,0,Math.PI*2); ctx.fillStyle=t.colB+'55'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx,cy-ph/2,ew,eh,0,0,Math.PI*2); ctx.fillStyle=t.colC+'55'; ctx.fill(); ctx.stroke();
      ctx.fillStyle=t.text; ctx.font='bold 11px Nunito'; ctx.fillText(`r=${r}`,cx,cy+ph/2+eh+20); ctx.fillText(`h=${h}`,cx+pr+28,cy);
    } else if(dtype==='sphere'){
      const r=p.r||4,pr=sc*0.75;
      ctx.fillStyle=t.colA+'55'; ctx.beginPath(); ctx.arc(cx,cy,pr,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle=t.colA; ctx.lineWidth=3; ctx.stroke();
      ctx.setLineDash([6,4]); ctx.strokeStyle=t.colA+'88'; ctx.beginPath(); ctx.ellipse(cx,cy,pr,pr*0.3,0,0,Math.PI*2); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle=t.colB; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+pr,cy); ctx.stroke();
      ctx.fillStyle=t.colB; ctx.font='bold 12px Nunito'; ctx.fillText(`r=${r}`,cx+pr/2,cy-16);
    } else if(dtype==='cone'){
      const r=p.r||3,h=p.h||8,pr=Math.min(sc*0.5,50),ph=Math.min(sc,110);
      ctx.fillStyle=t.colA+'55'; ctx.beginPath(); ctx.moveTo(cx-pr,cy+ph/2); ctx.lineTo(cx+pr,cy+ph/2); ctx.lineTo(cx,cy-ph/2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle=t.colA; ctx.lineWidth=2; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx,cy+ph/2,pr,pr*0.3,0,0,Math.PI*2); ctx.fillStyle=t.colB+'55'; ctx.fill(); ctx.stroke();
      ctx.fillStyle=t.text; ctx.font='bold 11px Nunito'; ctx.fillText(`r=${r}`,cx,cy+ph/2+pr*0.3+18); ctx.fillText(`h=${h}`,cx+pr+32,cy);
    }

    // formula watermark
    ctx.fillStyle=t.muted; ctx.font='italic 11px Lora,serif'; ctx.textAlign='right'; ctx.textBaseline='alphabetic';
    ctx.fillText(sd.formula,W-12,H-12);
    ctx.textAlign='left';
  }

  return {build,draw,show(){draw();}};
})());


/* ═══════════════════════════ BAR MODELS ═══════════════════════════ */
MathsVis.register('bars', (() => {
  let canvas, ctx;
  function build(){
    canvas=document.getElementById('bars-canvas'); ctx=canvas.getContext('2d');
    const ctrl=document.getElementById('bars-controls');
    ctrl.innerHTML=`
      <label class="ctrl-label">Parts (comma separated)</label>
      <input type="text" id="bars-inp" value="3, 5, 2" style="width:200px">
      <label class="ctrl-label">Labels (optional)</label>
      <input type="text" id="bars-lbl" value="A, B, C" style="width:160px">
      <label class="ctrl-label">Total</label>
      <input type="number" id="bars-total" value="" style="width:88px" placeholder="auto">
      <button class="btn" id="bars-draw">Draw</button>
    `;
    document.getElementById('bars-draw').onclick=draw;
    document.getElementById('bars-inp').addEventListener('keydown',e=>{ if(e.key==='Enter') draw(); });
  }

  function draw(){
    if(!canvas) return;
    const W=canvas.width,H=canvas.height;
    const t=MathsVis.getThemeColors();
    ctx.clearRect(0,0,W,H); ctx.fillStyle=t.canvasBg; ctx.fillRect(0,0,W,H);
    const rawParts=(document.getElementById('bars-inp')?.value||'3,5,2').split(',').map(s=>parseFloat(s.trim())).filter(v=>!isNaN(v)&&v>0);
    const rawLbls=(document.getElementById('bars-lbl')?.value||'').split(',').map(s=>s.trim());
    const total=parseFloat(document.getElementById('bars-total')?.value)||rawParts.reduce((a,b)=>a+b,0);
    if(!rawParts.length) return;
    const COLS=[t.colA,t.colB,t.colC,t.colD,t.colE];
    const bh=60,by=(H-bh*3)/2+bh,bx=60,bw=W-120;
    rawParts.forEach((v,i)=>{
      const x=bx+rawParts.slice(0,i).reduce((a,b)=>a+b,0)/total*bw;
      const w=v/total*bw;
      const col=COLS[i%5];
      ctx.fillStyle=col+'CC'; ctx.fillRect(x,by,w,bh);
      ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.strokeRect(x,by,w,bh);
      ctx.fillStyle='#fff'; ctx.font='bold 13px Nunito'; ctx.textAlign='center'; ctx.textBaseline='middle';
      if(w>30) ctx.fillText(rawLbls[i]||`P${i+1}`,x+w/2,by+bh/2);
      // value label
      ctx.fillStyle=col; ctx.font='12px Nunito'; ctx.fillText(v,x+w/2,by+bh+18);
    });
    // total bar
    ctx.fillStyle=t.muted; ctx.font='bold 11px Nunito'; ctx.textAlign='left'; ctx.textBaseline='alphabetic';
    ctx.fillText(`Total: ${total}`,bx,by+bh+42);
    const g=gcd(rawParts);
    if(rawParts.every(v=>v%g===0)){
      const simplified=rawParts.map(v=>v/g);
      ctx.fillText(`Ratio: ${simplified.join(' : ')}`,bx,by+bh+60);
    }
    ctx.textAlign='left';
  }

  function gcd(arr){ let g=arr[0]; arr.slice(1).forEach(v=>{ let a=Math.abs(Math.round(g)),b=Math.abs(Math.round(v)); while(b){[a,b]=[b,a%b];} g=a; }); return g||1; }

  return {build,draw,show(){draw();}};
})());
