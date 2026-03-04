/* ═══════════════════════════ SEQUENCES ═══════════════════════════ */
MathsVis.register('seqs', (() => {
  let canvas, ctx;

  function build() {
    canvas = document.getElementById('seqs-canvas');
    ctx = canvas.getContext('2d');
    const ctrl = document.getElementById('seqs-controls');
    ctrl.innerHTML = `
      <div class="radio-group">
        <label><input type="radio" name="seqmode" value="terms" checked> From Terms</label>
        <label><input type="radio" name="seqmode" value="nth"> From nth Term</label>
        <label><input type="radio" name="seqmode" value="geo"> Geometric</label>
      </div>
      <div class="divider"></div>
      <label class="ctrl-label" id="seqs-lbl">Terms (comma separated)</label>
      <input type="text" id="seqs-inp" value="3, 7, 11, 15, 19" style="width:220px">
      <label class="ctrl-label">Show</label>
      <input type="number" id="seqs-n" value="12" style="width:56px" min="3" max="30">
      <button class="btn" id="seqs-go">Analyse</button>
    `;
    document.querySelectorAll('input[name="seqmode"]').forEach(r => r.addEventListener('change', modeChange));
    document.getElementById('seqs-go').onclick = draw;
    document.getElementById('seqs-inp').addEventListener('keydown', e => { if(e.key==='Enter') draw(); });
    modeChange();
  }

  function modeChange() {
    const m = document.querySelector('input[name="seqmode"]:checked')?.value;
    const lbl = document.getElementById('seqs-lbl');
    const inp = document.getElementById('seqs-inp');
    if(m==='nth') { lbl.textContent='nth term formula'; inp.value='2n + 1'; }
    else if(m==='geo') { lbl.textContent='Terms (comma separated)'; inp.value='2, 6, 18, 54'; }
    else { lbl.textContent='Terms (comma separated)'; inp.value='3, 7, 11, 15, 19'; }
    draw();
  }

  function safeEvalN(expr, n) {
    try {
      const e = expr.replace(/\^/g,'**').replace(/n/g,'('+n+')');
      const v = new Function('"use strict";return ('+e+')')();
      return isFinite(v)?v:null;
    } catch { return null; }
  }

  function draw() {
    if(!canvas) return;
    const W=canvas.width, H=canvas.height;
    const t=MathsVis.getThemeColors();
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle=t.canvasBg; ctx.fillRect(0,0,W,H);

    const m = document.querySelector('input[name="seqmode"]:checked')?.value || 'terms';
    const rawInp = document.getElementById('seqs-inp')?.value || '';
    const nMax = parseInt(document.getElementById('seqs-n')?.value)||12;
    let terms=[], seqType='', nthStr='';

    if(m==='terms'||m==='geo') {
      terms = rawInp.split(',').map(s=>parseFloat(s.trim())).filter(v=>!isNaN(v));
      while(terms.length<nMax){ const d1=terms[terms.length-1]-terms[terms.length-2]; terms.push(terms[terms.length-1]+d1); }
      terms=terms.slice(0,nMax);
      if(m==='geo'&&terms.length>1){ const r=terms[1]/terms[0]; nthStr=`nth = ${terms[0]} × ${r.toFixed(3)}^(n−1)`; seqType='Geometric'; }
      else {
        const d1=terms.slice(1).map((v,i)=>v-terms[i]);
        const d2=d1.slice(1).map((v,i)=>v-d1[i]);
        if(d1.length&&Math.max(...d1.map(Math.abs))-Math.min(...d1.map(Math.abs))<0.01){ seqType='Arithmetic (linear)'; nthStr=`nth = ${d1[0]}n + ${(terms[0]-d1[0]).toFixed(4)}`.replace('+ -','- '); }
        else if(d2.length&&Math.max(...d2.map(Math.abs))-Math.min(...d2.map(Math.abs))<0.01){ seqType='Quadratic'; nthStr='Quadratic — see 2nd differences'; }
        else { seqType='Sequence'; nthStr='No simple pattern detected'; }
      }
    } else {
      for(let n=1;n<=nMax;n++){ const v=safeEvalN(rawInp,n); terms.push(v??0); }
      nthStr=`nth term = ${rawInp}`; seqType='From formula';
    }

    if(terms.length===0){ ctx.fillStyle=t.muted; ctx.font='14px Nunito'; ctx.textAlign='center'; ctx.fillText('Enter a sequence above',W/2,H/2); return; }

    const mx=60, my=40, bw=W-mx-20, bh=H-my-70;
    const minV=Math.min(...terms), maxV=Math.max(...terms);
    const range=maxV-minV||1;
    const barW=bw/terms.length*0.7;
    const gap=bw/terms.length;

    terms.forEach((v,i)=>{
      const bh2=Math.abs(v-minV)/range*bh*0.8+10;
      const bx=mx+gap*i+gap*0.15;
      const by=my+bh-(bh2-(minV<0?Math.abs(minV)/range*bh*0.8:0));
      ctx.fillStyle=t.colA;
      ctx.globalAlpha=0.85;
      ctx.fillRect(bx,by,barW,bh2);
      ctx.globalAlpha=1;
      ctx.fillStyle=t.text;
      ctx.font=`bold ${Math.min(11,Math.floor(gap*0.55))}px Nunito`;
      ctx.textAlign='center';
      if(gap>22) ctx.fillText(v.toFixed(v%1?2:0),bx+barW/2,by-5);
      ctx.fillStyle=t.muted;
      ctx.font='10px Nunito';
      ctx.fillText(i+1,bx+barW/2,my+bh+18);
    });

    ctx.fillStyle=t.text; ctx.font='bold 14px Lora,serif'; ctx.textAlign='left';
    ctx.fillText(seqType, mx, H-12);
    ctx.fillStyle=t.accent; ctx.font='13px Nunito';
    ctx.fillText(nthStr, mx, H-12+18>H?H-14:H-12+22);
    ctx.textAlign='left';
  }

  return { build, draw, show(){draw();} };
})());


