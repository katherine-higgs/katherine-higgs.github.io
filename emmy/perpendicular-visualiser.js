/* Emmy: in-slide perpendicular-line visualiser */
(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const norm=s=>(s||'').replace(/[−–]/g,'-').replace(/\s+/g,' ').trim();
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a||1};
const frac=(n,d)=>{if(d<0){n=-n;d=-d}const g=gcd(n,d);n/=g;d/=g;return d===1?String(n):`${n}/${d}`};
function parseLine(s){
 const m=s.match(/y\s*=\s*([+-]?\s*(?:\d+(?:\.\d+)?|\d*)?)\s*x(?:\s*([+-])\s*(\d+(?:\.\d+)?))?/i);
 if(!m)return null;
 let a=(m[1]||'1').replace(/\s/g,''); if(a===''||a==='+')a='1';if(a==='-')a='-1';
 return {m:Number(a),c:m[2]?(m[2]==='-'?-1:1)*Number(m[3]):0};
}
function points(s){
 const re=/\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)/g,out=[];let m;
 while((m=re.exec(s))!==null)out.push({x:Number(m[1]),y:Number(m[2])});
 return out;
}
function getModel(text){
 const t=norm(text);
 const pts=points(t);
 if(/perpendicular/i.test(t)&&pts.length>=3){
   const [a,b,c]=pts,dx=b.x-a.x,dy=b.y-a.y;
   if(dx!==0&&dy!==0){const m=dy/dx,pm=-dx/dy;return {m,c:a.y-m*a.x,pm,pc:c.y-pm*c.x,point:c,kind:'three points'};}
 }
 const line=parseLine(t);
 if(line&&pts.length){
   const p=pts[pts.length-1];
   if(line.m!==0)return {m:line.m,c:line.c,pm:-1/line.m,pc:p.y-(-1/line.m)*p.x,point:p,kind:'line and point'};
 }
 const gm=t.match(/gradient\s*(?:of\s*)?(?:the\s*)?(?:original\s*)?line\s*(?:is|=)\s*(-?\d+(?:\.\d+)?)/i)
   ||t.match(/gradient\s*(-?\d+(?:\.\d+)?)/i);
 if(gm){const m=Number(gm[1]);if(m!==0)return {m,c:0,pm:-1/m,pc:0,point:{x:0,y:0},kind:'gradient'};}
 return null;
}
function nice(n){return Number.isInteger(n)?String(n):Number(n.toFixed(2)).toString()}
function renderGraph(model,showPerp,showGradient,showAngle){
 const W=500,H=330,pad=38;
 const vals=[-5,5,model.c,model.pc,model.point.x,model.point.y];
 const span=Math.max(5,...vals.map(Math.abs))+1;
 const min=-span,max=span;
 const X=x=>pad+(x-min)/(max-min)*(W-2*pad),Y=y=>H-pad-(y-min)/(max-min)*(H-2*pad);
 let grid='';
 for(let n=Math.ceil(min);n<=max;n++){grid+=`<line x1="${X(n)}" y1="${pad}" x2="${X(n)}" y2="${H-pad}" stroke="#e5e7eb"/><line x1="${pad}" y1="${Y(n)}" x2="${W-pad}" y2="${Y(n)}" stroke="#e5e7eb"/>`;}
 const axes=`<line x1="${X(0)}" y1="${pad}" x2="${X(0)}" y2="${H-pad}" stroke="#374151" stroke-width="2"/><line x1="${pad}" y1="${Y(0)}" x2="${W-pad}" y2="${Y(0)}" stroke="#374151" stroke-width="2"/>`;
 const seg=(m,c,col)=>`<line x1="${X(min)}" y1="${Y(m*min+c)}" x2="${X(max)}" y2="${Y(m*max+c)}" stroke="${col}" stroke-width="3.5" stroke-linecap="round"/>`;
 let lines=seg(model.m,model.c,'#2563eb');
 if(showPerp)lines+=seg(model.pm,model.pc,'#ea580c');
 let marker=`<circle cx="${X(model.point.x)}" cy="${Y(model.point.y)}" r="5" fill="#ea580c" stroke="white" stroke-width="2"/><text x="${X(model.point.x)+9}" y="${Y(model.point.y)-9}" font-size="12" fill="#9a3412">(${nice(model.point.x)}, ${nice(model.point.y)})</text>`;
 let angle='';
 if(showAngle&&showPerp){
   const x=model.point.x,y=model.point.y,scale=0.45;
   const v1=[1,model.m],v2=[1,model.pm],l1=Math.hypot(...v1),l2=Math.hypot(...v2);
   const a=[x+scale*v1[0]/l1,y+scale*v1[1]/l1],b=[x+scale*(v1[0]/l1+v2[0]/l2),y+scale*(v1[1]/l1+v2[1]/l2)],c=[x+scale*v2[0]/l2,y+scale*v2[1]/l2];
   angle=`<polyline points="${X(a[0])},${Y(a[1])} ${X(b[0])},${Y(b[1])} ${X(c[0])},${Y(c[1])}" fill="none" stroke="#16a34a" stroke-width="3"/>`;
 }
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Coordinate grid showing perpendicular lines" style="width:100%;height:auto;display:block;background:white;border-radius:8px">${grid}${axes}${lines}${showAngle?angle:''}${marker}</svg>`;
}
function install(){
 const stage=$('#teachStage');if(!stage)return;
 const text=norm(stage.textContent);
 if(!/perpendicular/i.test(text)){stage.querySelector('[data-emmy-perp-ui]')?.remove();return;}
 const model=getModel(text);if(!model)return;
 let ui=stage.querySelector('[data-emmy-perp-ui]');
 if(ui&&ui.dataset.key===text)return;
 ui?.remove();
 ui=document.createElement('div');ui.dataset.emmyPerpUi='1';ui.dataset.key=text;
 ui.innerHTML=`<button type="button" data-perp-toggle aria-expanded="false">Visualise line</button><section data-perp-panel hidden aria-label="Perpendicular line visualiser"><div class="epv-head"><strong>Line visualiser</strong><button type="button" data-perp-close aria-label="Close visualiser">×</button></div><div data-perp-graph></div><div class="epv-controls"><button type="button" data-perp-line>Show perpendicular</button><button type="button" data-perp-gradient>Reveal gradients</button><button type="button" data-perp-angle>Show 90° angle</button></div><p data-perp-info>Blue: original line. Orange: given point.</p></section>`;
 stage.append(ui);
 const panel=$('[data-perp-panel]',ui),graph=$('[data-perp-graph]',ui),info=$('[data-perp-info]',ui);
 let perp=false,gradient=false,angle=false;
 const draw=()=>{graph.innerHTML=renderGraph(model,perp,gradient,angle);info.textContent=gradient?`Original gradient: ${nice(model.m)} · Perpendicular gradient: ${nice(model.pm)}`:(perp?'Blue: original line · Orange: perpendicular line':'Blue: original line · Orange: given point');$('[data-perp-line]',ui).textContent=perp?'Hide perpendicular':'Show perpendicular';$('[data-perp-gradient]',ui).textContent=gradient?'Hide gradients':'Reveal gradients';$('[data-perp-angle]',ui).textContent=angle?'Hide 90° angle':'Show 90° angle';};
 $('[data-perp-toggle]',ui).onclick=()=>{panel.hidden=!panel.hidden;ui.querySelector('[data-perp-toggle]').setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)draw()};
 $('[data-perp-close]',ui).onclick=()=>{panel.hidden=true;ui.querySelector('[data-perp-toggle]').setAttribute('aria-expanded','false')};
 $('[data-perp-line]',ui).onclick=()=>{perp=!perp;draw()};
 $('[data-perp-gradient]',ui).onclick=()=>{gradient=!gradient;draw()};
 $('[data-perp-angle]',ui).onclick=()=>{angle=!angle;perp=true;draw()};
}
const css=document.createElement('style');css.textContent=`
#teachStage{position:relative}
#teachStage [data-emmy-perp-ui]{position:absolute;right:18px;bottom:18px;z-index:30;font-family:inherit}
#teachStage [data-perp-toggle]{border:0;border-radius:9px;background:#6d45a6;color:white;padding:11px 17px;font-weight:700;box-shadow:0 2px 8px #0002;cursor:pointer}
#teachStage [data-perp-panel]{position:absolute;right:0;bottom:52px;width:min(470px,78vw);max-height:78%;overflow:auto;background:#fff;color:#252238;border:1px solid #ded6eb;border-radius:13px;padding:12px;box-shadow:0 8px 28px #0003}
#teachStage .epv-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
#teachStage .epv-head button{border:0;background:transparent;font-size:24px;cursor:pointer;color:#514365}
#teachStage .epv-controls{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
#teachStage .epv-controls button{border:1px solid #d7cde5;background:#f7f4fb;color:#44345c;border-radius:7px;padding:7px 9px;font-size:12px;cursor:pointer}
#teachStage [data-perp-info]{font-size:12px;color:#655b70;margin:8px 0 0}
`;document.head.append(css);
 function boot(){
 const stage=$('#teachStage');if(!stage)return;
 const observer=new MutationObserver(()=>{clearTimeout(window.__emmyPerpTimer);window.__emmyPerpTimer=setTimeout(install,80)});
 observer.observe(stage,{childList:true,subtree:true,characterData:true});
 install();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
