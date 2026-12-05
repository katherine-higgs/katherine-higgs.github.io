'use strict';
// Teach-only exploded views. Pieces use the same mathematical dimensions as compoundRender.
// No calculated areas, derived lengths or answers are exposed by splitting.
function decomposition(b){
 const {a,b:h,c,d}=b.params, A=+a,B=+h,C=+c,D=+d, key=b.shape.slice(9), parts=[];let notes=[];
 const P=(poly,dx,dy,labels=[],guides=[],opts={})=>parts.push({poly,dx,dy,labels,guides,...opts});
 const L=(x,y,k,anchor='middle',dx=0,dy=-7)=>({x,y,k,anchor,dx,dy});
 const R=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
 const rect=(x,y,w,h,dx,dy,wk,hk,opts={})=>P(R(x,y,w,h),dx,dy,[L(x+w/2,y+h,wk,'middle',0,16),L(x,y+h/2,hk,'end',-7,4)],[],opts);
 const tri=(poly,dx,dy,bx,by,bk,hx,hy,hk,guide)=>P(poly,dx,dy,[L(bx,by,bk,'middle',0,16),L(hx,hy,hk,'start',7,4)],guide?[guide]:[]);
 const cut={subtract:true};
 switch(key){
 case 'l':rect(0,0,A-C,D,0,-24,'?', 'd');rect(0,D,A,B-D,0,24,'a','?');notes=[['Overall height','b'],['Cut-out width','c']];break;
 case 't':rect(0,0,A,B,0,-24,'a','b');rect((A-C)/2,B,C,D,0,24,'c','d');break;
 case 'u':{let x=(A-C)/2;rect(0,0,x,D,-22,-23,'?','d');rect(x+C,0,x,D,22,-23,'?','d');rect(0,D,A,B-D,0,24,'a','?');notes=[['Overall height','b'],['Notch width','c']];break;}
 case 'step':rect(0,0,C,D,0,-24,'c','d');rect(0,D,A,B,0,24,'a','b');break;
 case 'squaretab':rect((A-C)/2,0,C,C,0,-24,'c','c');rect(0,C,A,B,0,24,'a','b');break;
 case 'house':case 'squareroof':{let sq=key==='squareroof',height=sq?B:C;tri([[0,height],[A/2,0],[A,height]],0,-28,A/2,height,'a',A/2,height/2,sq?'b':'c',[A/2,0,A/2,height]);rect(0,height,A,sq?A:B,0,28,'a',sq?'a':'b');break;}
 case 'rightroof':P([[0,0],[A,C],[0,C]],0,-28,[L(A/2,C,'a','middle',0,16),L(0,C/2,'c','end',-7,4)]);rect(0,C,A,B,0,28,'a','b');break;
 case 'traproof':{let x=(A-C)/2;P([[0,D],[x,0],[x+C,0],[A,D]],0,-28,[L(A/2,0,'c'),L(A/2,D,'a','middle',0,16),L(A/2,D/2,'d','start',7,4)],[[A/2,0,A/2,D]]);rect(0,D,A,B,0,28,'a','b');break;}
 case 'pararoof':{let x=A*.3;P([[0,C],[x,0],[x+A,0],[A,C]],0,-28,[L(A/2,C,'a','middle',0,16),L(x,C/2,'c','start',7,4)],[[x,0,x,C]]);rect(0,C,A,B,0,28,'a','b');break;}
 case 'triangles':tri([[0,B],[A/2,0],[A,B]],0,-28,A/2,B,'a',A/2,B/2,'b',[A/2,0,A/2,B]);P([[0,B],[A,B],[A/2,B+C]],0,28,[L(A/2,B,'a'),L(A/2,B+C/2,'c','start',7,4)],[[A/2,B,A/2,B+C]]);break;
 case 'semi':{let r=A/2;P([[0,r],{arc:r,to:[A,r],sweep:1}],0,-28,[L(A/2,r,'a','middle',0,16)]);rect(0,r,A,B,0,28,'a','b');break;}
 case 'capsule':{let r=B/2;P([[r,B],{arc:r,to:[r,0],sweep:1}],-42,0,[L(r,B/2,'b','start',6,4)]);rect(r,0,A,B,0,0,'a','b');P([[r+A,0],{arc:r,to:[r+A,B],sweep:1}],42,0,[L(r+A,B/2,'b','end',-6,4)]);break;}
 case 'sector':{let th=C*Math.PI/180;P([[0,0],[A*Math.cos(th),-A*Math.sin(th)],{arc:A,to:[A,0],sweep:1}],0,-28,[L(A/2,0,'a','middle',0,16),L(A*.43*Math.cos(th/2),-A*.43*Math.sin(th/2),'c','middle',0,0)],[],{angle:{r:A*.23,th}});rect(0,0,A,B,0,28,'a','b');break;}
 case 'circlehole':case 'squarehole':{let sq=key==='squarehole',height=sq?A:B,r=sq?B:C,x=A/2,y=height/2;const {s}=compoundCoordinates(compoundData(b));rect(0,0,A,height,-r*s-24,0,'a',sq?'a':'b',{whole:true});P([[x-r,y],{arc:r,to:[x+r,y],sweep:1},{arc:r,to:[x-r,y],sweep:1}],A*s/2+25,0,[L(x+r/2,y,sq?'b':'c')],[[x,y,x+r,y]],cut);break;}
 case 'notch':{let r=C/2,x=(A-C)/2;const {s}=compoundCoordinates(compoundData(b));rect(0,0,A,B,-r*s-24,0,'a','b',{whole:true});P([[x,0],{arc:r,to:[x+C,0],sweep:0}],A*s/2+25,B*s/2,[L(A/2,0,'c')],[],cut);break;}
 case 'quartercut':{const {s}=compoundCoordinates(compoundData(b));rect(0,0,A,B,-C*s*.5-24,0,'a','b',{whole:true});P([[0,0],[0,C],{arc:C,to:[C,0],sweep:0}],A*s+25,(B-C)*s/2,[L(C/2,0,'c')],[],cut);break;}
 default:return null;
 }
 return {parts,notes};
}
function decompositionMarkup(b,t){
 const split=decomposition(b);if(!split)return '';
 const {X,Y,s,xy}=compoundCoordinates(compoundData(b)), angle=rotationOf(b),u=b.unit||'cm';
 const colour=/^#[\da-f]{6}$/i.test(b.fill)?b.fill:'#dce8f5';
 const label=k=>k==='?'?'?':measurementLabel(b,k,+b.params[k],b.shape==='compound_sector'&&k==='c'?'°':' '+u);
 const text=(x,y,value,anchor='middle',size=13)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Arial" font-size="${size}" fill="#20232b" transform="rotate(${-angle} ${x} ${y})" style="paint-order:stroke;stroke:white;stroke-width:2.5;stroke-linejoin:round">${esc(value)}</text>`;
 const line=([x,y,x2,y2])=>`<path d="M${X(x)} ${Y(y)}L${X(x2)} ${Y(y2)}" fill="none" stroke="#303542" stroke-width="1.3" stroke-dasharray="4 3"/>`;
 const palette=[colour,'#e4dbf3','#d8eee7'];let out='';
 for(const [i,p] of split.parts.entries()){
  const path=p.poly.map((q,j)=>Array.isArray(q)?`${j?'L':'M'}${xy(q)}`:`A${q.arc*s} ${q.arc*s} 0 0 ${q.sweep} ${xy(q.to)}`).join(' ')+' Z';
  out+=`<g data-compound-piece="${i}" transform="translate(${p.dx*t} ${p.dy*t})"><path d="${path}" fill="${p.subtract?'#f9d9ad':palette[i%3]}" stroke="${p.subtract?'#9a4b14':'#20232b'}" stroke-width="1.8" stroke-linejoin="round" ${p.subtract?'stroke-dasharray="5 3"':''}/>`;
  out+=p.guides.map(line).join('');
  if(p.angle){let r=p.angle.r,th=p.angle.th;out+=`<path d="M${xy([r,0])} A${r*s} ${r*s} 0 0 0 ${xy([r*Math.cos(th),-r*Math.sin(th)])}" stroke="#303542" stroke-width="1.2" fill="none"/>`;}
  out+=p.labels.map(q=>text(X(q.x)+q.dx,Y(q.y)+q.dy,label(q.k),q.anchor)).join('');
  if(p.whole||p.subtract){const pts=p.poly.map(q=>Array.isArray(q)?q:q.to);const x=(Math.min(...pts.map(q=>q[0]))+Math.max(...pts.map(q=>q[0])))/2;let y=Math.min(...pts.map(q=>q[1]));if(p.subtract&&b.shape.endsWith('hole'))y-=+b.params[b.shape==='compound_squarehole'?'b':'c'];out+=text(X(x),Y(y)-19,p.subtract?'Subtract':'Whole','middle',15);}
  out+='</g>';
 }
 // The original total measurements are still available for additive L/U decompositions.
 if(split.notes.length){out+=text(160,252,split.notes.map(([n,k])=>`${n}: ${label(k)}`).join(' · '),'middle',12);}
 return `<g transform="rotate(${angle} 160 115)">${out}</g>`;
}
const decompositionStates=new Map();let decompositionAnimation=0;
function visibleCompounds(s=lesson.slides[teachIndex]){return s.blocks.filter(b=>focusVisible(b)&&b.kind==='diagram'&&isCompound(b.shape)&&b.allowSplit!==false&&compoundValid(b)&&(!b.answerOnly||reveal));}
function decompositionView(b){
 const original=figureView(b).view.split(/\s+/).map(Number),raw=decompositionMarkup(b,1);
 const probe=document.createElementNS(NS,'svg');probe.style.cssText='position:absolute;left:-10000px;top:0;visibility:hidden';probe.setAttribute('width','400');probe.setAttribute('height','400');probe.innerHTML=raw;document.body.appendChild(probe);
 let r;try{r=probe.getBBox()}finally{probe.remove()}
 const pad=10,x=Math.min(original[0],r.x-pad),y=Math.min(original[1],r.y-pad),right=Math.max(original[0]+original[2],r.x+r.width+pad),bottom=Math.max(original[1]+original[3],r.y+r.height+pad);
 return {original,expanded:[x,y,right-x,bottom-y]};
}
function splitSVG(b,t,view=decompositionView(b)){
 if(t<=0)return diagramSVG(b);
 const v=view.original.map((x,i)=>x+(view.expanded[i]-x)*t).join(' ');
 return `<svg x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" viewBox="${v}" preserveAspectRatio="${b.figureAlign==='left'?'xMinYMid':'xMidYMid'} meet">${decompositionMarkup(b,t)}</svg>`;
}
function paintDecomposition(b,t,view){const g=[...$('teachStage').querySelectorAll('g[data-block]')].find(g=>g.dataset.block===b.id);if(g)g.innerHTML=splitSVG(b,t,view);}
function cancelDecomposition(){if(decompositionAnimation)cancelAnimationFrame(decompositionAnimation);decompositionAnimation=0;$('splitCompound').disabled=false;}
function splitButton(){const bs=visibleCompounds(),btn=$('splitCompound'),on=bs.some(b=>decompositionStates.get(b.id));btn.hidden=explaining||!bs.length;btn.textContent=on?'Rejoin shapes':'Split shapes';btn.setAttribute('aria-pressed',String(on));btn.classList.toggle('active',on);}
function restoreDecomposition(){cancelDecomposition();if(!explaining)for(const b of visibleCompounds())if(decompositionStates.get(b.id))paintDecomposition(b,1);splitButton();}
function toggleDecomposition(){
 if(!mode||explaining)return;const bs=visibleCompounds();if(!bs.length)return;
 finishGesture();if(drawTool!=='none'){drawTool='none';teachRender();}
 cancelDecomposition();const target=!bs.some(b=>decompositionStates.get(b.id)),data=bs.map(b=>({b,start:decompositionStates.get(b.id)?1:0,view:decompositionView(b)}));
 for(const {b} of data)decompositionStates.set(b.id,target);splitButton();
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){for(const {b,view} of data)paintDecomposition(b,+target,view);return;}
 $('splitCompound').disabled=true;const start=performance.now();function frame(now){let p=Math.min(1,(now-start)/850);p=p*p*(3-2*p);for(const d of data)paintDecomposition(d.b,d.start+(+target-d.start)*p,d.view);decompositionAnimation=p<1?requestAnimationFrame(frame):0;if(p===1)$('splitCompound').disabled=false;}decompositionAnimation=requestAnimationFrame(frame);
}

$('splitCompound').onclick=toggleDecomposition;