/* ═══════════════════════════ ANGLE EXPLORER ═══════════════════════════ */
MathsVis.register('angle', (() => {
  let canvas, ctx, angle=45;

  function build() {
    canvas = document.getElementById('angle-canvas');
    ctx = canvas.getContext('2d');
    const ctrl = document.getElementById('angle-controls');
    ctrl.innerHTML = `
      <label class="ctrl-label">Angle</label>
      <input type="range" id="angle-slider" min="0" max="360" value="45" style="width:220px">
      <input type="number" id="angle-num" value="45" style="width:72px"> °
      <div class="divider"></div>
      <span id="angle-type" style="font-weight:800;color:var(--accent);font-size:0.9rem">Acute</span>
    `;
    const slider=document.getElementById('angle-slider'), num=document.getElementById('angle-num');
    slider.oninput=()=>{ angle=+slider.value; num.value=angle; updateType(); draw(); };
    num.oninput=()=>{ angle=Math.max(0,Math.min(360,+num.value||0)); slider.value=angle; updateType(); draw(); };
    updateType();
  }

  function updateType() {
    const types=['Zero','Acute','Right','Obtuse','Straight','Reflex','Full'];
    const t=[0,1,90,91,180,181,360];
    let lbl='';
    if(angle===0)lbl='Zero';
    else if(angle===90)lbl='Right';
    else if(angle===180)lbl='Straight';
    else if(angle===360)lbl='Full';
    else if(angle<90)lbl='Acute';
    else if(angle<180)lbl='Obtuse';
    else lbl='Reflex';
    const el=document.getElementById('angle-type');
    if(el) el.textContent=lbl;
  }

  function draw() {
    if(!canvas) return;
    const W=canvas.width, H=canvas.height;
    const t=MathsVis.getThemeColors();
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle=t.canvasBg; ctx.fillRect(0,0,W,H);

    const cx=W/2, cy=H/2, R=Math.min(W,H)*0.36;
    const rad=angle*Math.PI/180;

    // arc fill
    ctx.beginPath(); ctx.moveTo(cx,cy);
    ctx.arc(cx,cy,R,0,-rad,true);
    ctx.closePath();
    ctx.fillStyle=t.colA+'33'; ctx.fill();

    // circle
    ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2);
    ctx.strokeStyle=t.gridMajor; ctx.lineWidth=1.5; ctx.stroke();

    // arm 1 (right / 0°)
    ctx.strokeStyle=t.colB; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+R,cy); ctx.stroke();

    // arm 2
    ctx.strokeStyle=t.accent; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(cx,cy);
    ctx.lineTo(cx+R*Math.cos(-rad),cy+R*Math.sin(-rad)); ctx.stroke();

    // angle arc
    ctx.beginPath(); ctx.arc(cx,cy,R*0.28,0,-rad,true);
    ctx.strokeStyle=t.accent; ctx.lineWidth=2; ctx.stroke();

    // angle label
    const midA=-rad/2;
    ctx.fillStyle=t.accent; ctx.font='bold 20px Lora,serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(angle+'°', cx+R*0.38*Math.cos(midA), cy+R*0.38*Math.sin(midA));

    // right-angle box if 90
    if(Math.abs(angle-90)<1){
      ctx.strokeStyle=t.text; ctx.lineWidth=2;
      const s=18;
      ctx.strokeRect(cx,cy-s,s,s);
    }

    // trig values
    if(angle>0&&angle<360){
      const r2=angle*Math.PI/180;
      const lines=[
        `sin(${angle}°) = ${Math.sin(r2).toFixed(4)}`,
        `cos(${angle}°) = ${Math.cos(r2).toFixed(4)}`,
        `tan(${angle}°) = ${Math.abs(Math.tan(r2))>100?'undefined':Math.tan(r2).toFixed(4)}`,
      ];
      ctx.textAlign='left'; ctx.font='13px JetBrains Mono,monospace';
      lines.forEach((l,i)=>{ ctx.fillStyle=[t.colA,t.colB,t.colC][i]; ctx.fillText(l,20,H-20-i*22); });
    }
    ctx.textAlign='left'; ctx.textBaseline='alphabetic';
  }

  return { build, draw, show(){draw();} };
})());


