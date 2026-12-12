
'use strict';
const $=id=>document.getElementById(id), svg=$('svg'), controls=$('controls');
let accent='#7856ad';try{const pref=JSON.parse(localStorage.getItem('maths-studio-preferences')||'{}');if(/^#[0-9a-f]{6}$/i.test(pref.accent))accent=pref.accent}catch{}document.documentElement.style.setProperty('--purple',accent);const P=accent, L='#eee7f8', I='#30283d', T='#16776c', G='#e5e0eb', B='#396aab';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));const fmt=n=>Number(n.toFixed(3)).toString().replace('-', '−');
const defaults={area:{shape:'Trapezium',a:4,b:8,h:5,r:5,angle:90,rotation:0,height:true},angles:{mode:'On a straight line',a:65,b:55,rotation:0},line:{start:-3,change:7,range:10},fractions:{den:4,num:3,rows:8},graphs:{type:'Linear',a:1,b:2,c:0,compare:false,range:10},functionMachine:{input:3,operation:'+',amount:4},xyTable:{start:-2,step:1,m:2,c:1,rows:5},coordinate:{m:2,c:1,range:10,points:true},rideHeight:{height:1.35,minimum:1.2},inequalityBalance:{left:[{label:'x',kind:'letter'},{label:'1',kind:'number'},{label:'1',kind:'number'}],right:[{label:'1',kind:'number'},{label:'1',kind:'number'},{label:'1',kind:'number'},{label:'1',kind:'number'}],tilt:'right'}};
const meta={area:['Areas','Change dimensions, choose right-angled shapes or rotate the diagram.','Use the height toggle to discuss perpendicular distance.','<path d="M3 19h18L16 5H8Z"/><path d="M8 5v14" stroke-dasharray="2 3"/>'],angles:['Angles','Explore angle facts with one unknown.','Reveal the missing angle after pupils have committed to an answer.','<path d="M4 4v16h16M4 20l13-13M4 13a7 7 0 0 1 7 7"/>'],line:['Number line','Model addition and subtraction with directed jumps.','Change the start and signed jump; the numerical answer is hidden until revealed.','<path d="M2 12h20M5 9v6M12 8v8M19 9v6M5 6q7-6 14 0"/>'],fractions:['Fraction wall','Compare fractions using equal-sized wholes.','Choose a fraction or select a cell on the wall to highlight the equivalent amount.','<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9h18M3 14h18M12 9v5M9 14v6M15 14v6"/>'],graphs:['Graphs','Explore linear and quadratic graphs using coefficients.','The coordinate scale is fixed until you change the range.','<path d="M3 3v18h18M3 17l15-13M7 6q5 22 13 4"/>']};
Object.assign(meta,{
 functionMachine:['Function machines','Explore how an input changes as it passes through an operation.','Change the input or operation. Reveal the output when pupils have predicted it.','<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 12h4m12 0h4M9 9l3 3-3 3m6-6-3 3 3 3"/>'],
 xyTable:['x/y tables','Connect input values to outputs for a linear relationship.','Change the rule and starting x-value. Reveal the y-values after pupils complete the table.','<path d="M3 3h18v18H3zM3 9h18M10 3v18"/>'],
 coordinate:['Coordinate geometry','Plot straight lines on labelled coordinate axes.','Change the gradient and y-intercept, then use the plotted integer points to connect the table and graph.','<path d="M3 3v18h18M3 17l15-12M9 9l-3 3m9-9 3 3"/>'],rideHeight:['Can you ride?','Explore a rollercoaster minimum-height restriction.','Move the rider and change the minimum height. The pass decision and inequality update live.','<path d="M3 19h18M5 19V8h4l3 6 3-9 4 5"/>'],inequalityBalance:['Inequality balance','Add or remove matching blocks to explore how an inequality is preserved.','Start with a tilted scale. Add or remove the same blocks from both pans; the direction of the inequality stays the same.','<path d="M12 3v17M5 8h14M5 8l-3 8h6L5 8Zm14 0-3 8h6l-3-8ZM8 21h8"/>']
});

Object.assign(defaults,{solids:{solid:'Cuboid',cross:'Equilateral',trap:'Isosceles',w:5,d:3,h:4,top:3,fold:100,yaw:35,pitch:55,solidMode:'explore',labels:true,foldedLabels:"visible",status:false,summary:false,hiddenEdges:false,section:false,sliceMode:false,sliceAxis:'z',slicePosition:50,colourMode:'pairs',unit:'cm',fill:'#dce8f5',letters:{}},proofs:{proof:'Pythagoras',step:0,n:5}});
Object.assign(meta,{solids:['3D shapes & nets','Rotate and inspect 3D solids, unfold nets and slice polyhedra to explore their cross-sections.','Switch between Explore, Net and Cross-section without changing the solid. Move the cutting plane and rotate the sliced shape.','<path d="M12 2 22 7v10l-10 5-10-5V7Z M2 7l10 5 10-5M12 12v10"/>'],proofs:['Visual proofs','Explore the structure behind familiar mathematical results.','Advance the steps before revealing the general result.','<path d="M3 3h18v18H3z M3 14l7-11 11 7-7 11z"/>']});
const prismKinds=['Triangular prism','Trapezium prism','Parallelogram prism','Pentagonal prism','Hexagonal prism'];
const isPrism=q=>prismKinds.includes(q.solid);
function setSolidMode(mode){const q=s();if(!['explore','net','cross'].includes(mode))return;if(mode==='cross'&&EmmyNets.curved(q))return;if(mode==='net'&&!EmmyNets.canUnfold(q))return;q.solidMode=mode;q.sliceMode=mode==='cross';if(mode==='explore')q.fold=100;if(mode==='net'&&q.fold===100)q.fold=0;if(mode==='cross')q.fold=100;syncSolidModeTabs();buildControls();draw();}
function syncSolidModeTabs(){const wrap=$('solidModes'),q=s();if(!wrap)return;wrap.hidden=current!=='solids';wrap.querySelectorAll('[data-solid-mode]').forEach(b=>{const mode=b.dataset.solidMode,disabled=(mode==='cross'&&EmmyNets.curved(q))||(mode==='net'&&!EmmyNets.canUnfold(q));b.disabled=disabled;b.setAttribute('aria-selected',String(q.solidMode===mode));b.classList.toggle('active',q.solidMode===mode);});}
function solidControls(){const q=s();field('Shape','solid',EmmyNets.kinds);
if(q.solid==='Triangular prism')field('Triangle type','cross',['Equilateral','Isosceles','Scalene','Right-angled']);
if(q.solid==='Trapezium prism')field('Trapezium type','trap',['Isosceles','Right-angled']);
field(q.solid==='Cube'?'Edge (cm)':EmmyNets.curved(q)?'Radius (cm)':q.solid==='Triangular prism'&&q.cross==='Equilateral'||['Pentagonal prism','Hexagonal prism'].includes(q.solid)?'Side (cm)':isPrism(q)?'Base (cm)':'Width (cm)','w',{min:1,max:10});
if(q.solid==='Trapezium prism')field('Top base (cm)','top',{min:1,max:10});
if(q.solid==='Cuboid'||isPrism(q))field(isPrism(q)?'Prism length (cm)':'Depth (cm)','d',{min:1,max:12});
if(q.solid==='Cuboid'||q.solid==='Square-based pyramid'||(EmmyNets.curved(q)&&q.solid!=='Sphere')||q.solid==='Trapezium prism'||q.solid==='Parallelogram prism'||(q.solid==='Triangular prism'&&q.cross!=='Equilateral'))field(isPrism(q)?'Cross-section height (cm)':'Height (cm)','h',{min:1,max:12});
if(q.solidMode==='cross'){
 const axis=field('Cut direction','sliceAxis',['x','y','z']);
 const slider=field('Move cutting plane','slicePosition',{type:'range',min:1,max:99,step:1});slider.style.width='220px';slider.title='Move the cutting plane through the solid';
 for(const [label,k,min,max] of [['Turn','yaw',-180,180],['Tilt','pitch',-180,180]]){const f=field(label,k,{type:'range',min,max,step:1});f.title=q[k]+'°';}
 const note=document.createElement('span');note.className='hint';note.textContent='The highlighted slice is shown on the solid, with its 2D shape alongside. Drag the solid to rotate it.';controls.append(note);
 return;
}
if(q.solidMode==='net'){
 if(!EmmyNets.canUnfold(q)){const note=document.createElement('span');note.className='hint';note.textContent=EmmyNets.noNetText;controls.append(note);return;}
 for(const [label,v] of [['Flat net',0],['Folded solid',100]]){const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',String(q.fold===v));b.onclick=()=>{q.fold=v;buildControls();syncSolidModeTabs();draw()};controls.append(b);}
 const f=field('Fold / unfold','fold',{type:'range',min:0,max:100,step:1});f.style.width='220px';
 }else{
 const note=document.createElement('span');note.className='hint';note.textContent='Drag the solid to rotate it. Adjust the dimensions above to explore how it changes.';controls.append(note);
}
 const edgeButton=document.createElement('button');edgeButton.textContent='Hidden edges (dotted)';edgeButton.setAttribute('aria-pressed',String(q.hiddenEdges));edgeButton.onclick=()=>{q.hiddenEdges=!q.hiddenEdges;edgeButton.setAttribute('aria-pressed',String(q.hiddenEdges));draw()};controls.append(edgeButton);
 const textButton=document.createElement('button');textButton.textContent='Diagram text';textButton.onclick=openBoardNetText;controls.append(textButton);
 for(const [label,k,min,max] of [['Turn','yaw',-180,180],['Tilt','pitch',-180,180]]){const f=field(label,k,{type:'range',min,max,step:1});f.title=q[k]+'°'}
}
function proofControls(){const q=s();field('Idea','proof',proofIdeas);if(q.proof==='Area of a circle')field('Fine sector count','sectors',['16','32','64']);if(q.proof==='Sine rule'){field('Angle A (°)','angleA',{min:35,max:80});field('Angle B (°)','angleB',{min:35,max:80});}if(q.proof==='Cosine rule'){field('Angle A (°)','cosAngle',{min:25,max:155});field('Side b','cosB',{min:2,max:10});field('Side c','cosC',{min:2,max:10});}if(q.proof==='Sum of odd numbers'){field('Number of layers','n',{min:1,max:10});return}const f=field('Step '+(q.step+1)+' of 3','step',{type:'range',min:0,max:2,step:1});f.addEventListener('input',()=>f.parentElement.firstChild.textContent='Step '+(q.step+1)+' of 3');}
const faceColors=['#d8c8f0','#b6dcd8','#e8c3ce','#c9d8f3','#f2d4a8','#c9c0ea'];
const approx=n=>Math.abs(n-Math.round(n))<1e-8?fmt(n):'≈ '+fmt(n);
function crossSectionView(q){const c=EmmyNets.prismSection(q),minX=Math.min(...c.pts.map(p=>p[0])),maxX=Math.max(...c.pts.map(p=>p[0])),maxY=Math.max(...c.pts.map(p=>p[1])),scale=Math.min(470/(maxX-minX),300/maxY),X=x=>400+(x-(minX+maxX)/2)*scale,Y=y=>240+(maxY/2-y)*scale;const xy=c.pts.map(p=>[X(p[0]),Y(p[1])]);text(400,30,c.kind[0].toUpperCase()+c.kind.slice(1)+' cross-section',24,P);proofPoly(xy,'#ded0f1',P);const centre=xy.reduce((a,p)=>[a[0]+p[0]/xy.length,a[1]+p[1]/xy.length],[0,0]);xy.forEach((p,i)=>{const v=xy[(i+1)%xy.length],mx=(p[0]+v[0])/2,my=(p[1]+v[1])/2,dx=v[0]-p[0],dy=v[1]-p[1],len=Math.hypot(dx,dy);let nx=-dy/len,ny=dx/len;if(nx*(mx-centre[0])+ny*(my-centre[1])<0){nx=-nx;ny=-ny}text(mx+nx*25,my+ny*25,`${approx(c.lengths[i])} cm`,18,I)});if(c.altitude!==null){const p=c.pts.at(-1),x=X(p[0]),y=Y(p[1]),bottom=Y(0),dir=p[0]>q.w/2?-1:1,k=Math.min(13,scale*c.altitude*.2,scale*q.w*.15);if(p[0]<0||p[0]>q.w)line(X(p[0]),bottom,X(clamp(p[0],0,q.w)),bottom,T,2,{'stroke-dasharray':'5 4'});line(x,y,x,bottom,T,2.8,{'stroke-dasharray':'7 5'});path(`M${x} ${bottom-k} h${dir*k} v${k}`,{stroke:T,'stroke-width':2});if(p[0]!==0)text(x+dir*39,(y+bottom)/2,`${approx(c.altitude)} cm`,18,T)}text(400,465,`Prism length: ${q.d} cm`,22,I);answer(`Cross-sectional area ${approx(c.area)} cm²  •  Volume = cross-sectional area × ${q.d} ${Math.abs(c.area*q.d-Math.round(c.area*q.d))<1e-8?'=':'≈'} ${fmt(c.area*q.d)} cm³`);}
function solids(){const q=s();syncSolidModeTabs();if(q.solidMode==='cross'){renderSolidSlice(q);return;}svg.innerHTML=EmmyNets.markup(q);answer(q.solidMode==='net'?'Unfold the net, then move the slider to fold it back into the solid.':EmmyNets.makeSolid(q).info);}
function renderSolidSlice(q){const state={...q,fold:100};svg.innerHTML=EmmyNets.markup(state);const c=EmmyNets.crossSection(state);if(!c||c.points.length<3){answer('Move the cutting plane further through the solid to create a cross-section.');return;}const poly=c.points.map(p=>(p.screen||p.xy).map(v=>v.toFixed(2)).join(',')).join(' ');svg.insertAdjacentHTML('beforeend',`<polygon points="${poly}" fill="#b99add" fill-opacity=".72" stroke="#68449b" stroke-width="4" stroke-linejoin="round"/>`);const dims={x:[1,2],y:[0,2],z:[0,1]}[c.axis],coords=c.points.map(p=>[p.xyz[dims[0]],p.xyz[dims[1]]]),minX=Math.min(...coords.map(p=>p[0])),maxX=Math.max(...coords.map(p=>p[0])),minY=Math.min(...coords.map(p=>p[1])),maxY=Math.max(...coords.map(p=>p[1])),scale=Math.min(175/(maxX-minX||1),145/(maxY-minY||1)),flat=coords.map(p=>[660+(p[0]-(minX+maxX)/2)*scale,265-(p[1]-(minY+maxY)/2)*scale]);svg.insertAdjacentHTML('beforeend',`<rect x="555" y="90" width="210" height="350" rx="14" fill="#fbf9fe" stroke="#d9cde8" stroke-width="2"/><text x="660" y="120" text-anchor="middle" font-size="18" fill="#68449b" font-weight="700">2D cross-section</text><polygon points="${flat.map(p=>p.join(',')).join(' ')}" fill="#ded0f1" stroke="#68449b" stroke-width="3" stroke-linejoin="round"/>`);answer(`${c.label} · ${c.axis.toUpperCase()}-direction slice. Drag the solid to rotate it; move the slider to see how the cross-section changes.`);}
let spin=null;svg.addEventListener('pointerdown',e=>{if(current!=='solids'||s().solidMode==='net')return;spin={x:e.clientX,y:e.clientY,yaw:s().yaw,pitch:s().pitch};svg.setPointerCapture(e.pointerId)});svg.addEventListener('pointermove',e=>{if(!spin||current!=='solids')return;let q=s();q.yaw=((spin.yaw+(e.clientX-spin.x)*.65+540)%360)-180;q.pitch=((spin.pitch+(e.clientY-spin.y)*.65+540)%360)-180;if($('field-yaw'))$('field-yaw').value=q.yaw;if($('field-pitch'))$('field-pitch').value=q.pitch;draw()});for(const ev of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(ev,()=>spin=null);
function proofPoly(points,fill=L,stroke=P,extra={}){return add('polygon',{points:points.map(p=>p.join(',')).join(' '),fill,stroke,'stroke-width':3,'stroke-linejoin':'round',...extra})}
function proofs(){const q=s(),k=q.step;if(['Area of a trapezium','Area of a circle','Sine rule','Cosine rule'].includes(q.proof)){extraProof();return;}const caption=t=>text(400,467,t,21,T);if(q.proof==='Sum of odd numbers'){const n=q.n,sz=Math.min(45,345/n),ox=400-n*sz/2,oy=225-n*sz/2;for(let i=0;i<n;i++)for(let j=0;j<n;j++){let layer=Math.max(i,j);add('rect',{x:ox+j*sz,y:oy+i*sz,width:sz,height:sz,fill:faceColors[layer%6],stroke:'white','stroke-width':1.6})}for(let a=1;a<=n;a++){let v=ox+a*sz,z=oy+a*sz;path(`M${ox} ${z} H${v} V${oy}`,{stroke:'#51456b','stroke-width':1.8})}text(400,35,`${n} layers · each new layer adds the next odd number`,23,P);text(400,425,Array.from({length:n},(_,i)=>2*i+1).join(' + ')+(reveal?` = ${n*n}`:''),n>7?20:27);caption('Each layer completes a larger square.');answer(`1 + 3 + 5 + … + (2n − 1) = n²  •  Here: ${n}² = ${n*n}`);return;}
if(q.proof==='Pythagoras'){const a=3,b=4;function arrangement(x,y,S,second){const A=S*a/7,Bv=S*b/7,pt=(u,v)=>[x+u,y+v],poly=(pts,c)=>proofPoly(pts.map(p=>pt(...p)),c,'#51456b');add('rect',{x,y,width:S,height:S,fill:'#fff',stroke:I,'stroke-width':3});if(!second){poly([[A,0],[S,A],[Bv,S],[0,Bv]],'#b6dcd8');poly([[0,0],[A,0],[0,Bv]],L);poly([[A,0],[S,0],[S,A]],L);poly([[S,A],[S,S],[Bv,S]],L);poly([[Bv,S],[0,S],[0,Bv]],L);text(x+S/2,y+S/2,'c²',30,T)}else{poly([[0,0],[A,0],[A,A],[0,A]],'#b6dcd8');poly([[A,A],[S,A],[S,S],[A,S]],'#b6dcd8');poly([[A,0],[S,0],[S,A]],L);poly([[A,0],[S,A],[A,A]],L);poly([[0,A],[A,A],[0,S]],L);poly([[A,A],[A,S],[0,S]],L);text(x+A/2,y+A/2,'a²',25,T);text(x+A+Bv/2,y+A+Bv/2,'b²',25,T)}text(x+S/2,y-20,'a + b',20);}
if(k===0){proofPoly([[230,350],[550,350],[230,110]],L);path('M230 330 H250 V350',{stroke:I});text(390,380,'b',26);text(200,230,'a',26);text(410,210,'c',26);caption('Start with a right-angled triangle. Make four identical copies.')}else if(k===1){arrangement(235,85,330,false);caption('Four triangles leave a square of area c².')}else{arrangement(56,115,302,false);arrangement(442,115,302,true);caption('Same outer square. Same four triangles. Same remaining area.');text(400,265,'=',33,P)}answer('c² = a² + b²  •  The remaining areas are equal.');return;}
if(q.proof==='Area of a triangle'){const A=[160,352],Bv=[490,352],C=[265,125],D=[595,125];proofPoly([A,Bv,C],L);if(k>=1)proofPoly([Bv,C,D],'#b6dcd8',T);if(k===2)path(`M${A.join(' ')} L${Bv.join(' ')} L${D.join(' ')} L${C.join(' ')} Z`,{stroke:I,'stroke-width':3});line(265,125,265,352,T,2.5,{'stroke-dasharray':'7 6'});path('M265 337 h15 v15',{stroke:T,'stroke-width':2});text(325,379,'b',26);text(293,236,'h',26,T);caption(['Start with one triangle.','Rotate an identical copy through 180° about the midpoint of a side.','Two identical triangles make a parallelogram of area bh.'][k]);answer('Area of triangle = ½ × base × perpendicular height');return;}
const A=[135,350],Bv=[485,350],C=[585,135],D=[235,135],E=[235,350];if(k===0)proofPoly([A,Bv,C,D],L);else{proofPoly([E,Bv,C,D],L);const off=k===2?350:0;proofPoly([A,D,E].map(([x,y])=>[x+off,y]),'#b6dcd8',T);if(k===2)path('M235 135 H585 V350 H235 Z',{stroke:I,'stroke-width':3})}line(235,135,235,350,T,2.5,{'stroke-dasharray':'7 6'});path('M235 335 h15 v15',{stroke:T,'stroke-width':2});text(k===2?410:310,378,'b',26);text(260,240,'h',26,T);caption(['Measure the perpendicular height, not the sloping side.','Cut off the triangular piece.','Translate the piece to form a rectangle of the same area.'][k]);answer('Area of parallelogram = base × perpendicular height');}

// Additional visual proofs and graph transformations.
Object.assign(defaults,{transforms:{base:'Quadratic',operation:'Horizontal translation',amount:2,range:10,point:true,original:true}});
Object.assign(meta,{transforms:['Graph transformations','Compare a parent graph with a single transformation.','The dashed graph is the original. Follow a matching point to see how its coordinates change.','<path d="M3 3v18h18M5 5q5 21 11 0M11 5q5 21 11 0"/><path d="M8 11h8m-3-3 3 3-3 3"/>']});
const proofIdeas=['Pythagoras','Area of a triangle','Area of a parallelogram','Area of a trapezium','Area of a circle','Sine rule','Cosine rule','Sum of odd numbers'];
Object.assign(defaults.proofs,{sectors:'32',angleA:48,angleB:65,cosAngle:110,cosB:5,cosC:7});
function extraProof(){const q=s(),k=q.step,cap=t=>text(400,468,t,20,T);const right=(x,y,d=1)=>path(`M${x} ${y-13} h${13*d} v13`,{stroke:T,'stroke-width':2});
if(q.proof==='Area of a trapezium'){
 const A=[92,335],Bv=[402,335],C=[342,145],D=[177,145];const center=[(Bv[0]+C[0])/2,(Bv[1]+C[1])/2];const copy=[A,Bv,C,D].map(([x,y])=>[2*center[0]-x,2*center[1]-y]);
 proofPoly([A,Bv,C,D],L);if(k>=1){proofPoly(copy,'#b6dcd8',T);dot(...center,5,I);if(k===1)text(410,88,'Rotate a copy by 180°',23,P);if(k===2){path(`M${A.join(' ')} L${copy[3].join(' ')} L${copy[0].join(' ')} L${D.join(' ')} Z`,{stroke:I,'stroke-width':3});text((D[0]+copy[0][0])/2,115,'a + b',27,I);}}
 if(k<2)text((D[0]+C[0])/2,119,'a',28,P);text((A[0]+Bv[0])/2,360,'b',28,P);if(k>=1)text((Bv[0]+copy[3][0])/2,360,'a',28,T);line(D[0],D[1],D[0],A[1],T,2.5,{'stroke-dasharray':'7 6'});right(D[0],A[1]);text(D[0]+30,240,'h',26,T);cap(['Start with a trapezium. Identify the parallel sides and height.','Two congruent trapeziums fit together.','The parallelogram has base a + b and height h.'][k]);answer('Area of trapezium = ½(a + b)h');return;}
if(q.proof==='Area of a circle'){
 const n=k===0?8:k===1?8:Number(q.sectors),R=k===0?162:174,half=Math.PI/n,w=R*Math.sin(half),h=R*Math.cos(half);
 if(k===0){for(let j=0;j<n;j++){const t=j*2*Math.PI/n-Math.PI/2,u=t+2*Math.PI/n;path(`M400 243 L${400+R*Math.cos(t)} ${243+R*Math.sin(t)} A${R} ${R} 0 0 1 ${400+R*Math.cos(u)} ${243+R*Math.sin(u)} Z`,{fill:j%2?'#b6dcd8':L,stroke:I,'stroke-width':2})}line(400,243,400+R,243,T,3);text(480,225,'r',26,T);cap('Split the circle into equal sectors.');}
 else {const left=400-(n+1)*w/2,top=160,bot=top+h;for(let j=0;j<n;j++){const x=left+(j+1)*w;const up=j%2===0;const cy=up?bot:top,ey=up?top:bot;const d=up?`M${x} ${cy} L${x-w} ${ey} A${R} ${R} 0 0 1 ${x+w} ${ey} Z`:`M${x} ${cy} L${x+w} ${ey} A${R} ${R} 0 0 1 ${x-w} ${ey} Z`;path(d,{fill:up?L:'#b6dcd8',stroke:up?P:T,'stroke-width':n>24?1:2})}text(400,65,`${n} equal sectors`,25,P);if(k===2){line(left,120,left+n*w,120,I,2);line(left,112,left,128,I,2);line(left+n*w,112,left+n*w,128,I,2);text(left+n*w/2,105,'width → πr',24);line(710,top,710,bot,T,2);line(702,top,718,top,T,2);line(702,bot,718,bot,T,2);text(746,(top+bot)/2,'→ r',23,T);cap('More, thinner sectors approach a rectangle.')}else cap('Alternate the sectors, pointing up and down.');}answer('As the sectors become thinner: area = πr × r = πr²');return;}
if(q.proof==='Sine rule'||q.proof==='Cosine rule'){
 const sine=q.proof==='Sine rule',rad=a=>a*Math.PI/180,A=sine?q.angleA:q.cosAngle,Bv=sine?q.angleB:0,c=sine?7:q.cosC,b=sine?c*Math.sin(rad(Bv))/Math.sin(rad(180-A-Bv)):q.cosB;
 const x=b*Math.cos(rad(A)),h=b*Math.sin(rad(A)),a=Math.hypot(c-x,h),min=Math.min(0,x),max=Math.max(c,x),sc=Math.min(510/(max-min),245/h),ox=400-(max+min)*sc/2,oy=345,pt=(u,v)=>[ox+u*sc,oy-v*sc],pA=pt(0,0),pB=pt(c,0),pC=pt(x,h),pH=pt(x,0), mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2];
 proofPoly([pA,pB,pC],L);const side=(u,v,label,dx,dy,col=I)=>{const m=mid(u,v);text(m[0]+dx,m[1]+dy,label,25,col)};side(pA,pB,'c',0,31);text(pA[0]+(pC[0]-pA[0])*.38-24,pA[1]+(pC[1]-pA[1])*.38-10,'b',25,P);side(pB,pC,'a',25,-10,T);
 text(pA[0]-13,pA[1]+23,'A',22);text(pB[0]+16,pB[1]+22,'B',22);text(pC[0],pC[1]-22,'C',22);
 const angleArc=(p,from,to,label)=>{const r=34,xx=t=>p[0]+r*Math.cos(rad(t)),yy=t=>p[1]-r*Math.sin(rad(t));path(`M${xx(from)} ${yy(from)} A${r} ${r} 0 0 0 ${xx(to)} ${yy(to)}`,{stroke:P,'stroke-width':2.3});const m=(from+to)/2;text(p[0]+58*Math.cos(rad(m)),p[1]-58*Math.sin(rad(m)),label,19,P)};
 angleArc(pA,0,A,A+'°');if(sine)angleArc(pB,180-Bv,180,Bv+'°');
 if(k>=1){if(x<0||x>c)line(pH[0],oy,x<0?pA[0]:pB[0],oy,I,2,{'stroke-dasharray':'6 5'});line(...pC,...pH,T,3,{'stroke-dasharray':'8 5'});right(pH[0],oy,x<c?1:-1);text(pH[0]+(x<0?-29:x>c?29:25),pC[1]+(oy-pC[1])*.66,'h',23,T);if(!sine){text((pA[0]+pH[0])/2,oy+66,'x = b cos A',20,P);text((pH[0]+pB[0])/2,oy+94,'c − x',20,T);}}
 if(sine){if(k===2){text(400,42,'h = b sin A = a sin B',29,T);text(400,414,'a / sin A = b / sin B',26,P)}cap(['Identify sides opposite their corresponding angles.','Drop a perpendicular from C to AB.','The same height can be expressed in two ways.'][k]);answer('a / sin A = b / sin B = c / sin C  •  Repeat for another altitude.');}
 else{if(k===2)text(400,40,'a² = (c − b cos A)² + (b sin A)²',25,T);cap(['Start with two sides and their included angle.','Use the signed projection x and perpendicular height.','Expand and use sin² A + cos² A = 1.'][k]);answer('a² = b² + c² − 2bc cos A');}return;}
}
function transformControls(){const q=s();field('Parent function','base',['Quadratic','Cubic','Absolute value','Square root','Sine']);field('Transformation','operation',['Horizontal translation','Vertical translation','Horizontal stretch','Vertical stretch','Reflect in x-axis','Reflect in y-axis']);if(q.operation.includes('translation'))field('Translation','amount',{min:-6,max:6,step:1});if(q.operation.includes('stretch'))field('Scale factor','amount',{min:.25,max:4,step:.25});field('Axis range ±','range',['5','10','20']);toggle('Original graph','original');toggle('Matching point','point');}
function transforms(){const q=s(),R=Number(q.range),X=185,Y=38,S=420,mx=x=>X+(x+R)*S/(2*R),my=y=>Y+(R-y)*S/(2*R),step=R===20?5:R===10?2:1;
 const fs={'Quadratic':x=>x*x,'Cubic':x=>x*x*x,'Absolute value':Math.abs,'Square root':Math.sqrt,'Sine':Math.sin},labels={'Quadratic':'x²','Cubic':'x³','Absolute value':'|x|','Square root':'√x','Sine':'sin x (rad)'},f=fs[q.base],op=q.operation,n=q.amount,stretch=op.includes('stretch'),a=stretch?clamp(n,.25,4):n;let g=f,eq='f(x)',point=(x,y)=>[x,y],description='';
 const arg=n=>n===0?'x':n>0?`x − ${fmt(n)}`:`x + ${fmt(-n)}`;
 if(op==='Horizontal translation'){g=x=>f(x-n);eq=`f(${arg(n)})`;point=(x,y)=>[x+n,y];description=n===0?'No translation':`${Math.abs(n)} units ${n>0?'right':'left'}`}
 if(op==='Vertical translation'){g=x=>f(x)+n;eq=`f(x)${n===0?'':n>0?' + '+fmt(n):' − '+fmt(-n)}`;point=(x,y)=>[x,y+n];description=n===0?'No translation':`${Math.abs(n)} units ${n>0?'up':'down'}`}
 if(op==='Horizontal stretch'){g=x=>f(x/a);eq=a===1?'f(x)':Number.isInteger(1/a)?`f(${fmt(1/a)}x)`:`f(x / ${fmt(a)})`;point=(x,y)=>[a*x,y];description=`Horizontal scale factor ${fmt(a)}`}
 if(op==='Vertical stretch'){g=x=>a*f(x);eq=a===1?'f(x)':`${fmt(a)}f(x)`;point=(x,y)=>[x,a*y];description=`Vertical scale factor ${fmt(a)}`}
 if(op==='Reflect in x-axis'){g=x=>-f(x);eq='−f(x)';point=(x,y)=>[x,-y];description='Reflection in the x-axis'}
 if(op==='Reflect in y-axis'){g=x=>f(-x);eq='f(−x)';point=(x,y)=>[-x,y];description='Reflection in the y-axis'}
 const defs=add('defs',{}),clip=add('clipPath',{id:'transformClip'},undefined,defs);add('rect',{x:X,y:Y,width:S,height:S},undefined,clip);
 for(let i=-R;i<=R;i+=step){line(mx(i),Y,mx(i),Y+S,G,1);line(X,my(i),X+S,my(i),G,1);if(i){text(mx(i),my(0)+15,fmt(i),13);text(mx(0)-16,my(i),fmt(i),13)}}line(X,my(0),X+S,my(0),I,2);line(mx(0),Y,mx(0),Y+S,I,2);text(mx(0)-12,my(0)+15,'0',13);text(X+S+17,my(0),'x',18);text(mx(0),Y-14,'y',18);
 function plot(fn,col,dashed){let d='',on=false;for(let i=0;i<=1200;i++){const x=-R+i*R/600,y=fn(x);if(!Number.isFinite(y)){on=false;continue}d+=(on?'L':'M')+mx(x)+' '+my(y)+' ';on=true}path(d,{stroke:col,'stroke-width':3.5,'clip-path':'url(#transformClip)','stroke-dasharray':dashed?'8 6':'none'})}
 if(q.original){plot(f,B,true);line(35,63,72,63,B,3,{'stroke-dasharray':'7 5'});text(112,63,'Original',16,B);text(95,89,`f(x) = ${labels[q.base]}`,16,B)}plot(g,P,false);line(630,63,664,63,P,3);text(724,63,'Transformed',16,P);if(reveal)text(705,89,eq,17,P);
 if(q.point){const u=1,v=f(u),[xx,yy]=point(u,v),inside=(x,y)=>Math.abs(x)<=R&&Math.abs(y)<=R;if(q.original&&inside(u,v)){dot(mx(u),my(v),5,B);text(mx(u)-10,my(v)-17,'P',17,B)}if(inside(xx,yy)){dot(mx(xx),my(yy),6,P);text(mx(xx)+13,my(yy)+18,'P′',17,P)}if(q.original&&inside(u,v)&&inside(xx,yy)&&(xx!==u||yy!==v))line(mx(u),my(v),mx(xx),my(yy),T,2,{'stroke-dasharray':'4 5'});}
 text(400,482,description,20,T);const mapped=point(1,f(1));answer(`Original: f(x) = ${labels[q.base]}   •   Transformed: y = ${eq}${q.point?`   •   P (${fmt(1)}, ${fmt(f(1))}) → P′ (${fmt(mapped[0])}, ${fmt(mapped[1])})`:''}`);
}

Object.assign(defaults,{
 cuboidLayers:{length:4,depth:3,layers:4,filled:1,colours:true},
 sectorMeasures:{r:6,angle:90,arc:true,shade:true},
 tankGraph:{topWidth:5,rate:6,elapsed:50,prediction:false}
});
Object.assign(meta,{
 cuboidLayers:['Cuboid volume: unit cubes','Build a cuboid with 1 cm cubes and count it layer by layer.','Ask how many cubes fit in one layer, then predict the full volume before filling.','<path d="M3 9 11 5l10 4v10l-8 4-10-4V9Zm0 0 10 4 8-4m-8 4v10M3 14l10 4 8-4"/>'],
 tankGraph:['Stepped tank: depth–time graph','Fill a tank at a constant rate and compare the depth–time graph in its lower and upper sections.','Change the width of the top. Predict how the slope changes before showing the whole graph.','<path d="M3 3v9h3v9h12v-9h3V3M3 8h18M12 8v5"/>'],
 sectorMeasures:['Arc length & sector area','Compare the curved edge and shaded region of the same sector.','Use the highlight toggles to check what is being measured; then reveal both calculations.','<path d="M12 3a9 9 0 1 1-9 9h9V3Z M12 3v9H3"/>']
});

let current='area', state=structuredClone(defaults), reveal=false, space=true;const s=()=>state[current];
$('solidModes')?.addEventListener('click',e=>{const b=e.target.closest('[data-solid-mode]');if(b&&!b.disabled)setSolidMode(b.dataset.solidMode)});
const manipulativeSpecs=Object.create(null);
const el=(tag,attrs={},txt)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt!==undefined)e.textContent=txt;return e};
function add(tag,attrs,txt,parent=svg){const e=el(tag,attrs,txt);parent.append(e);return e}function line(x1,y1,x2,y2,color=I,width=3,extra={},p=svg){return add('line',{x1,y1,x2,y2,stroke:color,'stroke-width':width,'stroke-linecap':'round',...extra},undefined,p)}function text(x,y,t,size=25,color=I,extra={},p=svg){return add('text',{x,y,'font-size':size,fill:color,'text-anchor':'middle','dominant-baseline':'middle',class:'mathtext',style:`fill:${color}`,...extra},t,p)}function path(d,attrs={},p=svg){return add('path',{d,fill:'none',stroke:I,'stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round',...attrs},undefined,p)}function dot(x,y,r=5,color=P,p=svg){return add('circle',{cx:x,cy:y,r,fill:color},undefined,p)}
function field(label,key,opts){const wrap=document.createElement('label');wrap.className='field';wrap.append(label);let input;if(Array.isArray(opts)){input=document.createElement('select');opts.forEach(o=>{let option=document.createElement('option');option.value=o;option.textContent=o;input.append(option)})}else{input=document.createElement('input');input.type=opts.type||'number';input.min=opts.min;input.max=opts.max;input.step=opts.step||1;}input.value=s()[key];input.id='field-'+key;wrap.append(input);controls.append(wrap);const update=()=>{let v=input.tagName==='SELECT'?input.value:input.valueAsNumber;if(typeof v==='number'){if(!Number.isFinite(v))return;v=clamp(v,+input.min,+input.max);if(input.step==='1')v=Math.round(v);if(+input.value!==v)input.value=v;}s()[key]=v;if(key==='operation')s().amount=v.includes('stretch')?2:v.includes('translation')?2:1;if(key==='proof')s().step=0;if(key==='solid'){const q=s();q.section=false;q.sliceMode=false;q.solidMode='explore';q.fold=100;}reveal=false;if(['shape','mode','type','range','den','rows','solid','cross','trap','proof','operation','base'].includes(key)){if(current==='fractions'){s().num=Math.min(s().num,s().den);s().den=Math.min(s().den,s().rows);s().num=Math.min(s().num,s().den)}buildControls()}draw()};input.addEventListener(input.tagName==='SELECT'||input.type==='number'?'change':'input',update);return input}
function toggle(label,key){const b=document.createElement('button');const refresh=()=>{b.textContent=label+': '+(s()[key]?'on':'off');b.setAttribute('aria-pressed',s()[key])};refresh();b.onclick=()=>{s()[key]=!s()[key];refresh();draw()};controls.append(b)}
function buildControls(){controls.replaceChildren();const q=s();if(current==='rideHeight'){rideHeightControls();return;}if(current==='inequalityBalance'){balanceControls();return;}if(manipulativeSpecs[current]){manipulativeSpecs[current].controls();return;}if(current==='cuboidLayers'){cuboidLayerControls();return;}if(current==='sectorMeasures'){sectorMeasureControls();return;}if(current==='tankGraph'){tankGraphControls();return;}if(current==='area'){field('Shape','shape',['Rectangle','Triangle','Right-angled triangle','Parallelogram','Trapezium','Right-angled trapezium','Circle','Sector']);if(['Circle','Sector'].includes(q.shape)){field('Radius (cm)','r',{min:1,max:20});if(q.shape==='Sector')field('Angle (°)','angle',{min:10,max:350})}else{if(['Trapezium','Right-angled trapezium'].includes(q.shape))field('Top base (cm)','a',{min:1,max:20});field(['Trapezium','Right-angled trapezium'].includes(q.shape)?'Bottom base (cm)':'Base (cm)','b',{min:1,max:20});field('Height (cm)','h',{min:1,max:20});if(q.shape!=='Rectangle'&&!q.shape.startsWith('Right-angled'))toggle('Perpendicular height','height')}const rot=field('Rotation (°)','rotation',{type:'range',min:-180,max:180,step:15});const updateRot=()=>{rot.title=q.rotation+'°';rot.parentElement.firstChild.textContent='Rotation ('+q.rotation+'°)'};updateRot();rot.addEventListener('input',updateRot)}
else if(current==='angles'){field('Angle fact','mode',['On a straight line','Around a point','In a triangle']);field('Known angle (°)','a',{min:10,max:q.mode==='Around a point'?340:160});if(q.mode==='In a triangle')field('Second angle (°)','b',{min:10,max:160});field('Rotation (°)','rotation',{type:'range',min:-180,max:180,step:15})}
else if(current==='line'){field('Start','start',{min:-20,max:20});field('Signed jump','change',{min:-20,max:20});field('Minimum span ±','range',['5','10','20','40'])}
else if(current==='fractions'){field('Rows','rows',{min:2,max:12});field('Denominator','den',{min:1,max:q.rows});field('Numerator','num',{min:0,max:q.den})}
else if(current==='functionMachine'){field('Input','input',{min:-50,max:50,step:1});field('Operation','operation',['+','−','×','÷']);field('Amount','amount',{min:1,max:20,step:1})}
else if(current==='xyTable'){field('First x-value','start',{min:-20,max:20});field('Step between x-values','step',{min:1,max:10});field('Gradient m','m',{min:-10,max:10,step:.5});field('Intercept c','c',{min:-20,max:20,step:.5});field('Number of rows','rows',{min:2,max:8})}
else if(current==='coordinate'){field('Gradient m','m',{min:-5,max:5,step:.5});field('Y-intercept c','c',{min:-10,max:10,step:.5});field('Axis range ±','range',['5','10','20']);toggle('Plot integer points','points')}
else if(current==='solids'){solidControls()}
else if(current==='proofs'){proofControls()}
else if(current==='transforms'){transformControls()}
else{field('Graph','type',['Linear','Quadratic']);field(q.type==='Linear'?'Gradient m':'Coefficient a','a',{min:-10,max:10,step:.5});field(q.type==='Linear'?'Intercept c':'Coefficient b','b',{min:-10,max:10,step:.5});if(q.type==='Quadratic')field('Constant c','c',{min:-10,max:10,step:.5});field('Axis range ±','range',['5','10','20']);toggle('Compare y = x','compare')}}
function answer(t){$('answer').textContent=t;$('answer').hidden=!reveal;$('reveal').textContent=current==='proofs'?(reveal?'Hide result':'Reveal result'):['graphs','transforms'].includes(current)?(reveal?'Hide equation':'Reveal equation'):(reveal?'Hide answer':'Reveal answer');$('reveal').setAttribute('aria-pressed',reveal)}
function group(angle=0){return add('g',{transform:`translate(400 250) rotate(${angle}) scale(${current==='area'?1.16:1.1})`})}function upright(x,y,t,angle,p,size=25,color=I){text(x,y,t,size,color,{transform:`rotate(${-angle} ${x} ${y})`},p)}
function area(){const q=s(),a=q.a,b=q.b,h=q.h,r=q.r,ang=q.angle,rot=q.rotation,p=group(rot);let val,formula;const baseStyle={fill:L,stroke:P,'stroke-width':3.5,'stroke-linejoin':'round'};if(['Circle','Sector'].includes(q.shape)){const R=168;if(q.shape==='Circle'){add('circle',{cx:0,cy:0,r:R,...baseStyle},undefined,p);val=Math.PI*r*r;formula=`π × ${r}²`}else{let rad=ang*Math.PI/180;const x=R*Math.cos(rad),y=-R*Math.sin(rad);path(`M0 0 L${R} 0 A${R} ${R} 0 ${ang>180?1:0} 0 ${x} ${y} Z`,baseStyle,p);path(`M48 0 A48 48 0 ${ang>180?1:0} 0 ${48*Math.cos(rad)} ${-48*Math.sin(rad)}`,{stroke:T,'stroke-width':2.5},p);upright(84*Math.cos(rad/2),-84*Math.sin(rad/2),ang+'°',rot,p,24,T);val=ang/360*Math.PI*r*r;formula=`${ang}/360 × π × ${r}²`};line(0,0,R,0,T,3,{},p);dot(0,0,4,I,p);upright(R*.62,24,`${r} cm`,rot,p,23,T)}else{const shape=q.shape,trap=shape.toLowerCase().includes('trapezium'),right=shape.startsWith('Right-angled'),tri=shape.toLowerCase().includes('triangle');let pts,hx,topmid;const offset=shape==='Parallelogram'?b*.28:trap?(right?0:(b-a)/2):tri?(right?0:b/2):0;if(shape==='Rectangle'){pts=[[0,0],[b,0],[b,h],[0,h]];val=b*h;formula=`${b} × ${h}`;hx=0;}else if(tri){pts=[[0,0],[b,0],[offset,h]];val=b*h/2;formula=`½ × ${b} × ${h}`;hx=offset;}else if(shape==='Parallelogram'){pts=[[0,0],[b,0],[b+offset,h],[offset,h]];val=b*h;formula=`${b} × ${h}`;hx=offset;}else{pts=[[0,0],[b,0],[offset+a,h],[offset,h]];val=(a+b)*h/2;formula=`½ × (${a} + ${b}) × ${h}`;hx=right?0:b/2;topmid=offset+a/2;}const minX=Math.min(...pts.map(v=>v[0])),maxX=Math.max(...pts.map(v=>v[0])),sc=Math.min(310/(maxX-minX),260/h),cx=(minX+maxX)/2,X=x=>(x-cx)*sc,Y=y=>(h/2-y)*sc;let xy=pts.map(([x,y])=>[X(x),Y(y)]);add('polygon',{points:xy.map(v=>v.join(',')).join(' '),...baseStyle},undefined,p);upright(X(b/2),Y(0)+27,`${b} cm`,rot,p);if(trap)upright(X(topmid),Y(h)-27,`${a} cm`,rot,p);if(shape==='Rectangle'||right){upright(X(0)-36,0,`${h} cm`,rot,p,23,T)}if(right||shape==='Rectangle'||q.height){if(!right&&shape!=='Rectangle'){line(X(hx),Y(h),X(hx),Y(0),T,3,{'stroke-dasharray':'8 6'},p);upright(X(hx)+40,0,`${h} cm`,rot,p,23,T)}const k=Math.min(15,h*sc/5,b*sc/8,trap?a*sc/8:15);path(`M${X(hx)} ${Y(0)-k} h${k} v${k}`,{stroke:T,'stroke-width':2},p)}}answer(`Area = ${formula} ${['Circle','Sector'].includes(q.shape)?'≈':'='} ${fmt(val)} cm²`)}
function angles(){let q=s();let max=q.mode==='Around a point'?340:160;if(q.mode==='In a triangle')max=Math.min(160,170-q.b);q.a=clamp(q.a,10,max);if(q.mode==='In a triangle')q.b=clamp(q.b,10,170-q.a);if($('field-a'))$('field-a').value=q.a;if($('field-b'))$('field-b').value=q.b;const a=q.a,b=q.b,p=group(q.rotation),rt=q.rotation,rad=v=>v*Math.PI/180;let missing,total;const arc=(cx,cy,r,start,end,col=P)=>{let x=cx+r*Math.cos(rad(start)),y=cy-r*Math.sin(rad(start)),xx=cx+r*Math.cos(rad(end)),yy=cy-r*Math.sin(rad(end));path(`M${x} ${y} A${r} ${r} 0 ${end-start>180?1:0} 0 ${xx} ${yy}`,{stroke:col,'stroke-width':3},p)};if(q.mode==='In a triangle'){total=180;missing=180-a-b;const c=missing,scale=280/Math.max(1,Math.sin(rad(a))/Math.sin(rad(c)),Math.sin(rad(b))/Math.sin(rad(c)));const A=[-scale/2,0],Bv=[scale/2,0],len=scale*Math.sin(rad(b))/Math.sin(rad(c)),C=[A[0]+len*Math.cos(rad(a)),-len*Math.sin(rad(a))];const cy=C[1]/2;for(const v of [A,Bv,C])v[1]-=cy;add('polygon',{points:[A,Bv,C].map(v=>v.join(',')).join(' '),fill:L,stroke:P,'stroke-width':3},undefined,p);for(const [v,label,angle] of [[A,a+'°',a/2],[Bv,b+'°',180-b/2],[C,reveal?c+'°':'?',a+180+c/2]]){upright(v[0]+56*Math.cos(rad(angle)),v[1]-56*Math.sin(rad(angle)),label,rt,p,23,label==='?'?T:I)}}else{total=q.mode==='Around a point'?360:180;missing=total-a;const R=160;line(0,0,R,0,I,3,{},p);if(total===180)line(-R,0,0,0,I,3,{},p);line(0,0,R*Math.cos(rad(a)),-R*Math.sin(rad(a)),I,3,{},p);arc(0,0,48,0,a,P);arc(0,0,70,a,total,T);upright(88*Math.cos(rad(a/2)),-88*Math.sin(rad(a/2)),a+'°',rt,p,25,P);upright(108*Math.cos(rad((a+total)/2)),-108*Math.sin(rad((a+total)/2)),reveal?missing+'°':'?',rt,p,25,T);dot(0,0,4,I,p)}answer(`${total}° − ${a}°${q.mode==='In a triangle'?` − ${b}°`:''} = ${missing}°`)}
function numberLine(){const q=s(),end=q.start+q.change,R=Math.max(+q.range,Math.abs(q.start),Math.abs(end)),step=R>20?10:R>10?5:R>5?2:1,x=v=>400+v*335/R,y=260;line(48,y,752,y,I,3);path('M60 252 L48 260 L60 268 M740 252 L752 260 L740 268');for(let n=Math.ceil(-R/step)*step;n<=R;n+=step){line(x(n),y-10,x(n),y+10,I,2);text(x(n),y+34,fmt(n),20)}if(R<=20&&step>1){for(let n=Math.ceil(-R);n<=R;n++){if(n%step)line(x(n),y-5,x(n),y+5,I,1.5)}}const start=x(q.start),finish=x(end);dot(start,y,8,P);text(start,y+70,'Start: '+fmt(q.start),22,P);if(q.change===0){text(start,y-55,'No movement',24,P)}else{const d=q.change>0?1:-1;const lift=95;path(`M${start} ${y-12} Q${(start+finish)/2} ${y-lift*2} ${finish} ${y-12}`,{stroke:P,'stroke-width':4,'stroke-dasharray':reveal?'none':'9 6'});path(`M${finish-d*16} ${y-28} L${finish} ${y-12} L${finish-d*5} ${y-33}`,{stroke:P,'stroke-width':3.5});text((start+finish)/2,y-lift-20,(q.change>0?'+':'')+fmt(q.change),27,P)}if(reveal){dot(finish,y,9,T);text(finish,y-32,fmt(end),25,T)}else{text(finish,y-32,'?',25,T)}answer(`${fmt(q.start)} ${q.change<0?'−':'+'} ${Math.abs(q.change)} = ${fmt(end)}`)}
function fractionWall(){const q=s(),X=50,W=700,rowH=Math.min(67,408/q.rows),Y=(500-rowH*q.rows)/2;const f=q.num/q.den;for(let d=1;d<=q.rows;d++){const y=Y+(d-1)*rowH;for(let n=0;n<d;n++){const x=X+n*W/d,w=W/d;const covered=clamp(f*d-n,0,1);add('rect',{x,y,width:w,height:rowH-3,fill:'#f9f7fc',stroke:'#a99bbd','stroke-width':1.5});if(covered>0)add('rect',{x:x+.5,y:y+.5,width:Math.max(0,w*covered-1),height:rowH-4,fill:d===q.den?'#bca5df':'#e4d9f5','pointer-events':'none'});text(x+w/2,y+(rowH-3)/2,d===1?'1':`1/${d}`,Math.min(22,rowH*.48,w*.32),I,{'pointer-events':'none'});const hit=add('rect',{x,y,width:w,height:rowH-3,fill:'transparent',class:'clickable',tabindex:0,role:'button','aria-label':`Select ${n+1} over ${d}`});const pick=()=>{q.num=n+1;q.den=d;reveal=false;buildControls();syncSolidModeTabs();draw()};hit.addEventListener('click',pick);hit.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}})}}line(X+f*W,Y-8,X+f*W,Y+rowH*q.rows-3,T,3,{'pointer-events':'none'});let eq=[];for(let d=1;d<=q.rows;d++){const n=f*d;if(Math.abs(n-Math.round(n))<1e-8)eq.push(`${Math.round(n)}/${d}`)}answer(`${q.num}/${q.den} = ${fmt(f*100)}%  •  ${eq.join(' = ')}`)}
function graphs(){const q=s(),R=+q.range,X=185,Y=35,S=430,mapX=x=>X+(x+R)*S/(2*R),mapY=y=>Y+(R-y)*S/(2*R),step=R===20?5:R===10?2:1;const defs=add('defs',{}),clip=add('clipPath',{id:'graphClip'},undefined,defs);add('rect',{x:X,y:Y,width:S,height:S},undefined,clip);for(let i=-R;i<=R;i+=step){line(mapX(i),Y,mapX(i),Y+S,G,1);line(X,mapY(i),X+S,mapY(i),G,1);if(i!==0){text(mapX(i),mapY(0)+15,fmt(i),13);text(mapX(0)-17,mapY(i),fmt(i),13)}}line(X,mapY(0),X+S,mapY(0),I,2);line(mapX(0),Y,mapX(0),Y+S,I,2);text(mapX(0)-12,mapY(0)+15,'0',13);text(X+S+20,mapY(0),'x',20);text(mapX(0),Y-16,'y',20);const plot=(fn,col,dash)=>{let d='';for(let i=0;i<=800;i++){let x=-R+i*R/400,y=fn(x);d+=(i?'L':'M')+mapX(x)+' '+mapY(y)+' '}path(d,{stroke:col,'stroke-width':3.5,'clip-path':'url(#graphClip)','stroke-dasharray':dash||'none'})};if(q.compare)plot(x=>x,T,'8 5');plot(x=>q.type==='Linear'?q.a*x+q.b:q.a*x*x+q.b*x+q.c,P);const term=(n,v,first=false)=>n===0?'':`${n<0?'−':first?'':' + '}${n<0&&!first?' ':''}${Math.abs(n)===1&&v?'':Math.abs(n)}${v}`;let parts=q.type==='Linear'?[[q.a,'x'],[q.b,'']]:[[q.a,'x²'],[q.b,'x'],[q.c,'']];let expr='';for(const [n,v] of parts){if(n)expr+=(expr&&n<0?' ':'')+term(n,v,!expr)}answer(`y = ${expr||'0'}${q.compare?'   •   dashed: y = x':''}`)}
function cuboidLayerControls(){
 const q=s();
 for(const [label,key] of [['Length (cm)','length'],['Depth (cm)','depth'],['Height (cm)','layers']]) field(label,key,{min:1,max:6});
 for(const [label,update] of [['Empty cuboid',()=>0],['Add one layer',()=>q.filled+1],['Fill cuboid',()=>q.layers]]){
  const button=document.createElement('button');button.type='button';button.textContent=label;
  button.onclick=()=>{q.filled=Math.min(q.layers,update());reveal=false;draw()};controls.append(button);
 }
 toggle('Colour individual layers','colours');
}
function cuboidLayers(){
 const q=s(),w=q.length,d=q.depth,h=q.layers,n=q.filled=Math.min(q.filled,h);
 const scale=Math.min(68,390/(w+d*.55),320/(h+d*.36));
 const p=(x,y,z)=>[115+(x+.55*y)*scale,383-(z+.36*y)*scale];
 const edge=(a,b,colour=I,width=2,dash='none')=>line(...a,...b,colour,width,{'stroke-dasharray':dash});
 for(const z of [0,h])for(const [a,b] of [[[0,0,z],[w,0,z]],[[0,d,z],[w,d,z]],[[0,0,z],[0,d,z]],[[w,0,z],[w,d,z]]])edge(p(...a),p(...b),'#91889e',2,'7 5');
 for(const [x,y] of [[0,0],[w,0],[0,d],[w,d]])edge(p(x,y,0),p(x,y,h),'#91889e',2,'7 5');
 if(!n){
  for(let x=1;x<w;x++)edge(p(x,0,0),p(x,d,0),G,2);
  for(let y=1;y<d;y++)edge(p(0,y,0),p(w,y,0),G,2);
 }
 const light=['#decff2','#b6dcd8','#f4d4df','#c9d8f3','#f2d4a8','#d6e4b9'];
 const shade=['#bca3db','#87c5bc','#e4a9bc','#a6bee5','#dcb77d','#afc983'];
 const face=(points,fill)=>proofPoly(points.map(a=>p(...a)),fill,'#463954',{'stroke-width':1.7});
 for(let z=0;z<n;z++){
  const tint=q.colours?z%light.length:0;
  for(let y=d-1;y>=0;y--)face([[w,y,z],[w,y+1,z],[w,y+1,z+1],[w,y,z+1]],shade[tint]);
  for(let x=0;x<w;x++)face([[x,0,z],[x+1,0,z],[x+1,0,z+1],[x,0,z+1]],light[tint]);
 }
 if(n)for(let x=0;x<w;x++)for(let y=0;y<d;y++)face([[x,y,n],[x+1,y,n],[x+1,y+1,n],[x,y+1,n]],light[q.colours?(n-1)%light.length:0]);
 text(115+w*scale/2,413,`${w} cm`,23,I);
 const depthMid=p(w,d/2,0);text(depthMid[0]+37,depthMid[1]+11,`${d} cm`,22,I);
 const heightMid=p(0,0,h/2);text(heightMid[0]-46,heightMid[1],`${h} cm`,23,I);
 text(644,134,'Each small cube',23,I);
 text(644,166,'has volume 1 cm³.',23,I);
 text(644,248,`${n} of ${h} layers filled`,22,T);
 text(644,282,reveal?`${w*d} cubes per layer`:'How many per layer?',21,P);
 text(400,462,reveal?`Full volume: ${w} × ${d} × ${h} = ${w*d*h} cm³`:'Count one layer. Then count how many equal layers fit.',22,T);
 answer(`${w} × ${d} = ${w*d} cubes per layer. ${n} layers contain ${w*d*n} cubes. A full cuboid contains ${w*d*h} cubes, so its volume is ${w*d*h} cm³.`);
}
function sectorMeasureControls(){
 const q=s();field('Radius (cm)','r',{min:1,max:20});
 const angle=field('Angle (°)','angle',{type:'range',min:10,max:350,step:5});
 const label=()=>angle.parentElement.firstChild.textContent='Angle ('+q.angle+'°)';
 label();angle.addEventListener('input',label);
 toggle('Highlight arc length','arc');toggle('Shade sector area','shade');
}
function sectorMeasures(){
 const q=s(),cx=250,cy=246,R=166,theta=q.angle*Math.PI/180;
 const polar=(r,t)=>[cx+r*Math.cos(t),cy-r*Math.sin(t)];
 const arc=r=>`M${polar(r,0).join(' ')} A${r} ${r} 0 ${q.angle>180?1:0} 0 ${polar(r,theta).join(' ')}`;
 add('circle',{cx,cy,r:R,fill:'#faf8fc',stroke:'#8c829c','stroke-width':2,'stroke-dasharray':'7 6'});
 path(`${arc(R)} L${cx} ${cy} Z`,{stroke:'none',fill:q.shade?L:'none'});
 line(cx,cy,...polar(R,0),I,2.5);line(cx,cy,...polar(R,theta),I,2.5);
 if(q.arc)path(arc(R),{stroke:T,'stroke-width':8});
 path(arc(43),{stroke:P,'stroke-width':2.5});
 const anglePos=polar(77,theta/2);text(...anglePos,q.angle+'°',23,P);
 const rpos=polar(114,0);text(rpos[0],rpos[1]+23,q.r+' cm',22,I);
 dot(cx,cy,4,I);
 const n=q.angle,gcd=(a,b)=>b?gcd(b,a%b):a,g=gcd(n,360);
 text(608,108,'Same fraction of the whole',22,I);
 text(608,147,`${n}/360${g===1?'':` = ${n/g}/${360/g}`}`,28,P);
 line(464,227,507,227,T,6);text(619,227,'Arc length (cm)',23,I);
 text(610,264,reveal?`${n}/360 × 2π × ${q.r}`:'Fraction × circumference',20,T);
 add('rect',{x:465,y:327,width:41,height:23,rx:4,fill:L,stroke:P,'stroke-width':1.5});
 text(620,339,'Sector area (cm²)',23,I);
 text(610,376,reveal?`${n}/360 × π × ${q.r}²`:'Fraction × area of circle',20,P);
 text(400,464,'The arc is just the curved edge, not the whole perimeter.',22,I);
 answer(`Arc length ≈ ${fmt(n/360*2*Math.PI*q.r)} cm  •  Sector area ≈ ${fmt(n/360*Math.PI*q.r*q.r)} cm²`);
}
function tankGraphControls(){
 const q=s();
 field('Top width (cm)','topWidth',{min:2,max:6});
 field('Inflow (cm³/s)','rate',{min:3,max:12});
 const slider=field('Time elapsed','elapsed',{type:'range',min:0,max:100,step:1});
 const timeLabel=()=>{slider.parentElement.firstChild.textContent=`Time elapsed (${q.elapsed}% of fill)`};
 timeLabel();slider.addEventListener('input',timeLabel);
 toggle('Show full predicted graph','prediction');
}
function tankGraph(){
 const q=s(),lowerWidth=3,nds=2,H=6,mid=3,baseArea=lowerWidth*nds,topArea=q.topWidth*nds;
 const atStep=baseArea*mid/q.rate,full=atStep+topArea*mid/q.rate,time=full*q.elapsed/100;
 const depth=time<=atStep?time*q.rate/baseArea:mid+(time-atStep)*q.rate/topArea;
 const CX=195,scale=46,yt=z=>377-z*scale,L=CX-lowerWidth*scale/2,R=CX+lowerWidth*scale/2,
    topL=CX-q.topWidth*scale/2,topR=CX+q.topWidth*scale/2;
 if(depth>0)add('rect',{x:L,y:yt(Math.min(depth,mid)),width:R-L,height:Math.min(depth,mid)*scale,fill:'#b5dedb'});
 if(depth>mid)add('rect',{x:topL,y:yt(depth),width:topR-topL,height:(depth-mid)*scale,fill:'#b5dedb'});
 path(`M${topL} ${yt(H)} V${yt(mid)} H${L} V${yt(0)} H${R} V${yt(mid)} H${topR} V${yt(H)}`,{'stroke-width':3.5});
 for(const [top,bottom] of [[H,mid],[mid,0]]) {
  const end=Math.max(R,topR)+17;
  line(end,yt(top)+4,end,yt(bottom)-4,G,2);
  text(end+23,(yt(top)+yt(bottom))/2,'3 cm',16,I);
 }
 if(depth>0){const [a,b]=depth>mid?[topL,topR]:[L,R];line(a,yt(depth),b,yt(depth),T,4)}
 text(CX,67,`Inflow: ${q.rate} cm³/s`,23,T);
 text(CX,406,`Lower base: ${lowerWidth} × ${nds} cm`,18,I);
 text(CX,435,`Upper base: ${q.topWidth} × ${nds} cm`,18,I);
 const X=432,Y=377,W=310,K=276,gx=t=>X+W*t/full,gy=z=>Y-K*z/H;
 [0,3,6].forEach(z=>{line(X,gy(z),X+W,gy(z),G,2);text(X-20,gy(z),String(z),17,I)});
 line(X,Y,X+W+5,Y,I,2);line(X,Y,X,gy(H)-10,I,2);
 text(X,76,'Depth (cm)',19,I,{'text-anchor':'start'});text(X+W/2,438,'Time (s)',19,I);
 const cross=gx(atStep);
 line(cross,Y,cross,gy(H),G,2,{'stroke-dasharray':'5 5'});
 text(X,Y+21,'0',16,I);text(cross,Y+21,fmt(atStep),16,I);text(X+W,Y+21,fmt(full),16,I);
 const graph=[`M${X} ${Y}`,`L${cross} ${gy(mid)}`,`L${gx(full)} ${gy(H)}`];
 if(q.prediction)path(graph.join(' '),{stroke:P,'stroke-width':3,'stroke-dasharray':'6 6'});
 const active=[graph[0]];if(time>atStep)active.push(graph[1]);
 active.push(`L${gx(time)} ${gy(depth)}`);
 path(active.join(' '),{stroke:T,'stroke-width':4});dot(gx(time),gy(depth),7,T);
 text(400,475,'The pump adds the same volume every second. What happens to the depth?',20,I);
 const compare=topArea===baseArea?'They stay the same width, so depth rises at the same rate.':topArea>baseArea?'Water rises more slowly in the wider top.':'Water rises more quickly in the narrower top.';
 answer(`At ${fmt(time)} s the depth is ${fmt(depth)} cm. Lower rate: ${fmt(q.rate/baseArea)} cm/s; upper rate: ${fmt(q.rate/topArea)} cm/s. ${compare}`);
}

