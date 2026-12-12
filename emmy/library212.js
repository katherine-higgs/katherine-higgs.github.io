/* Emmy 2.1.2 — one mathematical library, two workflows. */
'use strict';
const compoundKeys212=Object.keys(compoundPresets);
// Keep compound shapes as their own family, so the simple-area shape conversion
// control cannot silently turn a compound shape into a different question.
const prompts212={sector:'Find the area of the sector in terms of π. Round the coefficient to 4 decimal places if necessary.',cuboid:'Calculate the volume of the cuboid.',cylinder:'Calculate the volume of the cylinder.',cone:'Calculate the volume of the cone.',sphere:'Calculate the volume of the sphere.',prism:'Calculate the volume of the triangular prism.',righttriangle:'Find the hypotenuse. Give your answer to 4 decimal places if necessary.',angle:'Find the other angle on the straight line.',bar:'Find the total frequency.',pie:'Find the total frequency.',histogram:'Find the total frequency.',boxplot:'Find the interquartile range.',cumulative:'Find the total frequency.',frequency:'Find the total frequency.',venn:'Find the total number of elements.',tree:'Find P(A and B).',primevenn:'Find the HCF and LCM.',linear:'Find the gradient of the line.',barwhole:'Find the total.',barcompare:'Find the difference.',barequal:'Find the total.',fraction:'What fraction of the bar is shaded?'};
// Some diagram renderers expose the result as a label; leave them as visual
// resources rather than pretending to offer a diagnostic question.
const visualKeys212=Object.keys(shapeDefaults).filter(k=>!areaFamily.includes(k)&&!compoundKeys212.includes(k));
const seed212=a2Seed,topic212=a2Topic,question212=a2Question;
a2Seed=function(topic){if(topic.startsWith('compound:')||topic.startsWith('figure:')){const shape=topic.split(':')[1];if(!Object.hasOwn(shapeDefaults,shape))throw Error('Unknown figure.');return {kind:'diagram',shape,params:clone(shapeDefaults[shape]),rotation:0,unit:'cm',library212:topic,showSeams:false,question:isCompound(shape)?'Calculate the area of the compound shape.':prompts212[shape]||'Use the diagram.'};}return seed212(topic)};
a2Topic=function(e){return e.library212||topic212(e)};
a2Question=function(e){const q=question212(e);if(e.kind==='rule'&&q.shape&&devQuestion(e).customAnswer)q.customAnswer=true;if(e.library212){if(isCompound(e.shape)){q.showSeams=e.showSeams===true;q.steps=e.scaffold?.trim()||'Split into familiar shapes, or subtract a cut-out.';q.showSteps=!!e.scaffold;}else if(!prompts212[e.shape]){q.answer=e.answerOverride?.trim()||'';q.customAnswer=true;}}return q};
// Preserve a named generator when developing an unedited slide whose requested
// quantity differs from the diagram's default (e.g. surface area vs volume).
const devSource212=devSource;
devSource=function(s,d){
 if(d){
  const b=s.blocks.find(x=>x.panel===d.panel&&x.kind==='text'&&!x.answerOnly&&x.developSpec?.kind==='rule');
  if(b)try{
   const spec=b.developSpec, q=devQuestion(spec);
   if(q.customAnswer&&q.shape===d.shape){
    if(b.text!==q.question||!s.blocks.some(x=>x.panel===d.panel&&x.answerOnly&&x.text==='Answer: '+q.answer)||!Object.entries(q.params).every(([k,v])=>d.params[k]===v)||(d.unit||'cm')!=='cm')return null;
    return {...clone(spec),rotation:rotationOf(d)};
   }
  }catch{}
 }
 return devSource212(s,d);
};
const gen212=a2Generated;a2Generated=function(type,qs,a,compare=false){const s=gen212(type,qs,a,compare);qs.forEach((q,i)=>{if(isCompound(q.shape)){const d=s.blocks.find(b=>b.panel===i&&b.kind==='diagram');if(d)d.showSeams=q.showSeams===true}});return s};
const random212=random201;random201=function(e){
 if(!e.library212)return random212(e);
 let old;try{old=a2Question(e)}catch{return null}
 let fields;try{fields=devFields(e).filter(f=>Number.isFinite(f.value)&&f.key!=='offset')}catch{return null}
 for(let round=0;round<12;round++)for(let j=0;j<fields.length;j++){
  const f=fields[(j+round)%fields.length],v=f.value,base=Number.isInteger(v)?1:Math.max(.1,Math.abs(v)*.1);
  for(const factor of [1,-1,2,-2,3,-3,5,-5,.5,-.5]){
   const n=clone(e),next=Number((v+base*factor).toPrecision(10));
   if(Number.isInteger(v)&&!Number.isInteger(next))continue;
   try{devSet(n,f.key,next);const q=a2Question(n);if(q.answer&&q.answer!=='Check answer manually'&&(q.answer!==old.answer||q.question!==old.question))return n}catch{}
  }
 }
 return null;
};
const added212=[...compoundKeys212.map(k=>['compound:'+k,'Compound area · '+compoundPresets[k].label]),...visualKeys212.map(k=>['figure:'+k,(prompts212[k]?'Diagram question · ':'Visual · ')+shapeLabels[k]])];
a2Topics.push(...added212);
const groups212=[...EmmyTopicNav.groups,'Write my own'];
function category212(key,label){
 if(key==='custom2')return 'Write my own';
 if(key.startsWith('compound:')||key.startsWith('area:'))return 'Geometry and measures';
 if(key.startsWith('figure:')){
  const f=key.split(':')[1];
  if(['bar','pie','histogram','boxplot','cumulative','frequency','scatter','stem','stemleaf'].includes(f))return 'Statistics';
  if(['venn','tree'].includes(f))return 'Probability';
  if(f==='linear'||f==='coordinate')return 'Algebra';
  if(f.startsWith('bar'))return 'Ratio and proportion';
  if(f==='fraction'||f==='primevenn')return 'Number';
  return 'Geometry and measures';
 }
 const match=variationCatalogue.find(r=>r.label.toLowerCase()===label.toLowerCase());
 const known={Number:'Number',Algebra:'Algebra','Ratio & proportion':'Ratio and proportion','Ratio and proportion':'Ratio and proportion',Geometry:'Geometry and measures','Geometry & measures':'Geometry and measures','Geometry and measures':'Geometry and measures',Probability:'Probability',Statistics:'Statistics','Statistics & probability':/probab|relative frequency|expected frequency/.test(label.toLowerCase())?'Probability':'Statistics'};
 if(match&&known[match.group])return known[match.group];
 const s=label.toLowerCase();
 if(/relative frequency|expected frequency|complementary events|probability|venn(?!.*prime)|tree diagram|two-set/.test(s)&&!/prime.factor/.test(s))return 'Probability';
 if(/frequency|histogram|box plot|scatter|pie chart|bar chart|mean|median|mode|sampling|statistics|quartile/.test(s))return 'Statistics';
 if(/percent|ratio|proportion|speed|density|pressure|exchange|scale factor|bar model|unit conversion|best buy/.test(s))return 'Ratio and proportion';
 if(/area|perimeter|volume|angle|circle|triangle|trapez|cuboid|prism|sphere|cone|cylinder|sector|pythag|trigon|bearing|transform|similar|congruen|construction|length|arc|surface|vectors/.test(s))return 'Geometry and measures';
 if(/equation|algebra|bracket|factoris|expression|sequence|gradient|graph|function|inequalit|simultaneous|quadratic|linear|substitut|formula|collect like terms|nth term|coordinate/.test(s))return 'Algebra';
 return 'Number';
}
function entries212(){return a2Topics.map(([key,raw])=>{
 const label=raw.replace(/^(?:Diagram question|Visual) · /,'');
 const kind=key==='custom2'?'Custom':key.startsWith('figure:')?raw.startsWith('Visual ·')?'Visual only':'Diagram':key.startsWith('compound:')||key.startsWith('area:')?'Diagram':'Question';
 return {key,label,kind,group:category212(key,label),words:(key.startsWith('compound:')?'compound shape area geometry composite ':'')+kind};
});}
let recent212=[],favourites212=[];try{favourites212=JSON.parse(localStorage.getItem('emmy-favourites212')||'[]');if(!Array.isArray(favourites212))favourites212=[]}catch{};try{recent212=JSON.parse(localStorage.getItem('emmy-recent212')||'[]');if(!Array.isArray(recent212))recent212=[]}catch{}
function remember212(k){recent212=[k,...recent212.filter(x=>x!==k)].slice(0,8);try{localStorage.setItem('emmy-recent212',JSON.stringify(recent212))}catch{}}
function preview212(key){try{const e=a2Seed(key),q=a2Question(e);if(q.shape){const v=figureView({...q,showSeams:false});return `<svg viewBox="${v.view}" aria-hidden="true">${v.raw}</svg>`}if(q.image)return `<img src="${esc(q.image)}" alt="">`;return `<span class="library-example212">${esc(q.question).slice(0,130)}</span>`}catch{return '<span class="library-example212">Write or paste a question</span>'}}
function mountPicker212(host,onChoose,{value='',initial=''}={}){
 host.className='library212';
 host.innerHTML=`<label class="library-searchlabel212">Find a maths question <input class="library-search212" type="search" aria-label="Search maths questions" placeholder="Try fractions, cuboid or best buys"></label><div class="library-groups212" role="group" aria-label="Question collections"></div><div class="library-results212"></div><p class="muted library-count212" aria-live="polite"></p>`;
 const search=host.querySelector('input'),groups=host.querySelector('.library-groups212'),results=host.querySelector('.library-results212'),count=host.querySelector('.library-count212');
 const entries=entries212(),keys=['Topics','Favourites','Recent','Write my own'];let category=entries.find(x=>x.key===value)?.group||'Topics';
 search.value=initial;
 const tile=x=>`<div class="library-tile212"><button type="button" class="library-item212" data-key="${esc(x.key)}" aria-pressed="${x.key===value}"><small class="library-kind212">${esc(x.kind)}</small><strong>${esc(x.label)}</strong>${preview212(x.key)}</button><button type="button" class="library-star212" data-fav="${esc(x.key)}" aria-label="${favourites212.includes(x.key)?'Remove favourite':'Favourite'}: ${esc(x.label)}" aria-pressed="${favourites212.includes(x.key)}">${favourites212.includes(x.key)?'★':'☆'}</button></div>`;
 function render(focus){
  const q=search.value.trim(),searching=!!q;
  groups.innerHTML=keys.map(g=>`<button type="button" data-group="${esc(g)}" aria-pressed="${!searching&&(g===category||g==='Topics'&&EmmyTopicNav.groups.includes(category))}">${esc(g)}</button>`).join('');
  if(!searching&&category==='Topics'){
   results.innerHTML=`<div class="library-topicgrid212">${EmmyTopicNav.groups.map(group=>{
    const n=entries.filter(x=>x.group===group).length;
    return `<button type="button" data-topic="${esc(group)}"><strong>${esc(group)}</strong><small>${n} resources</small><span aria-hidden="true">›</span></button>`;
   }).join('')}</div>`;count.textContent='Browse by topic or search across the whole library.';
  }else{
   const list=entries.filter(x=>searching?EmmyTopicNav.matches(x,q):category==='Recent'?recent212.includes(x.key):category==='Favourites'?favourites212.includes(x.key):x.group===category);
   list.sort(category==='Recent'&&!searching?(a,b)=>recent212.indexOf(a.key)-recent212.indexOf(b.key):EmmyTopicNav.sort);
   const back=!searching&&EmmyTopicNav.groups.includes(category)?`<div class="library-topichead212"><button type="button" data-topic="Topics">‹ All topics</button><strong>${esc(category)}</strong></div>`:'';
   const arranged=searching?groups212.map(g=>[g,list.filter(x=>x.group===g)]).filter(([,xs])=>xs.length):[[category,list]];
   results.innerHTML=back+(list.length?arranged.map(([g,xs])=>`<section class="library-resultgroup212" aria-label="${esc(g)}">${searching?`<h3>${esc(g)}</h3>`:''}<div class="library-cards212">${xs.map(tile).join('')}</div></section>`).join(''):`<p class="muted library-empty212">${searching?'No matches. Try a shorter search or another name for the topic.':category==='Favourites'?'Use the star on a question to save it here.':'Questions you choose will appear here.'}</p>`);
   count.textContent=`${list.length} ${list.length===1?'resource':'resources'}`;
  }
  results.scrollTop=0;
  if(focus==='results')(results.querySelector('button')||search).focus();
  else if(focus==='groups')groups.querySelector('[aria-pressed=true]')?.focus();
  else if(focus)([...results.querySelectorAll('[data-fav]')].find(b=>b.dataset.fav===focus)||groups.querySelector('[aria-pressed=true]')||search).focus();
 }
 groups.onclick=e=>{const b=e.target.closest('[data-group]');if(!b)return;category=b.dataset.group;search.value='';render('groups')};
 results.onclick=e=>{const change=e.target.closest('[data-topic]'),choice=e.target.closest('[data-key]'),star=e.target.closest('[data-fav]');if(change){category=change.dataset.topic;search.value='';render('results');return}if(choice){remember212(choice.dataset.key);onChoose(choice.dataset.key);return}if(!star)return;const k=star.dataset.fav,scroll=results.scrollTop;favourites212=favourites212.includes(k)?favourites212.filter(x=>x!==k):[...favourites212,k];try{localStorage.setItem('emmy-favourites212',JSON.stringify(favourites212))}catch{}render(k);results.scrollTop=scroll;};
 search.oninput=()=>render();search.onkeydown=e=>{if(e.key==='Enter'&&search.value.trim()){e.preventDefault();results.querySelector('[data-key]')?.focus()}};
 render();search.focus();
}
function openPicker212(onChoose,options={}){dialog('Choose a question','<div id="libraryPicker212"></div><div class="dialog-actions"><button id="cancelLibrary212">Cancel</button></div>');$('cancelLibrary212').onclick=closeDialog;mountPicker212($('libraryPicker212'),key=>{closeDialog();onChoose(key)},options)}
function enhanceSelect212(sel){if(!sel||sel.dataset.libraryEnhanced212)return;sel.dataset.libraryEnhanced212='1';sel.hidden=true;const btn=document.createElement('button');btn.type='button';btn.className='library-trigger212';btn.textContent=sel.value==='custom2'?'＋ Choose a question':`Change question · ${sel.selectedOptions[0]?.textContent||'Choose'}`;sel.after(btn);btn.onclick=()=>{if(btn.nextElementSibling?.classList.contains('library212')){btn.nextElementSibling.remove();return}const host=document.createElement('div');btn.after(host);mountPicker212(host,key=>{sel.value=key;host.remove();btn.textContent=sel.selectedOptions[0]?.textContent||'Choose a question';sel.dispatchEvent(new Event('change',{bubbles:true}));},{value:sel.value})};}
// All existing dialogs continue to own their state. The picker only changes
// their original select, preserving validation and cancellation behaviour.
new MutationObserver(()=>{for(const id of ['c21topic','a2Topic']){const sel=$(id);if(sel&&$('dialog').open)enhanceSelect212(sel)}}).observe($('dialogBody'),{childList:true,subtree:true});
const render212=renderAuthor2;renderAuthor2=function(){render212();if(!authorMode2||mode)return;for(const card of $('authorView').querySelectorAll('[data-inline-q]')){const st=lesson.stages.find(x=>x.id===card.closest('[data-inline-stage]')?.dataset.inlineStage),i=Number(card.dataset.inlineQ);if(!st||!a2IsEditable(st))continue;const e=st.activity2.examples[i];const old=card.querySelector('[data-inline-topic]');if(old)old.closest('label').hidden=true;const btn=document.createElement('button');btn.type='button';btn.className='library-trigger212';btn.textContent=e.kind==='custom2'&&!e.prompt?'＋ Choose a question':'Change question';btn.onclick=()=>openPicker212(key=>{if((e.image||e.prompt?.trim()&&e.kind==='custom2')&&!confirm('Replace this question?'))return;update201(st,i,(d,a)=>{a.examples[i]=a2Seed(key);if(key==='custom2'){a.examples[i].prompt=st.starter211?'':'Write your question here.'}if(st.starter211)a.examples[i].starterSlot211=true})},{value:a2Topic(e)});card.querySelector('.inline-maths').before(btn);if(isCompound(e.shape)){const l=document.createElement('label');l.className='inline-check';l.innerHTML=`<input type="checkbox" ${e.showSeams?'checked':''}> Show decomposition lines`;l.querySelector('input').onchange=ev=>update201(st,i,d=>d.showSeams=ev.target.checked);btn.after(l)}}};
// Slides is a presentation-first workspace using the original canvas.
// Compound-area hinge templates: four distinct numerical choices with specific errors.
diagnosticRecipes.compound_l=['Geometry · Compound area (L-shape)',n=>{const a=12+n,b=9,c=5,d=4;return makeDiagnosticQuestion('Calculate the area of the L-shape.',`${a*b-c*d} cm²`,'Subtract the rectangular cut-out from the outer rectangle.',[[`${a*b} cm²`,'Counts the missing rectangle as part of the shape.'],[`${c*d} cm²`,'Calculates only the cut-out area.'],[`${a*b+c*d} cm²`,'Adds the cut-out rather than subtracting.']],'compound_l',{a,b,c,d})}];
diagnosticRecipes.compound_t=['Geometry · Compound area (T-shape)',n=>{const a=12+n,b=3,c=4,d=7;return makeDiagnosticQuestion('Calculate the area of the T-shape.',`${a*b+c*d} cm²`,'Add the areas of the two non-overlapping rectangles.',[[`${a*b} cm²`,'Only calculates the top rectangle.'],[`${c*d} cm²`,'Only calculates the stem.'],[`${a*(b+d)} cm²`,'Uses the bounding rectangle rather than the actual shape.']],'compound_t',{a,b,c,d})}];
const diagSlide212=diagnosticSlide;diagnosticSlide=function(q,timer){const s=diagSlide212(q,timer);for(const b of s.blocks)if(b.kind==='diagram'&&isCompound(b.shape))b.showSeams=false;return s};
const hinge212=addHinge21;addHinge21=function(st,role='Hinge'){hinge212(st,role);if(role!=='Prerequisite'){const e=lesson.stages.find(x=>x.chunk21?.id===st.chunk21?.id&&x.activity2)?.activity2.examples[0];if(e&&['compound_l','compound_t'].includes(e.shape)&&$('dqRecipe')){$('dqRecipe').value=e.shape;$('dqLoad').click()}}};
const view212=a2View;a2View=function(){view212();document.body.classList.toggle('slides212',!authorMode2);$('classicEditor2').textContent=authorMode2?'Slides':'Planner';$('classicEditor2').title=authorMode2?'Open the freeform slide editor':'Return to the teaching planner';$('addSlide').textContent='＋ Add slide';if(!authorMode2)renderList();};
const list212=renderList;renderList=function(){
 list212();
 const rail=$('slideList'),count=lesson.slides.length;
 rail.style.setProperty('--rail-label-size',Math.max(9,14-Math.max(0,count-4)*.45)+'px');
 rail.style.setProperty('--stage-label-width',Math.max(44,104-Math.max(0,count-4)*3.5)+'px');
 rail.dataset.slideCount=String(count);
 if(!authorMode2)rail.querySelectorAll('.stage-heading').forEach(x=>x.remove());
};
function insertSlide212(s,name){if(lesson.slides.length>=200)return toast('Lesson limit is 200 slides');const st=makeStage(name||TYPES[s.type]||'Slide');s.stageId=st.id;lesson.stages.push(st);lesson.slides.splice(current+1,0,s);current++;selected=null;panel=0;renderAll();changed()}
$('addSlide').onclick=()=>{dialog('Add slide',`<p class="muted">Start blank, or use a slide layout. The new slide joins the current section.</p><div class="layout-grid"><button data-add-type="blank"><img src="${esc(safeSrc(lesson.templates.blank)||defaultBg('blank'))}" alt="">Blank slide</button>${Object.entries(TYPES).filter(([k])=>k!=='blank').map(([k,v])=>`<button data-add-type="${k}"><img src="${esc(safeSrc(lesson.templates[k])||defaultBg(k))}" alt="">${v}</button>`).join('')}</div><div class="dialog-actions"><button id="addSlideMore">Question sequences & activities…</button></div>`);for(const el of $('dialogBody').querySelectorAll('[data-add-type]'))el.onclick=()=>{if(lesson.slides.length>=200)return toast('Lesson limit is 200 slides');const s=slide(el.dataset.addType);s.autoArrange=true;s.stageId=active()?.stageId;lesson.slides.splice(current+1,0,s);current++;selected=null;panel=0;closeDialog();renderAll();changed()};$('addSlideMore').onclick=()=>{closeDialog();openAddMenu()}};
if($('newStage')){$('newStage').textContent='＋ Add slide';$('newStage').onclick=()=>$('addSlide').click()}
const bar212=document.createElement('div');bar212.className='slides-tools212';for(const [label,id] of [['Text','addText'],['Σ Maths','addMath'],['Diagram','addDiagram'],['Paste screenshot','paste'],['Image','upload'],['Link','addLink']]){const b=document.createElement('button');b.textContent=label;b.onclick=()=>$(id).click();bar212.append(b)}const qbtn=document.createElement('button');qbtn.textContent='＋ Question';qbtn.className='primary';let qDest212='current';const pickQuestion212=()=>openPicker212(key=>{try{const e=a2Seed(key);if(key==='custom2')e.prompt='Write your question here.';const q=a2Question(e),source=a2Generated('blank',[q],{type:'custom',notes:'',timer:0}),target=active();if(!target)return;if(qDest212==='new'){insertSlide212(source,'Question');toast('Question added on a new slide');return} /* Even an empty slide remains the same slide: append the question blocks to it. */const targetAreas=areas(target.type),targetPanel=Math.max(0,Math.min(panel,targetAreas.length-1)),area=targetAreas[targetPanel]||targetAreas[0],sourceArea=areas('blank')[0],existing=target.blocks.filter(b=>b.panel===targetPanel),bottom=existing.length?Math.max(...existing.map(b=>b.y+b.h)):area.y+8,startY=Math.max(area.y+8,bottom+12),available=area.y+area.h-startY-4,sourceTop=Math.min(...source.blocks.map(b=>b.y)),sourceBottom=Math.max(...source.blocks.map(b=>b.y+b.h)),sourceHeight=Math.max(1,sourceBottom-sourceTop),scale=Math.min(area.w/sourceArea.w,available/sourceHeight,1);if(available<110||scale<.55)return toast('There is not enough room on this slide for another full question. Choose New slide, or clear some space first.');const placed=source.blocks.map(b=>({...b,panel:targetPanel,x:Math.round(area.x+(b.x-sourceArea.x)*scale),y:Math.round(startY+(b.y-sourceTop)*scale),w:Math.max(12,Math.round(b.w*scale)),h:Math.max(12,Math.round(b.h*scale)),font:Math.max(16,Math.round((b.font||30)*scale))}));target.blocks.push(...placed);target.autoArrange=false;selected=null;renderAll();changed();toast('Question added to the current slide.');}catch(err){toast(err.message)}});qbtn.onclick=()=>{dialog('Add a question',`<p class="muted">Where should the question go?</p><div class="add-menu"><button id="qDestCurrent"><strong>This slide</strong><small>Add the question to the slide you are on</small></button><button id="qDestNew"><strong>New slide</strong><small>Start a fresh slide for the question</small></button></div>`);$('qDestCurrent').onclick=()=>{qDest212='current';closeDialog();pickQuestion212()};$('qDestNew').onclick=()=>{qDest212='new';closeDialog();pickQuestion212()}};
/* The main Question button already lives in the question toolbar. Keep this detached trigger only for compatibility. */document.querySelector('.workspace-top').after(bar212);
// Direct route from the existing Slides question button, too.
$('quickSequenceTop').onclick=()=>qbtn.click();
a2View();renderAll();
