'use strict';
// A read-only teacher reference, separate from Spot mistake and Diagnostic question.
const misconceptionGuide=(()=>{
 const display=s=>escapeGuide(String(s??'')).replaceAll('\n','<br>');
 const escapeGuide=s=>esc(s);
 const curated={
  compoundinterest:{clue:/\bcompound\s+(?:interest|growth|decay)\b/,example:'£500 earns 5% compound interest per year for 2 years. Find the final balance.',answer:'£551.25',ideas:[
   ['Adds the same cash amount every year','£550','What balance is the second year’s 5% calculated on?'],
   ['Applies the multiplier only once','£525','Where is the end of year one, and where is the end of year two?'],
   ['Reports only the interest earned','£51.25','Is the question asking for the amount added or the final balance?']]},
  trapezium:{clue:/\b(?:area\b[^.!?]{0,45}\btrapezium|trapezium\b[^.!?]{0,45}\barea)\b/,example:'The parallel sides are 6 cm and 12 cm. The perpendicular height is 4 cm; a sloping side is 5 cm. Find the area.',answer:'36 cm²',ideas:[
   ['Uses the sloping side as the height','45 cm²','Which segment measures the distance between the parallel sides at right angles?'],
   ['Does not halve the sum of the parallel sides','72 cm²','What would two copies make when you rotate and join them?'],
   ['Uses only the longer parallel side','48 cm²','Where has the shorter parallel side entered your calculation?']]},
  triangle:{clue:/\barea\b[^.!?]{0,35}\btriangle\b/,example:'A triangle has base 8 cm, perpendicular height 3 cm and a sloping side of 5 cm. Find its area.',answer:'12 cm²',ideas:[
   ['Uses the sloping side as the height','20 cm²','Which length meets this base at 90°?'],
   ['Uses the area of the whole enclosing parallelogram','24 cm²','How many copies of this triangle would make that parallelogram?'],
   ['Adds base and height instead of multiplying','11 cm²','What rectangular area do those two dimensions give before you halve?']]},
  parallelogram:{label:'Geometry · Area of a parallelogram',clue:/\barea\b[^.!?]{0,40}\bparallelogram\b/,example:'A parallelogram has base 8 cm, perpendicular height 3 cm and sloping side 5 cm. Find its area.',answer:'24 cm²',ideas:[
   ['Uses the sloping edge as the height','40 cm²','If we move the left triangle to the right, how tall is the new rectangle?'],
   ['Halves the answer as if finding triangle area','12 cm²','What fraction of the rearranged rectangle does the parallelogram cover?'],
   ['Finds the perimeter instead','26 cm','Is this counting a boundary or covering a surface? What units would you expect?']]},
  rectangle:{label:'Geometry · Area of a rectangle',clue:/\barea\b[^.!?]{0,36}\brectangle\b/,example:'A rectangle is 8 cm long and 3 cm wide. Find its area.',answer:'24 cm²',ideas:[
   ['Finds perimeter instead of area','22 cm','Would you count units around the edge or square units inside?'],
   ['Adds the dimensions','11 cm²','If you drew 3 rows, how many squares would each row contain?']]},
  expand:{clue:/\bexpand\b|\bsingle\s+brackets?\b/,example:'Expand 3(x + 4).',answer:'3x + 12',ideas:[
   ['Multiplies the variable term only','3x + 4','Which terms are inside the bracket? What is three lots of each?'],
   ['Adds the outside number to the constant','3x + 7','What does 3(4) mean on its own?'],
   ['Loses a negative when distributing','For −3(x − 4): −3x − 12','What is the sign of the product −3 × −4?']]},
  reversepercent:{clue:/\breverse percent|\boriginal (?:price|amount|value)\b/,example:'After a 20% increase a price is £96. Find the original price.',answer:'£80',ideas:[
   ['Subtracts 20% of the new value','£76.80','Is £96 the 100% starting value or the 120% ending value?'],
   ['Increases the value a second time','£115.20','Which direction are we moving on the bar model?'],
   ['Finds the increase using the final amount','£19.20','What quantity does the question actually ask you to find?']]},
  circle:{clue:/\barea\b[^.!?]{0,35}\bcircle\b/,example:'A circle has diameter 10 cm. Find the area in terms of π.',answer:'25π cm²',ideas:[
   ['Uses diameter as radius','100π cm²','Can you draw the radius before choosing the number to square?'],
   ['Finds circumference','10π cm','Does the calculation measure around the boundary or cover the inside?'],
   ['Does not square the radius','5π cm²','Where do the two factors of 5 in r² come from?']]}
 };
 const strong={
  negative:/\bexpand\b\s*(?:[-−]\s*\d+|a negative bracket)|\bnegative (?:single )?bracket\b/,
  expanddouble:/\bexpand\b[^.!?]{0,30}\)\s*\(|\b(?:double|two) brackets\b/,
  cuboidsurface:/\bsurface\s+area\b[^.!?]{0,35}\bcuboid\b/,
  volume:/\bvolume\b[^.!?]{0,35}\bcuboid\b/,
  arclength:/\barc length\b/,sectorarea:/\barea\b[^.!?]{0,36}\bsector\b/,
  pythshort:/\bpythagoras\b[^.!?]{0,25}\bshorter\b/,pythagoras:/\bpythagoras\b|\bfind\b[^.!?]{0,20}\bhypotenuse\b/,
  ratio:/\bshar(?:e|ing)\b[^.!?]{0,45}\bratio\b/,ratioequiv:/\bequivalent ratios?\b/,
  standard:/\bstandard form\b/,surds:/\bsurds?\b/,weightedmean:/\bmean from frequency\b/,
  density:/\bfrequency density\b/,gradient:/\bgradient\b[^.!?]{0,45}\bpoints\b/,intercept:/\by.intercept\b/,
  inequalities:/\blinear inequalities\b|\bsolve\b[^.!?]{0,38}[<>≤≥]/,
  equations:/\bsolve linear equations?\b|\btwo.step equations?\b/,
  percent:/\bpercentage increase\b|\bincrease\b[^.!?]{0,35}\bby\s+\d+(?:\.\d+)?\s*%/,
  percentchange:/\bpercentage change\b/,angleline:/\bangles? on a straight line\b/,polygon:/\binterior angles?\b[^.!?]{0,40}\bpolygons?\b/
 };
 const probes={
  negative:'Which two signed factors make the constant term?',expanddouble:'Can you mark all four products before simplifying?',
  fractiondiff:'Are the parts the same size before you add them?',fractionmult:'How could you draw one fraction of the other?',
  equations:'Can you substitute your value back into the original equation?',inequalities:'Which value can you test on either side of your boundary?',
  cuboidsurface:'Can you mark the two faces of each size on a net?',volume:'What is being counted: squares on a face, or cubes filling the solid?',
  arclength:'Can you trace the curved part you need and say what fraction of the full circle it is?',
  sectorarea:'What fraction of the circle’s area does this angle sweep out?',
  angleline:'Which angles together make the straight line?',pythagoras:'Can you point to the hypotenuse before you choose whether to add or subtract squares?',
  pythshort:'Can you point to the known hypotenuse and identify the missing shorter side?',
  collect:'Which two terms are alike, and what makes them alike?',ratio:'How many equal parts are there in the whole?',
  standard:'Is your first factor at least 1 and less than 10?',gradient:'What are the vertical and horizontal changes separately?'
 };
 const topics=Object.fromEntries(Object.entries(diagnosticRecipes).map(([id,[label]])=>[id,label]));
 for(const [id,v] of Object.entries(curated))if(v.label)topics[id]=v.label;
 const entries=Object.entries(topics).sort((a,b)=>a[1].localeCompare(b[1],'en-GB'));
 const exact={'area:rectangle':'rectangle','area:circle':'circle','area:triangle':'triangle','area:parallelogram':'parallelogram','area:trapezium':'trapezium','Compound interest':'compoundinterest','Reverse percentages':'reversepercent','Solve linear equations':'equations','Linear inequalities':'inequalities'};
 function matches(topic,prompt,recipe){
  if(topics[recipe])return [recipe];
  if(exact[topic])return [exact[topic]];
  const text=[topic,prompt].filter(Boolean).join('\n').toLowerCase();
  if(!text.trim())return [];
  const normal=s=>String(s).toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  const label=entries.find(([,v])=>normal(v.split(' · ')[1])===normal(topic));
  if(label)return [label[0]];
  const found=[...new Set([...Object.entries(curated).filter(([,x])=>x.clue.test(text)).map(([k])=>k),...Object.entries(strong).filter(([,x])=>x.test(text)).map(([k])=>k)])];
  return found.filter(k=>!(k==='expand'&&(found.includes('negative')||found.includes('expanddouble'))||k==='pythagoras'&&found.includes('pythshort')||k==='percent'&&found.includes('reversepercent')));
 }
 function content(id){
  if(curated[id])return curated[id];
  if(!topics[id])return null;
  const q=diagnosticData(id,0);
  const p=q.params||{};
  const dimensions=({
   cuboid:()=>`Dimensions: ${p.a} cm × ${p.b} cm × ${p.c} cm. `,
   righttriangle:()=>`Right-angled triangle with shorter sides ${p.a} cm and ${p.b} cm. `,
   sector:()=>`Sector with radius ${p.a} cm and central angle ${p.b}°. `
  })[q.shape];
  return {example:(dimensions?dimensions():'')+q.question,answer:q.options.find(o=>o.correct).text,ideas:q.options.filter(o=>!o.correct&&o.reason).map(o=>[o.reason,o.text,'']),check:probes[id]||'Ask the pupil to show the step that led to their answer, then check their reasoning with a different example.'};
 }
 function open({topic='',prompt='',recipe='',diagnostic=null}={}){
  if(mode)return;
  const proposed=matches(topic,prompt,recipe);
  const reasons=(diagnostic?.options||[]).flatMap((o,i)=>!o.correct&&o.reason?[[String.fromCharCode(65+i),o]]:[]);
  dialog('Potential misconceptions',`<div class="mis-guide"><p class="muted">Teacher reference only. Opening this guide never changes your question, notes or slides. A wrong answer is a clue, not proof of how a pupil reasoned.</p>
  ${prompt?`<div class="mis-context"><strong>Current question</strong><div>${display(String(prompt).slice(0,450))}</div></div>`:''}
  ${reasons.length?`<details open class="mis-context"><summary>Reasons already attached to this diagnostic</summary><ul>${reasons.map(([letter,o])=>`<li><strong>${letter} · ${display(String(o.text))}</strong> ${esc(o.reason)}</li>`).join('')}</ul></details>`:''}
  <label class="mis-topic">Maths focus <select id="misGuideTopic"><option value="">Choose a topic…</option>${entries.map(([id,title])=>`<option value="${id}">${esc(title)}</option>`).join('')}</select></label>
  <p id="misGuideHint" class="muted"></p><div id="misGuideResults" aria-live="polite"></div>
  <div class="dialog-actions"><button type="button" id="misGuideDone">Done</button></div></div>`);
  const select=$('misGuideTopic'),results=$('misGuideResults'),hint=$('misGuideHint');
  if(proposed.length===1)select.value=proposed[0];
  hint.textContent=proposed.length===1?'Suggested focus. Change it if your question targets something else.':proposed.length>1?'More than one focus could fit: '+proposed.map(k=>topics[k].split(' · ').at(-1)).join(', ')+'. Pick the one you want to check.':'Choose the skill you want to check. Screenshots and ambiguous wording aren’t interpreted automatically.';
  function render(){
   const info=content(select.value);
   results.innerHTML=!info?'':`<div class="mis-context"><strong>Separate example from the bank</strong><div>${display(info.example)}</div><small>Correct answer for this example: ${display(info.answer)}</small></div><ol class="mis-ideas">${info.ideas.map(([idea,wrong,check])=>`<li><strong>${esc(idea)}</strong><div><span>Example wrong answer:</span> ${display(wrong)}</div>${check?`<div><span>Ask:</span> ${esc(check)}</div>`:''}</li>`).join('')}</ol>${info.check?`<p><strong>Follow-up:</strong> ${esc(info.check)}</p>`:''}`;
  }
  select.addEventListener('change',render);$('misGuideDone').onclick=()=>$('dialog').close();render();
 }
 function question(example,draft){
  if(!example)return open();
  let q={};
  try{q=a2Question(example)}catch{}
  open({topic:a2Topic(example),prompt:draft||q.question||example.prompt||example.latex||'',recipe:example.recipe||''});
 }
 function slide(){
  const s=active(),b=chosen(),d=s?.diagnostic;
  const blocks=(s?.blocks||[]).filter(x=>x.kind==='text'&&!x.answerOnly&&x.text);
  const prompt=d?.question||(b?.kind==='text'&&!b.answerOnly?b.text:blocks.length===1?blocks[0].text:'');
  open({prompt,diagnostic:d});
 }
 return {open,question,slide,matches,content,topics};
})();
$('misconceptionGuideBtn').addEventListener('click',()=>misconceptionGuide.slide());