function functionMachine(){
 const q=s(),out=q.operation==='+'?q.input+q.amount:q.operation==='−'?q.input-q.amount:q.operation==='×'?q.input*q.amount:q.input/q.amount;
 const shown=Number.isFinite(out)?fmt(out):'undefined';
 text(400,92,'FUNCTION MACHINE',23,P);
 add('circle',{cx:135,cy:260,r:65,fill:'#fff',stroke:P,'stroke-width':4});
 text(135,235,'INPUT',17,T);text(135,278,fmt(q.input),34,I);
 line(202,260,285,260,T,4);path('M273 247l14 13-14 13',{stroke:T,'stroke-width':4});
 add('rect',{x:288,y:165,width:224,height:190,rx:24,fill:'#ffe28a',stroke:'#d5a72c','stroke-width':5});
 text(400,215,'FUNCTION',18,'#765315');text(400,270,`${q.operation} ${fmt(q.amount)}`,43,'#493815');
 line(515,260,598,260,T,4);path('M586 247l14 13-14 13',{stroke:T,'stroke-width':4});
 add('circle',{cx:665,cy:260,r:65,fill:'#fff',stroke:P,'stroke-width':4});
 text(665,235,'OUTPUT',17,T);text(665,278,reveal?shown:'?',36,I);
 answer(reveal?`${fmt(q.input)} ${q.operation} ${fmt(q.amount)} = ${shown}`:'Predict the output, then reveal the answer.');
}
function functionMachineControls(){field('Input','input',{min:-50,max:50,step:1});field('Operation','operation',['+','−','×','÷']);field(qLabel('Amount'),'amount',{min:1,max:20,step:1});}
function qLabel(v){return v}
function xyTable(){
 const q=s(),X=[220,580],top=125,row=64;
 text(400,55,'INPUT / OUTPUT TABLE',25,P);
 add('rect',{x:220,y:top,width:360,height:row*(q.rows+1),rx:8,fill:'#fff',stroke:P,'stroke-width':3});
 add('rect',{x:220,y:top,width:360,height:row,rx:8,fill:'#eee7f8',stroke:P,'stroke-width':2});
 line(400,top,400,top+row*(q.rows+1),P,2);
 text(310,top+row/2,'x',29,P);text(490,top+row/2,'y',29,P);
 for(let i=0;i<q.rows;i++){
  const y=top+row*(i+1);if(i)line(220,y,580,y,G,2);
  const x=q.start+i*q.step,val=q.m*x+q.c;
  text(310,y+row/2,fmt(x),25,I);text(490,y+row/2,reveal?fmt(val):'?',26,reveal?T:I);
 }
 answer(reveal?`Rule: y = ${fmt(q.m)}x ${q.c<0?'−':'+'} ${fmt(Math.abs(q.c))}`:'Complete the y-column using the rule, then reveal.');
}
function xyTableControls(){field('First x-value','start',{min:-20,max:20});field('Step between x-values','step',{min:1,max:10});field('Gradient m','m',{min:-10,max:10,step:.5});field('Intercept c','c',{min:-20,max:20,step:.5});field('Number of rows','rows',{min:2,max:8});}
function coordinateGeometry(){
 const q=s(),R=Number(q.range),X=160,Y=35,S=480,mapX=x=>X+(x+R)*S/(2*R),mapY=y=>Y+(R-y)*S/(2*R),step=R===20?5:R===10?2:1;
 const defs=add('defs',{}),clip=add('clipPath',{id:'coordinateClip'},undefined,defs);add('rect',{x:X,y:Y,width:S,height:S},undefined,clip);
 text(400,22,'STRAIGHT-LINE GRAPH',21,P);
 for(let v=-R;v<=R;v+=step){line(mapX(v),Y,mapX(v),Y+S,G,1);line(X,mapY(v),X+S,mapY(v),G,1);if(v!==0){text(mapX(v),mapY(0)+17,fmt(v),13);text(mapX(0)-20,mapY(v),fmt(v),13)}}
 line(X,mapY(0),X+S,mapY(0),I,2);line(mapX(0),Y,mapX(0),Y+S,I,2);text(mapX(0)-12,mapY(0)+16,'0',13);text(X+S+18,mapY(0),'x',20);text(mapX(0),Y-13,'y',20);
 const y1=q.m*(-R)+q.c,y2=q.m*R+q.c;
 path(`M${mapX(-R)} ${mapY(y1)} L${mapX(R)} ${mapY(y2)}`,{stroke:P,'stroke-width':4,'clip-path':'url(#coordinateClip)'});
 if(q.points){for(let x=-R;x<=R;x++){const y=q.m*x+q.c;if(y>=-R&&y<=R){dot(mapX(x),mapY(y),5,T);}}}
 answer(reveal?`y = ${fmt(q.m)}x ${q.c<0?'−':'+'} ${fmt(Math.abs(q.c))}`:'Explore the line. Reveal its equation when ready.');
}
function coordinateControls(){field('Gradient m','m',{min:-5,max:5,step:.5});field('Y-intercept c','c',{min:-10,max:10,step:.5});field('Axis range ±','range',['5','10','20']);toggle('Plot integer points','points');}