/* ═══════════════════════════ PYTHAGORAS & TRIG ═══════════════════════════ */
MathsVis.register('pyth', (() => {
  let canvas, ctx;

  function build() {
    canvas = document.getElementById('pyth-canvas');
    ctx = canvas.getContext('2d');
    const ctrl = document.getElementById('pyth-controls');
    ctrl.innerHTML = `
      <div class="radio-group">
        <label><input type="radio" name="pmode" value="pyth" checked> Pythagoras</label>
        <label><input type="radio" name="pmode" value="trig"> Trigonometry</label>
        <label><input type="radio" name="pmode" value="sine"> Sine Rule</label>
        <label><input type="radio" name="pmode" value="cosine"> Cosine Rule</label>
      </div>
      <div class="divider"></div>
      <span id="pyth-inputs"></span>
      <button class="btn" id="pyth-solve">Solve</button>
      <button class="btn secondary small" id="pyth-clear">Clear</button>
    `;
    document.querySelectorAll('input[name="pmode"]').forEach(r=>r.addEventListener('change', buildInputs));
    document.getElementById('pyth-solve').onclick = solve;
    document.getElementById('pyth-clear').onclick = () => {
      document.querySelectorAll('#pyth-inputs input').forEach(e=>e.value='');
      document.getElementById('pyth-result').textContent='Enter known values and press Solve';
      draw();
    };
    buildInputs();
  }

  function inp(id, label, def='', w=72) {
    return `<label class="ctrl-label">${label}</label><input type="number" id="pi-${id}" value="${def}" style="width:${w}px" step="any">`;
  }

  function buildInputs() {
    const m=document.querySelector('input[name="pmode"]:checked')?.value||'pyth';
    const el=document.getElementById('pyth-inputs');
    if(m==='pyth')   el.innerHTML = inp('a','a =','3')+inp('b','b =','4')+inp('c','c =');
    else if(m==='trig') el.innerHTML = inp('a','opp a =')+inp('b','adj b =')+inp('c','hyp c =')+inp('th','θ °');
    else              el.innerHTML = inp('a','a =')+inp('b','b =')+inp('c','c =')+inp('A','A °')+inp('B','B °')+inp('C','C °');
    draw();
  }

  function getV(id) { const el=document.getElementById(`pi-${id}`); if(!el) return null; const v=parseFloat(el.value); return isNaN(v)||v<=0?null:v; }
  function setV(id,v){ const el=document.getElementById(`pi-${id}`); if(el) el.value=v.toFixed(4); }
  function setRes(msg){ const el=document.getElementById('pyth-result'); if(el) el.innerHTML=`<span class="result-accent">${msg}</span>`; }

  function solve() {
    const m=document.querySelector('input[name="pmode"]:checked')?.value||'pyth';
    if(m==='pyth'){
      const a=getV('a'),b=getV('b'),c=getV('c');
      if(a&&b&&!c){ const cv=Math.sqrt(a*a+b*b); setV('c',cv); setRes(`c = √(${a}²+${b}²) = ${cv.toFixed(4)}`); }
      else if(a&&c&&!b){ if(c<=a){setRes('⚠ c must be > a');return;} const bv=Math.sqrt(c*c-a*a); setV('b',bv); setRes(`b = ${bv.toFixed(4)}`); }
      else if(b&&c&&!a){ if(c<=b){setRes('⚠ c must be > b');return;} const av=Math.sqrt(c*c-b*b); setV('a',av); setRes(`a = ${av.toFixed(4)}`); }
      else setRes('✓ '+( (a&&b&&c)?`Check: ${(a*a+b*b).toFixed(2)} vs ${(c*c).toFixed(2)}`:'Need 2 of a,b,c'));
    } else if(m==='trig'){
      const a=getV('a'),b=getV('b'),c=getV('c'),th=getV('th');
      if(c&&th){ const r=th*Math.PI/180; setV('a',c*Math.sin(r)); setV('b',c*Math.cos(r)); setRes(`opp=${(c*Math.sin(r)).toFixed(4)}, adj=${(c*Math.cos(r)).toFixed(4)}`); }
      else if(a&&b){ const tv=Math.atan2(a,b)*180/Math.PI,cv=Math.sqrt(a*a+b*b); setV('th',tv.toFixed(4)); setV('c',cv.toFixed(4)); setRes(`θ=${tv.toFixed(4)}°, hyp=${cv.toFixed(4)}`); }
      else setRes('⚠ Need more values');
    } else if(m==='sine'){
      const a=getV('a'),b=getV('b'),c=getV('c'),A=getV('A'),B=getV('B');
      let ratio=null;
      if(a&&A) ratio=a/Math.sin(A*Math.PI/180);
      else if(b&&B) ratio=b/Math.sin(B*Math.PI/180);
      if(ratio){
        if(!a&&B) setV('a',(ratio*Math.sin(B*Math.PI/180)).toFixed(4));
        if(!b&&A) setV('b',(ratio*Math.sin(A*Math.PI/180)).toFixed(4));
        if(!A&&a) setV('A',(Math.asin(Math.min(1,a/ratio))*180/Math.PI).toFixed(4));
        if(!B&&b) setV('B',(Math.asin(Math.min(1,b/ratio))*180/Math.PI).toFixed(4));
        const nA=getV('A')||0, nB=getV('B')||0;
        if(!getV('C')&&nA+nB<180) setV('C',(180-nA-nB).toFixed(4));
        const nC=getV('C'); if(!c&&nC) setV('c',(ratio*Math.sin(nC*Math.PI/180)).toFixed(4));
        setRes(`a/sin(A) = b/sin(B) = c/sin(C) = ${ratio.toFixed(4)}`);
      } else setRes('⚠ Need one side and its opposite angle');
    } else { // cosine
      const a=getV('a'),b=getV('b'),c=getV('c'),A=getV('A');
      if(b&&c&&A){ const av=Math.sqrt(b*b+c*c-2*b*c*Math.cos(A*Math.PI/180)); setV('a',av.toFixed(4)); setRes(`a = ${av.toFixed(4)}`); }
      else if(a&&b&&c){ const Av=Math.acos((b*b+c*c-a*a)/(2*b*c))*180/Math.PI; const Bv=Math.acos((a*a+c*c-b*b)/(2*a*c))*180/Math.PI; setV('A',Av.toFixed(4)); setV('B',Bv.toFixed(4)); setV('C',(180-Av-Bv).toFixed(4)); setRes(`A=${Av.toFixed(2)}°  B=${Bv.toFixed(2)}°  C=${(180-Av-Bv).toFixed(2)}°`); }
      else setRes('⚠ Need (b,c,A) to find a, or (a,b,c) to find angles');
    }
    draw();
  }

  function draw() {
    if(!canvas) return;
    const W=canvas.width, H=canvas.height;
    const t=MathsVis.getThemeColors();
    ctx.clearRect(0,0,W,H); ctx.fillStyle=t.canvasBg; ctx.fillRect(0,0,W,H);
    const m=document.querySelector('input[name="pmode"]:checked')?.value||'pyth';
    if(m==='pyth'||m==='trig') drawRightTriangle(t,W,H);
    else drawGeneralTriangle(t,W,H,m);
  }

  function drawRightTriangle(t,W,H) {
    const a=getV('a')||3, b=getV('b')||4, c=getV('c')||Math.sqrt(a*a+b*b);
    const theta=getV('th')||Math.atan2(a,b)*180/Math.PI;
    const mx=80,my=60,bw=W-mx*2,bh=H-my-80;
    const scale=Math.min(bw/(b+1),bh/(a+1),80)*0.85;
    const px=mx+(bw-b*scale)/2, py=my+bh-(bh-a*scale)/2;
    const P=[px,py], Q=[px+b*scale,py], R=[px,py-a*scale];
    ctx.fillStyle=t.gridMinor;
    ctx.beginPath(); ctx.moveTo(...P); ctx.lineTo(...Q); ctx.lineTo(...R); ctx.closePath(); ctx.fill();
    [[P,Q,t.colB],[P,R,t.colA],[Q,R,t.colC]].forEach(([p1,p2,col])=>{
      ctx.strokeStyle=col; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(...p1); ctx.lineTo(...p2); ctx.stroke();
    });
    // right-angle box
    const s=16; ctx.strokeStyle=t.text; ctx.lineWidth=2; ctx.strokeRect(P[0],P[1]-s,s,s);
    // labels
    ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font='bold 13px Lora,serif';
    const mid=(p1,p2,ox=0,oy=0)=>[(p1[0]+p2[0])/2+ox,(p1[1]+p2[1])/2+oy];
    ctx.fillStyle=t.colB; ctx.fillText(`b=${b.toFixed(3)}`, ...mid(P,Q,0,22));
    ctx.fillStyle=t.colA; ctx.fillText(`a=${a.toFixed(3)}`, ...mid(P,R,-44,0));
    ctx.fillStyle=t.colC; ctx.fillText(`c=${c.toFixed(3)}`, ...mid(Q,R,44,-10));
    // angle arc
    const ar=38, sa=(180-theta)*Math.PI/180;
    ctx.beginPath(); ctx.arc(Q[0],Q[1],ar,Math.PI-theta*Math.PI/180,Math.PI);
    ctx.strokeStyle=t.accent; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle=t.accent; ctx.font='bold 12px Lora,serif';
    ctx.fillText(theta.toFixed(1)+'°', Q[0]-ar-28, Q[1]-10);
    // formulae
    const rad=theta*Math.PI/180;
    const lines=['SOH·CAH·TOA',`sin θ = ${Math.sin(rad).toFixed(4)}`,`cos θ = ${Math.cos(rad).toFixed(4)}`,`tan θ = ${Math.abs(Math.tan(rad))>99?'undef':Math.tan(rad).toFixed(4)}`,`a²+b²=c²`];
    const cols=[t.text,t.colA,t.colB,t.colC,t.text];
    ctx.textAlign='left'; lines.forEach((l,i)=>{ ctx.fillStyle=cols[i]; ctx.font=i===0?'bold 13px Lora,serif':'12px JetBrains Mono,monospace'; ctx.fillText(l,W-210,my+22+i*22); });
  }

  function drawGeneralTriangle(t,W,H,mode) {
    const a=getV('a')||5, b=getV('b')||6, c=getV('c')||7;
    const A=getV('A')||Math.acos((b*b+c*c-a*a)/(2*b*c))*180/Math.PI;
    const B=getV('B')||Math.acos((a*a+c*c-b*b)/(2*a*c))*180/Math.PI;
    const C=180-A-B;
    const scale=Math.min((W-180)/(c+1),(H-120)/(b*Math.sin(A*Math.PI/180)+1),60)*0.85;
    const ox=(W-c*scale)/2, oy=H-60;
    const Cp=[ox,oy], Bp=[ox+c*scale,oy];
    const Ax=ox+b*scale*Math.cos(C*Math.PI/180), Ay=oy-b*scale*Math.sin(C*Math.PI/180);
    const Ap=[Ax,Ay];
    ctx.fillStyle=t.gridMinor;
    ctx.beginPath(); ctx.moveTo(...Ap); ctx.lineTo(...Bp); ctx.lineTo(...Cp); ctx.closePath(); ctx.fill();
    [[Bp,Cp,t.colA],[Ap,Cp,t.colB],[Ap,Bp,t.colC]].forEach(([p1,p2,col])=>{
      ctx.strokeStyle=col; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(...p1); ctx.lineTo(...p2); ctx.stroke();
    });
    const mid=(p1,p2,ox=0,oy=0)=>[(p1[0]+p2[0])/2+ox,(p1[1]+p2[1])/2+oy];
    ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font='bold 12px Lora,serif';
    ctx.fillStyle=t.colA; ctx.fillText(`a=${a.toFixed(3)}`,...mid(Bp,Cp,0,22));
    ctx.fillStyle=t.colB; ctx.fillText(`b=${b.toFixed(3)}`,...mid(Ap,Cp,-44,0));
    ctx.fillStyle=t.colC; ctx.fillText(`c=${c.toFixed(3)}`,...mid(Ap,Bp,0,-22));
    [[Ap,'A',A],[Bp,'B',B],[Cp,'C',C]].forEach(([P,lbl,ang])=>{
      ctx.fillStyle=t.accent; ctx.beginPath(); ctx.arc(P[0],P[1],6,0,Math.PI*2); ctx.fill();
      ctx.fillStyle=t.text; ctx.font='bold 11px Nunito'; ctx.textAlign='center';
      ctx.fillText(`${lbl}=${ang.toFixed(1)}°`,P[0]+(P[0]<W/2?-30:30),P[1]+(P[1]<H/2?-14:14));
    });
    // rule panel
    ctx.textAlign='left'; ctx.textBaseline='alphabetic';
    const lines = mode==='sine'
      ? ['Sine Rule','a/sin A = b/sin B = c/sin C',`ratio = ${(a/Math.sin(A*Math.PI/180)).toFixed(3)}`]
      : ['Cosine Rule','a²=b²+c²−2bc·cos A',`verify: ${(b*b+c*c-2*b*c*Math.cos(A*Math.PI/180)).toFixed(2)} = ${(a*a).toFixed(2)}`];
    lines.forEach((l,i)=>{ ctx.fillStyle=i===0?t.accent:i===1?t.muted:t.text; ctx.font=i===0?'bold 13px Lora,serif':'12px JetBrains Mono,monospace'; ctx.fillText(l,W-240,60+i*22); });
  }

  return { build, draw, show(){draw();} };
})());
