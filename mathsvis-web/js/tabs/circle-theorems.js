/* ═══════════════════════════ CIRCLE THEOREMS ═══════════════════════════ */
MathsVis.register('circle', (() => {
  let canvas, ctx, current=0, dragging=null;

  const THEOREMS = [
    { name:'Angle at Centre',       hint:'Drag P — central angle is always 2× the inscribed angle', pts:{P:90,A:210,B:330} },
    { name:'Angle in Semicircle',   hint:'Drag P — ∠APB is always 90°',                            pts:{P:80} },
    { name:'Angles — Same Arc',     hint:'Drag P or Q — they see arc AB at the same angle',         pts:{P:100,Q:55} },
    { name:'Cyclic Quadrilateral',  hint:'Drag any vertex — opposite angles sum to 180°',           pts:{A:50,B:140,C:220,D:310} },
    { name:'Tangent–Radius',        hint:'Drag T — radius is always ⊥ to tangent',                  pts:{T:30} },
    { name:'Two Tangents',          hint:'Drag the external point — both tangents stay equal',       pts:{} },
    { name:'Alternate Segment',     hint:'Drag P or B — the two α angles are always equal',         pts:{P:150,B:300} },
  ];

  let ptAngles = THEOREMS.map(th => ({...th.pts}));
  let extX = null;

  function build() {
    canvas = document.getElementById('circle-canvas');
    ctx = canvas.getContext('2d');

    const sb = document.getElementById('circle-sidebar');
    sb.innerHTML = `<div class="sidebar-title">Theorems</div>`;
    THEOREMS.forEach((th,i) => {
      const btn = document.createElement('button');
      btn.className = 'sidebar-btn' + (i===0?' active':'');
      btn.textContent = th.name;
      btn.onclick = () => select(i);
      sb.appendChild(btn);
    });

    canvas.addEventListener('mousedown', onDown);
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mouseup', ()=>dragging=null);
    canvas.addEventListener('touchstart', e=>{e.preventDefault();onDown(touchEvt(e));},{passive:false});
    canvas.addEventListener('touchmove',  e=>{e.preventDefault();onMove(touchEvt(e));},{passive:false});
    canvas.addEventListener('touchend',   ()=>dragging=null);
  }

  function touchEvt(e){ const r=canvas.getBoundingClientRect(),t=e.touches[0]; return {offsetX:t.clientX-r.left,offsetY:t.clientY-r.top}; }

  function select(i) {
    current=i; dragging=null; extX=null;
    document.querySelectorAll('#circle-sidebar .sidebar-btn').forEach((b,j)=>b.classList.toggle('active',j===i));
    updateDesc();
    draw();
  }

  function updateDesc() {
    const el=document.getElementById('circle-desc');
    if(el){ el.innerHTML=`<strong>${THEOREMS[current].name}</strong> — ${THEOREMS[current].hint}<span class="text-muted" style="margin-left:12px">← drag orange dots</span>`; }
  }

  function cparams(){ const W=canvas.width,H=canvas.height; return {cx:W/2,cy:H/2,R:Math.min(W,H)/2-70,W,H}; }

  function pt(cx,cy,R,deg){ const r=deg*Math.PI/180; return [cx+R*Math.cos(r),cy-R*Math.sin(r)]; }

  function angAt(P,A,B){
    const v1=[A[0]-P[0],A[1]-P[1]], v2=[B[0]-P[0],B[1]-P[1]];
    const d=Math.sqrt(v1[0]**2+v1[1]**2)*Math.sqrt(v2[0]**2+v2[1]**2);
    if(d<0.1) return 0;
    return Math.acos(Math.max(-1,Math.min(1,(v1[0]*v2[0]+v1[1]*v2[1])/d)))*180/Math.PI;
  }

  function onDown(e) {
    const {cx,cy,R}=cparams(); const {offsetX:mx,offsetY:my}=e;
    if(current===5){ const ex=extX||cx+R+90; if(Math.hypot(mx-ex,my-cy)<22){dragging='__ext';return;} return; }
    const pa=ptAngles[current];
    for(const [name,ang] of Object.entries(pa)){
      const [px,py]=pt(cx,cy,R,ang);
      if(Math.hypot(mx-px,my-py)<22){dragging=name;return;}
    }
  }

  function onMove(e) {
    if(!dragging) return;
    const {cx,cy,R}=cparams(); const {offsetX:mx,offsetY:my}=e;
    if(dragging==='__ext'){
      const dx=mx-cx,dy=my-cy,d=Math.max(Math.hypot(dx,dy),R+25);
      extX=Math.round(cx+dx*d/Math.hypot(dx,dy));
    } else {
      let ang=Math.atan2(-(my-cy),mx-cx)*180/Math.PI;
      if(current===1&&(Math.abs(ang)<5||Math.abs(ang)>175)) return;
      ptAngles[current][dragging]=ang;
    }
    draw();
  }

  function draw() {
    if(!canvas) return;
    const {cx,cy,R,W,H}=cparams();
    const t=MathsVis.getThemeColors();
    ctx.clearRect(0,0,W,H); ctx.fillStyle=t.canvasBg; ctx.fillRect(0,0,W,H);

    // main circle
    ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2);
    ctx.strokeStyle=t.colA; ctx.lineWidth=2;
    ctx.fillStyle=t.gridMinor; ctx.fill(); ctx.stroke();

    // centre dot
    ctx.fillStyle=t.colA; ctx.beginPath(); ctx.arc(cx,cy,5,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=t.text; ctx.font='bold 11px Nunito'; ctx.textAlign='left'; ctx.textBaseline='top';
    ctx.fillText('O',cx+8,cy+4);

    const pa=ptAngles[current];
    const drawDot=(x,y,lbl,col)=>{
      ctx.fillStyle=col||t.accent; ctx.beginPath(); ctx.arc(x,y,8,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.stroke();
      if(lbl){ctx.fillStyle=t.text;ctx.font='bold 11px Nunito';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(lbl,x+18*(x<cx?-1:1),y-16*(y<cy?-1:1));}
    };
    const arcLine=(a1,a2,col,w=5)=>{
      const pts=[];
      for(let d=Math.min(a1,a2);d<=Math.max(a1,a2);d+=2){const r=d*Math.PI/180;pts.push([cx+R*Math.cos(r),cy-R*Math.sin(r)]);}
      if(pts.length<2) return;
      ctx.beginPath(); ctx.moveTo(...pts[0]); pts.slice(1).forEach(p=>ctx.lineTo(...p));
      ctx.strokeStyle=col; ctx.lineWidth=w; ctx.stroke();
    };

    updateDesc();
    ctx.textAlign='left'; ctx.textBaseline='alphabetic';

    if(current===0){
      const {P:pp,A:pa2,B:pb}=pa;
      const A=pt(cx,cy,R,pa2), B=pt(cx,cy,R,pb), P=pt(cx,cy,R,pp);
      arcLine(Math.min(pa2,pb),Math.max(pa2,pb),t.colE);
      [[cx,cy,A],[cx,cy,B]].forEach(([x1,y1,p2])=>{ ctx.strokeStyle='#C1666B';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(...p2);ctx.stroke(); });
      [[P,A],[P,B]].forEach(([p1,p2])=>{ ctx.strokeStyle=t.colB;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(...p1);ctx.lineTo(...p2);ctx.stroke(); });
      const central=angAt([cx,cy],A,B), inscr=angAt(P,A,B), ratio=central/(inscr||0.001);
      drawDot(...A,'A'); drawDot(...B,'B'); drawDot(...P,'P');
      ctx.fillStyle='#C1666B';ctx.font='bold 16px Lora,serif';ctx.textAlign='center';ctx.fillText(`${central.toFixed(1)}°`,cx,cy-20);
      ctx.fillStyle=t.colB;ctx.fillText(`${inscr.toFixed(1)}°`,P[0]+(P[0]<cx?-30:20),P[1]-20);
      ctx.fillStyle=t.text;ctx.font='12px JetBrains Mono,monospace';ctx.textAlign='center';
      ctx.fillText(`Central ÷ Inscribed = ${ratio.toFixed(3)}  (always 2.000)`,W/2,H-14);
    } else if(current===1){
      const pp=pa.P; const A=[cx-R,cy], B=[cx+R,cy], P=pt(cx,cy,R,pp);
      ctx.strokeStyle='#C1666B';ctx.lineWidth=2;ctx.setLineDash([8,5]);ctx.beginPath();ctx.moveTo(...A);ctx.lineTo(...B);ctx.stroke();ctx.setLineDash([]);
      [[P,A],[P,B]].forEach(([p1,p2])=>{ctx.strokeStyle=t.colB;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(...p1);ctx.lineTo(...p2);ctx.stroke();});
      const ang=angAt(P,A,B);
      if(Math.abs(ang-90)<3){const s=14;const dx=A[0]<P[0]?s:-s,dy=A[1]<P[1]?s:-s;ctx.strokeStyle=t.colB;ctx.lineWidth=2;ctx.strokeRect(P[0],P[1]-s,s,s);}
      drawDot(...A,'A','#C1666B'); drawDot(...B,'B','#C1666B'); drawDot(...P,'P');
      ctx.fillStyle=t.colB;ctx.font='bold 16px Lora,serif';ctx.textAlign='center';ctx.fillText(`∠APB = ${ang.toFixed(1)}°`,P[0],P[1]-28);
      ctx.fillStyle=t.text;ctx.font='12px JetBrains Mono,monospace';ctx.textAlign='center';ctx.fillText('Angle in semicircle = 90° always',W/2,H-14);
    } else if(current===2){
      const A=pt(cx,cy,R,210), B=pt(cx,cy,R,330), P=pt(cx,cy,R,pa.P), Q=pt(cx,cy,R,pa.Q);
      arcLine(210,330,t.colE);
      [P,Q].forEach(p=>{[[p,A],[p,B]].forEach(([p1,p2])=>{ctx.strokeStyle=t.colB;ctx.lineWidth=2;ctx.setLineDash([5,3]);ctx.beginPath();ctx.moveTo(...p1);ctx.lineTo(...p2);ctx.stroke();ctx.setLineDash([]);});});
      const angP=angAt(P,A,B), angQ=angAt(Q,A,B);
      drawDot(...A,'A'); drawDot(...B,'B'); drawDot(...P,'P','#C1666B'); drawDot(...Q,'Q',t.colB);
      ctx.fillStyle='#C1666B';ctx.font='bold 14px Lora,serif';ctx.textAlign='center';ctx.fillText(`∠P=${angP.toFixed(1)}°`,P[0],P[1]-22);
      ctx.fillStyle=t.colB;ctx.fillText(`∠Q=${angQ.toFixed(1)}°`,Q[0],Q[1]-22);
      ctx.fillStyle=t.text;ctx.font='12px JetBrains Mono,monospace';ctx.textAlign='center';ctx.fillText(`Difference = ${Math.abs(angP-angQ).toFixed(2)}° (always ~0)`,W/2,H-14);
    } else if(current===3){
      const pts={A:pt(cx,cy,R,pa.A),B:pt(cx,cy,R,pa.B),C:pt(cx,cy,R,pa.C),D:pt(cx,cy,R,pa.D)};
      const order=['A','B','C','D'];
      ctx.strokeStyle=t.colB;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(...pts['A']);order.forEach(k=>ctx.lineTo(...pts[k]));ctx.closePath();ctx.stroke();
      const angles={};
      order.forEach((k,i)=>{ const prev=order[(i+3)%4],next=order[(i+1)%4]; angles[k]=angAt(pts[k],pts[prev],pts[next]); });
      order.forEach((k,i)=>{ drawDot(...pts[k],k,[t.colA,t.colB,t.colC,t.colD][i]); ctx.fillStyle=[t.colA,t.colB,t.colC,t.colD][i];ctx.font='bold 12px Lora,serif';ctx.textAlign='center';ctx.fillText(`${angles[k].toFixed(0)}°`,pts[k][0]+(pts[k][0]<cx?-30:22),pts[k][1]+(pts[k][1]<cy?-14:14)); });
      const ac=angles.A+angles.C, bd=angles.B+angles.D;
      ctx.fillStyle=t.text;ctx.font='12px JetBrains Mono,monospace';ctx.textAlign='center';ctx.fillText(`∠A+∠C=${ac.toFixed(1)}°   ∠B+∠D=${bd.toFixed(1)}°  (both always 180°)`,W/2,H-14);
    } else if(current===4){
      const tang=pa.T; const T=pt(cx,cy,R,tang);
      const rad=tang*Math.PI/180, tdx=-Math.sin(rad),tdy=-Math.cos(rad),tlen=90;
      ctx.strokeStyle='#C1666B';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(...T);ctx.stroke();
      ctx.strokeStyle=t.colB;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(T[0]-tdx*tlen,T[1]-tdy*tlen);ctx.lineTo(T[0]+tdx*tlen,T[1]+tdy*tlen);ctx.stroke();
      const s=14, rx=-Math.cos(rad)*s, ry=Math.sin(rad)*s, tx=tdx*s, ty=tdy*s;
      ctx.strokeStyle=t.colB;ctx.lineWidth=2;ctx.strokeRect(T[0]+rx,T[1]+ry,tx,ty);
      drawDot(...T,'T');
      ctx.fillStyle=t.text;ctx.font='12px JetBrains Mono,monospace';ctx.textAlign='center';ctx.fillText('Radius ⊥ Tangent = 90° always',W/2,H-14);
    } else if(current===5){
      const ex=extX||cx+R+90, ey=cy;
      const dx=ex-cx,dy=ey-cy,d=Math.max(Math.hypot(dx,dy),R+1);
      const angTo=Math.atan2(dy,dx),half=Math.acos(Math.min(1,R/d));
      const T1=pt(cx,cy,R,(angTo-half)*180/Math.PI), T2=pt(cx,cy,R,(angTo+half)*180/Math.PI);
      [T1,T2].forEach(T=>{ctx.strokeStyle=t.colB;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(...T);ctx.stroke();});
      const l1=Math.hypot(ex-T1[0],ey-T1[1]), l2=Math.hypot(ex-T2[0],ey-T2[1]);
      drawDot(...T1,'T₁'); drawDot(...T2,'T₂');
      ctx.fillStyle=t.colD;ctx.beginPath();ctx.arc(ex,ey,9,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
      ctx.fillStyle=t.text;ctx.font='bold 11px Nunito';ctx.textAlign='center';ctx.fillText('P',ex,ey-18);
      ctx.fillStyle=t.text;ctx.font='12px JetBrains Mono,monospace';ctx.textAlign='center';ctx.fillText(`PT₁=${l1.toFixed(1)}  PT₂=${l2.toFixed(1)}  (always equal — drag P)`,W/2,H-14);
    } else if(current===6){
      const A=pt(cx,cy,R,60), B=pt(cx,cy,R,pa.B), P=pt(cx,cy,R,pa.P);
      const rad=pa.B*Math.PI/180, tdx=-Math.sin(rad),tdy=-Math.cos(rad),tlen=90;
      ctx.strokeStyle=t.colB;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(B[0]-tdx*tlen,B[1]-tdy*tlen);ctx.lineTo(B[0]+tdx*tlen,B[1]+tdy*tlen);ctx.stroke();
      ctx.strokeStyle='#C1666B';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(...A);ctx.lineTo(...B);ctx.stroke();
      [[P,A],[P,B]].forEach(([p1,p2])=>{ctx.strokeStyle=t.colE;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(...p1);ctx.lineTo(...p2);ctx.stroke();});
      const angIns=angAt(P,A,B);
      const chordAng=Math.atan2(-(A[1]-B[1]),A[0]-B[0]), tangAng=Math.atan2(-tdy,tdx);
      let alt=Math.abs((chordAng-tangAng)*180/Math.PI)%180; if(alt>90)alt=180-alt;
      drawDot(...A,'A'); drawDot(...B,'B'); drawDot(...P,'P');
      ctx.fillStyle=t.colE;ctx.font='bold 14px Lora,serif';ctx.textAlign='center';ctx.fillText(`α=${angIns.toFixed(1)}°`,P[0],P[1]-24);
      ctx.fillText(`α=${alt.toFixed(1)}°`,B[0]+tdx*tlen+14,B[1]+tdy*tlen+14);
      ctx.fillStyle=t.text;ctx.font='12px JetBrains Mono,monospace';ctx.textAlign='center';ctx.fillText(`Inscribed=${angIns.toFixed(1)}°  Alt.seg=${alt.toFixed(1)}°`,W/2,H-14);
    }

    ctx.textAlign='left'; ctx.textBaseline='alphabetic';
  }

  return { build, draw, show(){ updateDesc(); draw(); } };
})());