function rideHeight(){
 const q=s(),top=75,bottom=405,scale=210,threshold=bottom-(q.minimum-.6)*scale,y=bottom-(q.height-.6)*scale,ok=q.height>=q.minimum;
 // height ruler
 add('rect',{x:115,y:top,width:34,height:bottom-top,rx:8,fill:'#f3eff8',stroke:P,'stroke-width':2});
 for(let i=0;i<=6;i++){const yy=bottom-i*50;line(149,yy, i%2?163:175,yy,G,2);text(91,yy,`${(.8+i*.2).toFixed(1)}m`,13,I)}
 line(105,threshold,690,threshold,'#d97706',3,{'stroke-dasharray':'9 6'});text(555,threshold-17,`Minimum ${q.minimum.toFixed(2)} m`,19,'#a45d08');
 // ride entrance and coaster silhouette
 add('rect',{x:510,y:130,width:220,height:275,rx:18,fill:'#f8f5fc',stroke:'#d8cbe8','stroke-width':3});text(620,160,'ROLLERCOASTER',17,P);
 path(`M530 330 Q570 250 610 300 T710 235`,{stroke:P,'stroke-width':8});
 add('rect',{x:Math.max(520,Math.min(680,610)),y:y-35,width:64,height:34,rx:12,fill:'#8c6bb7',stroke:'#5f4385','stroke-width':2});add('circle',{cx:625,cy:y+1,r:8,fill:I});add('circle',{cx:660,cy:y+1,r:8,fill:I});
 // person marker and height arrow
 line(270,bottom,270,y,'#5d9b8d',3);path(`M262 ${y+9}l8-12 8 12 M262 ${bottom-9}l8 12 8-12`,{stroke:'#5d9b8d','stroke-width':2});
 add('circle',{cx:270,cy:y-22,r:17,fill:'#e9c3a4',stroke:'#8b624d','stroke-width':2});add('rect',{x:253,y:y-5,width:34,height:Math.max(8,bottom-y-5),rx:12,fill:'#9b83c4',stroke:'#6b5290','stroke-width':2});
 text(350,95,`Rider height: ${q.height.toFixed(2)} m`,23,I);
 add('rect',{x:500,y:425,width:240,height:48,rx:12,fill:ok?'#e4f4eb':'#fbe9e8',stroke:ok?'#3a9664':'#c75a54','stroke-width':2});text(620,449,ok?'YOU CAN RIDE':'NOT TALL ENOUGH',18,ok?'#247447':'#a53f3a');
 answer(`h ${ok?'≥':'<'} ${q.minimum.toFixed(2)} m`);
}
function rideHeightControls(){field('Rider height (m)','height',{min:.8,max:2.1,step:.01});field('Minimum ride height (m)','minimum',{min:.8,max:2.1,step:.01});}
function inequalityBalance(){
 const q=s(),left=q.left,right=q.right,tilt=q.tilt==='right'?1:-1,beamY=215,angle=tilt*8,rad=angle*Math.PI/180;
 // stand and beam, deliberately tilted to represent an inequality
 add('path',{d:'M400 235 L350 430 H450 Z',fill:'#e9e2f1',stroke:P,'stroke-width':3});
 const x1=205,y1=beamY+Math.tan(rad)*(x1-400),x2=595,y2=beamY+Math.tan(rad)*(x2-400);
 line(x1,y1,x2,y2,P,10);add('circle',{cx:400,cy:beamY,r:14,fill:'#fff',stroke:P,'stroke-width':4});
 for(const [side,x,y,items] of [['left',x1,y1,left],['right',x2,y2,right]]){
  line(x,y,x,y+65,I,3);path(`M${x-92} ${y+65} Q${x} ${y+90} ${x+92} ${y+65}`,{stroke:I,'stroke-width':3});
  add('path',{d:`M${x-92} ${y+65} Q${x} ${y+90} ${x+92} ${y+65} L${x+78} ${y+91} Q${x} ${y+110} ${x-78} ${y+91} Z`,fill:'#f6f2fb',stroke:'#8e78ad','stroke-width':2});
  const groups={};items.forEach(b=>groups[b.label]=(groups[b.label]||0)+1);const labels=Object.entries(groups).map(([label,n])=>n>1?`${n} × ${label}`:label);
  labels.forEach((label,i)=>{const bx=x-70+(i%3)*70,by=y+83+Math.floor(i/3)*28;add('rect',{x:bx-27,y:by-13,width:54,height:25,rx:6,fill:label.includes('x')?'#e5dcf2':'#dcefeb',stroke:label.includes('x')?P:'#438b7e','stroke-width':1.5});text(bx,by,label,16,I)});
  text(x,y+145,side==='left'?'LEFT SIDE':'RIGHT SIDE',15,P);
 }
 text(400,40,'THE INEQUALITY STAYS THE SAME',22,P);text(400,475,q.tilt==='right'?'Right side is greater':'Left side is greater',17,I);
 answer('Add or remove the same blocks on both sides. The scale keeps its direction of tilt.');
}
function balanceControls(){
 const q=s();
 const addButton=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{fn();draw()};controls.append(b)};
 const tray=document.createElement('div');tray.className='field';tray.textContent='Add blocks';controls.append(tray);
 for(const [label,kind] of [['x','letter'],['y','letter'],['1','number'],['2','number'],['5','number']])for(const side of ['left','right'])addButton(`+ ${label} to ${side}`,()=>q[side].push({label,kind}));
 for(const side of ['left','right'])addButton(`− last block from ${side}`,()=>q[side].pop());
 addButton('Add same x to both',()=>{q.left.push({label:'x',kind:'letter'});q.right.push({label:'x',kind:'letter'})});
 addButton('Add same 1 to both',()=>{q.left.push({label:'1',kind:'number'});q.right.push({label:'1',kind:'number'})});
 addButton('Remove same 1 from both',()=>{for(const k of ['left','right']){const i=q[k].findLastIndex(b=>b.label==='1');if(i>=0)q[k].splice(i,1)}});
 addButton('Tilt the other way',()=>{q.tilt=q.tilt==='right'?'left':'right'});
}

