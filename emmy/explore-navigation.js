/* Browse teaching visuals by topic. Search also exposes individual proofs. */
'use strict';
(()=>{
 const nav=$('nav'),input=$('visualSearch'),browse=$('visualBrowse'),status=$('visualSearchStatus');
 const small=matchMedia('(max-width:850px)');
 if (small.matches) browse.open=false;
 small.addEventListener('change',e=>{browse.open=!e.matches});
 const geom='Geometry and measures',alg='Algebra',num='Number',ratio='Ratio & proportion',data='Statistics & probability';
 const catalogue={
  area:[geom,'Areas of 2D shapes','trapezium triangle parallelogram circle sector perimeter rectangle'],
  angles:[geom,'Angle facts','straight line around point triangle'],
  line:[num,'Number line','directed signed negatives integers'],
  fractions:[num,'Fraction wall','equivalent fractions percentage decimals'],
  graphs:[alg,'Linear & quadratic graphs','gradient y intercept coefficients parabola'],
  functionMachine:[alg,'Function machines','input output operation function machine inverse'],
  xyTable:[alg,'x/y tables','input output values table linear rule gradient intercept'],
  coordinate:[alg,'Coordinate geometry','plot straight lines axes coordinates gradient y intercept'],
  rideHeight:[alg,'Can you ride?','rollercoaster minimum height restriction metre height pass threshold'],
  inequalityBalance:[alg,'Inequality balance','tilted balance scale add remove blocks preserve inequality relationship'],
  transforms:[alg,'Graph transformations','reflection translation stretch movement'],
  solids:[geom,'3D shapes & nets','cross section surface area cube prism pyramid'],
  cuboidLayers:[geom,'Cuboid volume: unit cubes','length width height layers count cm3'],
  sectorMeasures:[geom,'Arc length & sector area','circumference circle measure'],
  tankGraph:[geom,'Stepped tank: depth–time graph','water fill capacity rate piecewise depth time graph']
 };
 const visibleProofs=proofIdeas.map(label=>({key:'proofs',proof:label,label,group:label==='Sum of odd numbers'?num:geom,words:'proof derive visual demonstration',icon:meta.proofs[3]}));
 const entries=[...Object.entries(meta).filter(([key])=>key!=='proofs').map(([key,m])=>{
   const spec=manipulativeSpecs[key],groupName={'Geometry & measure':geom,'Number':num,'Algebra':alg,'Ratio & proportion':ratio,'Statistics & probability':data};
   const [group,label,words]=catalogue[key]||[groupName[spec?.category]||geom,m[0],spec?[spec.description,spec.hint,spec.keywords||'','manipulative model'].join(' '):''];
   return {key,label,words,group,icon:m[3],model:!!spec};
 }),...visibleProofs];
 const order=[num,alg,ratio,geom,data];
 const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const active=x=>x.key===current&&(!x.proof||x.proof===s().proof);
 function identify(){
  const item=entries.find(active);
  if(item)$('title').textContent=item.label;
  for(const b of nav.querySelectorAll('[data-entry]')){
   const on=active(entries[+b.dataset.entry]);
   b.classList.toggle('active',on);
   if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
  }
 }
 function render(){
  const query=input.value.trim();
  const list=entries.filter(x=>EmmyTopicNav.matches(x,query));
  nav.innerHTML=list.length?order.map(group=>{
   const matches=list.filter(x=>x.group===group);
   if(!matches.length)return '';
   return `<section aria-label="${safe(group)}"><h2>${safe(group)}</h2>${matches.map(x=>`<button type="button" data-key="${safe(x.key)}" data-entry="${entries.indexOf(x)}"><svg viewBox="0 0 24 24" aria-hidden="true">${x.icon}</svg><span>${safe(x.label)}${x.proof?'<small>Visual proof</small>':x.model?'<small>Manipulative</small>':''}</span></button>`).join('')}</section>`;
  }).join(''):'<p class="visual-empty">No matches. Try a shorter search.</p>';
  status.textContent=query?`${list.length} ${list.length===1?'match':'matches'}`:'';
  identify();
 }
 const originalSelect=select;
 select=function(key){originalSelect(key);identify()};
 nav.onclick=e=>{
  const b=e.target.closest('[data-entry]');
  if(!b)return;
  const item=entries[+b.dataset.entry];
  if(item.proof && item.proof!==state.proofs.proof){state.proofs.proof=item.proof;state.proofs.step=0}
  select(item.key);
  if(small.matches){browse.open=false;browse.querySelector('summary').focus()}
 };
 const oldReset=$('reset').onclick;
 $('reset').onclick=()=>{
  if(current==='proofs'){const name=s().proof;state.proofs=structuredClone(defaults.proofs);state.proofs.proof=name;select('proofs');}
  else oldReset();
 };
 input.addEventListener('input',render);
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();nav.querySelector('button')?.focus()}});
 controls.addEventListener('change',e=>{if(e.target.id==='field-proof')identify()});
 render();
})();
