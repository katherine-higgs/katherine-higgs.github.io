'use strict';

// Three classroom manipulatives. The registry is the only interface to Visualise.
function registerStructureManipulatives(register){
 const colours={positive:'#d8cdf5',negative:'#f7d2da',teal:'#c3e6de',gold:'#ffe5a5',white:'#fff'};
 const ink='#30283d';
 const btn=(caption,action)=>{
  const b=document.createElement('button');
  b.type='button';b.textContent=caption;b.addEventListener('click',action);controls.append(b);
  return b;
 };
 const box=(x,y,w,h,fill,stroke='#d4c8e4',extra={})=>add('rect',{x,y,width:w,height:h,rx:9,fill,stroke,'stroke-width':1.5,...extra});
 const plain=(n)=>String(n).replace('-','−');
 const term=(n,isX=false)=>isX?(n===1?'x':n===-1?'−x':n===0?'0':plain(n)+'x'):plain(n);
 const expression=(a,b)=>a===0?plain(b):term(a,true)+(b===0?'':b>0?' + '+b:' − '+Math.abs(b));
 const signColour=n=>n>0?colours.positive:colours.negative;
 const emphasize=(el)=>{el.setAttribute('font-weight','700');return el};
 const keyButton=(x,y,w,h,label,state,run)=>{
  const g=add('g',{tabindex:0,role:'button','aria-pressed':String(state),'aria-label':label,'data-tile-control':label,style:'cursor:pointer'});
  g.append(box(x,y,w,h,state?colours.teal:'#f6f2fa')); // Move shape to its focusable group.
  text(x+w/2,y+h/2,label,19,ink,{},g).setAttribute('pointer-events','none');
  const activate=()=>{run(); [...svg.querySelectorAll('[data-tile-control]')].find(x=>x.getAttribute('data-tile-control')===label)?.focus()};
  g.addEventListener('click',activate);
  g.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();activate()}});
  g.addEventListener('focus',()=>g.firstChild.setAttribute('stroke','#30283d'));
  g.addEventListener('blur',()=>g.firstChild.setAttribute('stroke','#d4c8e4'));
  return g;
 };

 function factorControls(){
  const f=field('Outside multiplier','factor',{min:-4,max:4});
  f.addEventListener('change',()=>{s().selected=-1;s().flipped=false;draw()});
  field('Constant inside the bracket','constant',{min:-5,max:5});
  toggle('Show tile labels','tileLabels');
  const flip=btn('Flip tile signs',()=>{s().flipped=!s().flipped;draw()});
  flip.id='flip-algebra-tiles';
  btn('Show all groups',()=>{s().selected=-1;draw()});
  btn('Signs example: −2(x − 3)',()=>{
   const q=s();q.factor=-2;q.constant=-3;q.selected=-1;q.flipped=false;
   for(const k of ['factor','constant'])document.getElementById('field-'+k).value=q[k];
   draw();
  });
 }
 function tileMark(x,y,w,h,n,label,shown){
  box(x,y,w,h,signColour(n),n<0?'#a43e58':'#6748a0');
  if(shown)emphasize(text(x+w/2,y+h/2,label,w<34?16:22,ink));
 }
 function factorDraw(){
  const q=s(),k=q.factor,b=q.constant,n=Math.abs(k),sign=k<0&&!(q.flipped||reveal)?1:Math.sign(k),show=q.tileLabels;
  const flip=document.getElementById('flip-algebra-tiles');
  if(flip){flip.hidden=k>=0;flip.textContent=q.flipped?'Show original signs':'Flip tile signs';flip.setAttribute('aria-pressed',String(q.flipped));}
  const question=term(k)+'('+expression(1,b)+')';
  emphasize(text(400,49,question,52,ink));
  const kText=k===0?'Zero groups means no tiles.':k<0?(sign<0?'A negative multiplier reverses every tile’s sign.':'Start with the bracket tiles. Flip each sign before adding the groups.'):'Build equal groups of the bracket.';
  text(400,100,kText,22,ink);
  if(n){
   const cellW=167,gap=12,x0=(800-(n*cellW+(n-1)*gap))/2;
   for(let i=0;i<n;i++){
    const x=x0+i*(cellW+gap),chosen=q.selected===i;
    box(x,145,cellW,226,chosen?'#eef9f6':'#faf7fd',chosen?'#22796d':'#d9cde9');
    text(x+cellW/2,172,'Group '+(i+1),22,ink);
    tileMark(x+18,211,57,112,sign,term(sign,true),show);
    for(let j=0;j<Math.abs(b);j++)tileMark(x+88+(j%2)*34,217+Math.floor(j/2)*36,28,28,sign*Math.sign(b),term(sign*Math.sign(b)),show);
    keyButton(x+10,329,cellW-20,34,'Group '+(i+1),chosen,()=>{q.selected=chosen?-1:i;draw()});
   }
  }else{
   box(155,151,490,224,'#faf7fd');
   emphasize(text(400,255,'No groups',34,ink));
  }
  const d=q.selected>=0&&q.selected<n?'Group '+(q.selected+1)+' shows '+expression(sign,sign*b)+'.':'Predict the x-tiles and the units separately.';
  text(400,416,d,24,ink);
  if(reveal)emphasize(text(400,462,question+' = '+expression(k,k*b),31,ink));
  answer(question+' = '+expression(k,k*b));
 }
 register({
  key:'signedAlgebraTiles',category:'Algebra',title:'Algebra tiles: expand brackets',
  description:'Make equal groups of x-tiles and unit tiles. Try a negative multiplier to see both signs flip.',
  hint:'Select a group to isolate its contribution. Ask why the multiplier must act on both terms before revealing the expansion.',
  icon:'<path d="M3 3h7v18H3zM14 3h7v7h-7zM14 14h7v7h-7z"/>',
  defaults:{factor:3,constant:2,tileLabels:true,selected:-1,flipped:false},controls:factorControls,draw:factorDraw
 });

 const presets={'3x + 2 = 14':[3,2,0,14],'4x − 6 = 10':[4,-6,0,10],'3x + 1 = x + 9':[3,1,1,9],'2x + 5 = 1':[2,5,0,1]};
 function resetEq(key){
  const q=s();q.start=key;q.eq=presets[key].slice();q.history=[];q.message='Choose an operation to apply to both sides.';
 }
 function changeEq(kind,value=0){
  const q=s(),cur=q.eq,next=cur.slice();
  if(kind==='ones'){next[1]+=value;next[3]+=value}
  if(kind==='xs'){next[0]+=value;next[2]+=value}
  if(kind==='divide'){
   if(!Number.isInteger(value)||value<2||cur.some(n=>n%value!==0)){
    q.message='Choose a divisor of every tile count. This model keeps whole tiles.';draw();return;
   }
   for(let i=0;i<4;i++)next[i]=cur[i]/value;
  }
  if(next.some(n=>Math.abs(n)>36)){q.message='This example has too many tiles to display. Try undo or reset.';draw();return}
  q.history.push(cur);q.eq=next;
  const signedLabel=value<0?'Subtract '+Math.abs(value):'Add '+value;
  q.message=(kind==='divide'?'Divide every term by '+value:signedLabel+(kind==='xs'?' x-tile'+(Math.abs(value)===1?'':'s'):''))+' on both sides.';
  draw();
 }
 function balanceControls(){
  const q=s(),preset=field('Starting equation','start',Object.keys(presets));
  preset.addEventListener('change',()=>{resetEq(preset.value);draw()});
  field('Number of tiles','amount',{min:1,max:12});
  btn('＋ units on both sides',()=>changeEq('ones',q.amount));
  btn('− units on both sides',()=>changeEq('ones',-q.amount));
  btn('＋ x-tiles on both sides',()=>changeEq('xs',q.amount));
  btn('− x-tiles on both sides',()=>changeEq('xs',-q.amount));
  field('Divide by','divisor',{min:2,max:12});
  btn('Divide both sides',()=>changeEq('divide',q.divisor));
  btn('Undo step',()=>{if(q.history.length){q.eq=q.history.pop();q.message='Undid the last step.';draw()}});
  btn('Reset equation',()=>{resetEq(q.start);draw()});
 }
 function tray(x,y,a,b){
  box(x,y,258,146,'#f8f5fb');
  // Individual signed tiles stay readable in a six-by-six grid; above that use an honest labelled stack.
  const values=[...Array(Math.abs(a)).fill([Math.sign(a),true]),...Array(Math.abs(b)).fill([Math.sign(b),false])];
  if(values.length>24){
   if(a){box(x+26,y+36,91,74,signColour(a),a<0?'#a43e58':'#6748a0');text(x+71,y+73,term(a,true),27,ink)}
   if(b){box(x+138,y+36,91,74,signColour(b),b<0?'#a43e58':'#6748a0');text(x+183,y+73,plain(b),27,ink)}
   return;
  }
  if(!values.length){text(x+129,y+73,'No tiles',21,ink);return}
  values.forEach(([n,k],i)=>tileMark(x+16+(i%6)*39,y+13+Math.floor(i/6)*32,k?35:27,26,n,term(n,k),true));
 }
 function balanceDraw(){
  const q=s(),[a,b,c,d]=q.eq,solution=(d-b)/(a-c);
  emphasize(text(400,60,expression(a,b)+' = '+expression(c,d),50,ink));
  text(400,111,'The equation stays balanced when you do the same to both sides.',22,ink);
  tray(88,152,a,b);tray(454,152,c,d);
  line(70,317,730,317,'#55406d',7);
  path('M382 371 L400 320 L418 371 Z',{fill:colours.gold,stroke:'#55406d','stroke-width':3});
  line(147,298,147,317,'#55406d',4);line(291,298,291,317,'#55406d',4);
  line(513,298,513,317,'#55406d',4);line(657,298,657,317,'#55406d',4);
  text(400,412,q.message,21,ink);
  if(reveal)emphasize(text(400,459,'x = '+fmt(solution),30,ink));
  answer('Solution: x = '+fmt(solution)+'. The same value balances the starting equation.');
 }
 register({
  key:'equationBalance',category:'Algebra',title:'Equation balance',
  description:'Add, subtract or divide on both sides and watch how the signed tiles change. Undo any step.',
  hint:'Predict the next step first. Use the two-sided example to discuss why subtracting an x-tile from both sides works. Signed tiles represent algebra, not negative physical weights.',
  icon:'<path d="M3 8h18M12 8l-3 9h6zM5 8v5m14-5v5M2 13h6m8 0h6"/>',
  defaults:{start:'3x + 2 = 14',eq:[3,2,0,14],amount:2,divisor:3,history:[],message:'Choose an operation to apply to both sides.'},controls:balanceControls,draw:balanceDraw
 });

 const rad=Math.PI/180;
 function cyPoint(theta,r=153){return [400+r*Math.cos(theta*rad),248-r*Math.sin(theta*rad)]}
 function pin(x,y,name,fill,labelX,labelY){
  dot(x,y,9,fill);emphasize(text(labelX,labelY,name,24,ink));
 }
 function circleControls(){
  field('Centre angle (°)','central',{type:'range',min:28,max:180});
  field('Move C around the circle','sweep',{type:'range',min:0,max:100});
  toggle('Show radii','radii');
  btn('Set a diameter',()=>{
   s().central=180;document.getElementById('field-central').value=180;draw();
  });
 }
 function circleDraw(){
  const q=s(),m=q.central,left=270-m/2,right=270+m/2,start=right+10,end=left+360-10,arcAngle=start+(end-start)*(q.sweep/100);
  const A=cyPoint(left),Bp=cyPoint(right),C=cyPoint(arcAngle),O=[400,248];
  add('circle',{cx:O[0],cy:O[1],r:153,fill:'#faf7fd',stroke:'#6d568a','stroke-width':3});
  const onArc=(theta,r)=>cyPoint(theta,r).join(' ');
  path('M '+A.join(' ')+' A 153 153 0 0 0 '+Bp.join(' '),{stroke:'#22796d','stroke-width':8});
  path('M '+A.join(' ')+' L '+C.join(' ')+' L '+Bp.join(' '),{stroke:'#6748a0','stroke-width':4});
  if(q.radii){
   line(O[0],O[1],A[0],A[1],'#22796d',3);
   line(O[0],O[1],Bp[0],Bp[1],'#22796d',3);
   path('M '+onArc(left,42)+' A 42 42 0 0 0 '+onArc(right,42),{stroke:'#22796d','stroke-width':3});
   text(400,315,m+'°',22,'#195e54');
  }
  if(reveal){
   const p=(D)=>{let dx=D[0]-C[0],dy=D[1]-C[1],l=Math.hypot(dx,dy);return [C[0]+dx*32/l,C[1]+dy*32/l]};
   const u=p(A),v=p(Bp);
   if(m===180){
    path('M '+u.join(' ')+' L '+[u[0]+v[0]-C[0],u[1]+v[1]-C[1]].join(' ')+' L '+v.join(' '),{stroke:'#6748a0','stroke-width':3});
   }else{
    const cross=(u[0]-C[0])*(v[1]-C[1])-(u[1]-C[1])*(v[0]-C[0]);
    path('M '+u.join(' ')+' A 32 32 0 0 '+(cross>=0?1:0)+' '+v.join(' '),{stroke:'#6748a0','stroke-width':3});
   }
  }
  const outward=(theta,n)=>cyPoint(theta,n);
  const labelA=outward(left,178),labelB=outward(right,178),labelC=outward(arcAngle,178);
  pin(...A,'A','#22796d',...labelA);
  pin(...Bp,'B','#22796d',...labelB);
  pin(...C,'C','#6748a0',...labelC);
  if(q.radii)pin(...O,'O','#22796d',414,228);
  text(400,454,reveal?'∠ACB = '+fmt(m/2)+'°  •  centre angle = '+m+'°':'Move C. What changes, and what stays the same?',25,ink);
  answer(m===180?'AB is a diameter. The angle at C is 90° anywhere on the other semicircle.':'Angles on the same highlighted arc: ∠AOB = '+m+'°, so ∠ACB = '+fmt(m/2)+'° wherever C is on the other arc.');
 }
 register({
  key:'circleAngleLab',category:'Geometry & measure',title:'Circle theorem: angles on an arc',
  description:'Slide a point around a circle without changing its intercepted arc, or turn the chord into a diameter.',
  hint:'Move C without moving A or B. Predict its angle from the fixed arc, then reveal. Set a diameter to explore the right angle in a semicircle.',
  icon:'<path d="M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM5 15l7-10 7 10z"/>',
  defaults:{central:106,sweep:50,radii:true},controls:circleControls,draw:circleDraw
 });
}