const render={area,angles,line:numberLine,fractions:fractionWall,graphs,solids,proofs,transforms,cuboidLayers,sectorMeasures,tankGraph,functionMachine,xyTable,coordinate:coordinateGeometry,rideHeight,inequalityBalance};
function registerManipulative(spec){
 if(!spec||!spec.key||Object.hasOwn(meta,spec.key))return;
 manipulativeSpecs[spec.key]=spec;
 const icon=spec.icon||'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>';
 meta[spec.key]=[spec.title,spec.description,spec.hint,icon];
 defaults[spec.key]=structuredClone(spec.defaults);
 state[spec.key]=structuredClone(spec.defaults);
 render[spec.key]=spec.draw;
}
registerNumberManipulatives(registerManipulative);
registerStructureManipulatives(registerManipulative);
registerDataManipulatives(registerManipulative);
function draw(){$('addStatic').hidden=!(current==='solids'&&!s().section);refreshVisualAction();const viewingPrism=current==='solids'&&isPrism(s()),presenting=document.body.classList.contains('present');const isModel=Object.hasOwn(manipulativeSpecs,current);$('board-manip-controls').hidden=!(presenting&&isModel);svg.setAttribute('role',isModel?'group':'img');$('board-section').hidden=!(viewingPrism&&presenting);$('board-section').textContent=viewingPrism&&s().section?'Back to 3D / net':'Cross-section';$('board-fold').hidden=!(presenting&&current==='solids'&&!(viewingPrism&&s().section));$('board-net-text').hidden=$('board-fold').hidden;if(current==='solids')$('board-fold').textContent=!EmmyNets.canUnfold(s())?'Why no flat net?':s().fold===100?'Unfold net':'Fold net';const stepping=current==='proofs'&&s().proof!=='Sum of odd numbers',projectingCubes=current==='cuboidLayers'&&presenting,projectingTank=current==='tankGraph'&&presenting;for(const [id,label] of [['board-prev','Previous'],['board-next','Next']]){const button=$(id);button.hidden=!(stepping||projectingCubes||projectingTank);button.textContent=projectingCubes?(id==='board-prev'?'Remove layer':'Add layer'):projectingTank?(id==='board-prev'?'Earlier':'Later'):label+' step';}svg.replaceChildren();svg.setAttribute('aria-label',meta[current][0]+' visualisation');render[current]()}function select(key){current=key;if(key==='solids'){if(!s().solidMode)s().solidMode='explore';s().sliceMode=s().solidMode==='cross';}reveal=false;document.body.classList.remove('board-controls-open');$('board-manip-controls').setAttribute('aria-expanded','false');document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.key===key);b.setAttribute('aria-current',b.dataset.key===key?'page':'false')});$('title').textContent=meta[key][0];$('desc').textContent=meta[key][1];$('hint').textContent=meta[key][2];buildControls();syncSolidModeTabs();draw()}
const boardNetInputs={labels:'boardNetLabels',status:'boardNetStatus',summary:'boardNetSummary',hiddenEdges:'boardNetHiddenEdges'};
function openBoardNetText(){if(current!=='solids'||s().section)return;
 for(const [key,id] of Object.entries(boardNetInputs))$(id).checked=key==='labels'?s().labels&&(s().fold!==100||s().foldedLabels!=='off'):s()[key];
 $('boardNetColours').value=s().colourMode;
 $('boardNetTextDialog').showModal();
}
$('board-net-text').onclick=openBoardNetText;
for(const [key,id] of Object.entries(boardNetInputs))$(id).onchange=e=>{
 if(current!=='solids')return;s()[key]=e.target.checked;
 if(key==='hiddenEdges')$('solid-hidden-edges')?.setAttribute('aria-pressed',String(s().hiddenEdges));
 if(key==='labels'&&e.target.checked&&s().foldedLabels==='off')s().foldedLabels='visible';
 draw();
};
$('boardNetColours').onchange=e=>{if(current==='solids'){s().colourMode=e.target.value;draw()}};
function flatNetExplanation(){$('boardNoNetDialog').showModal()}
$('boardNoNetDone').onclick=()=>$('boardNoNetDialog').close();
$('boardNetDone').onclick=()=>$('boardNetTextDialog').close();
for(const [k,m] of Object.entries(meta)){const b=document.createElement('button');b.dataset.key=k;b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${m[3]}</svg><span>${m[0]}</span>`;b.onclick=()=>select(k);$('nav').append(b)}$('reset').onclick=()=>{state[current]=structuredClone(defaults[current]);select(current)};$('reveal').onclick=()=>{reveal=!reveal;draw()};$('space').onclick=()=>{space=!space;$('stage').classList.toggle('full',!space);$('space').textContent='Working space: '+(space?'on':'off');$('space').setAttribute('aria-pressed',space)};function present(on){document.body.classList.toggle('present',on);if(!on){document.body.classList.remove('board-controls-open');$('board-manip-controls').setAttribute('aria-expanded','false')} $('exit').hidden=!on;draw()}
$('board-manip-controls').onclick=()=>{$('board-manip-controls').setAttribute('aria-expanded',String(document.body.classList.toggle('board-controls-open')))};for(const [id,delta] of [['board-prev',-1],['board-next',1]])$(id).onclick=()=>{if(current==='cuboidLayers')s().filled=clamp(s().filled+delta,0,s().layers);else if(current==='tankGraph')s().elapsed=clamp(s().elapsed+delta*10,0,100);else s().step=clamp(s().step+delta,0,2);reveal=false;buildControls();syncSolidModeTabs();draw()};$('board-section').onclick=()=>{s().section=!s().section;buildControls();syncSolidModeTabs();draw()};$('board-fold').onclick=()=>{
 const button=$('board-fold'),q=s(),start=q.fold,end=start===100?0:100,begin=performance.now();
 if(!EmmyNets.canUnfold(q)){flatNetExplanation();return}
 if(EmmyNets.curved(q)||matchMedia('(prefers-reduced-motion: reduce)').matches){q.fold=end;buildControls();draw();return}
 button.disabled=true;
 function frame(now){
  if(current!=='solids'||s()!==q){button.disabled=false;return}
  const t=Math.min(1,(now-begin)/700);
  q.fold=t===1?end:start+(end-start)*(t*t*(3-2*t));draw();
  if(t<1)requestAnimationFrame(frame);else{button.disabled=false;buildControls()}
 }
 requestAnimationFrame(frame)
}; $('present').onclick=()=>present(true);$('exit').onclick=()=>present(false);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('boardNetTextDialog').open&&!$('boardNoNetDialog').open)present(false)});const requestedTool=new URLSearchParams(location.search).get('tool');if(requestedTool&&Object.hasOwn(meta,requestedTool))current=requestedTool;select(current);

async function visualPNG(){let url;try{const copy=svg.cloneNode(true);copy.setAttribute('xmlns','http://www.w3.org/2000/svg');copy.setAttribute('width','1600');copy.setAttribute('height','1000');const style=document.createElementNS('http://www.w3.org/2000/svg','style');style.textContent='.mathtext{font-family:system-ui,sans-serif;font-weight:650;fill:#30283d;paint-order:stroke;stroke:white;stroke-width:4px;stroke-linejoin:round}';copy.prepend(style);url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml'}));const im=new Image();im.src=url;await im.decode();const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=1000;const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,1600,1000);ctx.drawImage(im,0,0,1600,1000);return canvas.toDataURL('image/png')}finally{if(url)URL.revokeObjectURL(url)}}
$('snapshot').onclick=async()=>{try{const a=document.createElement('a');a.href=await visualPNG();a.download='Emmy-'+current+'.png';a.click()}catch(e){alert('Could not download this diagram. Try a screenshot instead.')}};
const linkParams=new URLSearchParams(location.search),token=linkParams.get('channel');
let afterVisual=linkParams.get('insert')==='after',slideNumber=linkParams.get('slide');
let channel=null,pending=null,probe=null,usableVisual=false,visualNotice='';
const visualMessage=t=>{$('visualStatus').textContent=t};
function visualID(){return globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);}
function refreshVisualAction(){
 // draw() also runs during startup, before the message bridge is initialised.
 const button=$('addVisual');
 button.textContent=current==='solids'&&!s().section?'Add live net to slide':'Add to slide';
 button.title='Insert a diagram. 3D nets can be inserted as interactive or static visuals.';
}
function showVisualTarget(){
 const button=$('addVisual'),net=current==='solids'&&!s().section;
 button.textContent=afterVisual?(net?'Add live net on a new slide':'Add on a new slide'):
  (net?'Add live net to slide':'Add to slide')+(slideNumber?' '+slideNumber:'');
 $('addStatic').textContent=afterVisual?'Add static image on a new slide':'Add static image';
 button.disabled=!usableVisual||!!pending;$('addStatic').disabled=button.disabled;
}
const prepareVisualAction=draw;
draw=function(){prepareVisualAction();showVisualTarget();};
function unavailableVisual(reason){
 usableVisual=false;visualNotice='';showVisualTarget();visualMessage(reason);
}
function probeVisual(refresh=false){
 if(!channel||pending)return;
 if(refresh){usableVisual=false;showVisualTarget();visualMessage('Checking the lesson tab…');}
 if(probe)return;
 const id=visualID(),timer=setTimeout(()=>{
  probe=null;
  if(!pending)unavailableVisual('The lesson tab did not respond. Return to the lesson and reopen the visualisers, or download the diagram.');
 },5000);
 probe={id,timer};channel.postMessage({type:'probe',id});
}
if(token&&/^[a-zA-Z0-9-]{10,100}$/.test(token)&&'BroadcastChannel' in window){
 channel=new BroadcastChannel('emmy-visual-'+token);
 channel.onmessage=e=>{
  const d=e.data;
  if(d?.type==='status'&&d.id===probe?.id){
   clearTimeout(probe.timer);probe=null;
   if(d.reason){if(!pending)unavailableVisual(d.reason);return;}
   usableVisual=true;afterVisual=!!d.after;slideNumber=d.number?String(d.number):null;showVisualTarget();
   if(!pending)visualMessage(visualNotice||d.description||'Ready to add a visual.');
   return;
  }
  if(!pending||d?.type!=='ack'||d.id!==pending.id)return;
  clearTimeout(pending.timer);pending=null;
  if(d.error){if(!d.retryable)unavailableVisual(d.error);else{visualNotice='';showVisualTarget();visualMessage(d.error);}return;}
  visualNotice=d.after?'Added as slide '+d.slide+' after '+d.label+'. Activity questions are still editable.':
   'Added to slide '+d.slide+'.';
  showVisualTarget();visualMessage(visualNotice);
 };
 visualMessage('Connecting to the lesson…');probeVisual();
 for(const event of ['focus','pageshow'])window.addEventListener(event,()=>probeVisual(true));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)probeVisual(true);});
 setInterval(()=>{if(!document.hidden)probeVisual();},8000);
 window.addEventListener('pagehide',e=>{if(e.persisted)return;channel.postMessage({type:'bye',id:visualID()});channel.close();});
}else unavailableVisual('Open the visualisers from your lesson to add a diagram, or use Download diagram.');
showVisualTarget();
async function sendVisual(live=false){
 if(!channel||!usableVisual||pending)return;
 const id=visualID(),title=meta[current][0],request={id,timer:null};
 pending=request;visualNotice='';showVisualTarget();visualMessage('Preparing diagram…');
 try{
  const net=live&&current==='solids'&&!s().section?EmmyNets.clean(s()):null;
  const src=net?await EmmyNets.png(net):await visualPNG();
  const packet={type:'visual',id,src,net,title};
  function giveUp(){
   if(pending!==request)return;pending=null;
   unavailableVisual('Could not confirm insertion. Check the lesson before trying again, or download the diagram.');
  }
  request.timer=setTimeout(()=>{
   if(pending!==request)return;
   // Retry once with the same id, so a late acknowledgement cannot duplicate the slide.
   request.timer=setTimeout(giveUp,5000);
   try{channel.postMessage(packet);}catch{clearTimeout(request.timer);giveUp();}
  },5000);
  channel.postMessage(packet);
 }catch{
  if(pending!==request)return;
  clearTimeout(request.timer);pending=null;showVisualTarget();visualMessage('Could not prepare the diagram. Try Download diagram.');
 }
}
$('addVisual').onclick=()=>sendVisual(current==='solids'&&!s().section);
$('addStatic').onclick=()=>sendVisual(false);
