/* Emmy 2.0.5 — lightweight spoken mathematics and discussion scaffolds. */
'use strict';
const literacyCompile205=a2CompileReady;
a2CompileReady=function(a){
 if(a.type==='notation'){
  if(!Array.isArray(a.examples)||!a.examples.length||a.examples.length>100)throw Error('Use 1–100 expressions.');
  return a.examples.map(e=>{
   const s=slide('blank');s.activity2Generated=true;s.activityLabel2='Read notation';s.autoArrange=false;s.notes=a.notes||'';s.timer=0;
   const area=areas(s.type)[0],x=area.x+15,w=area.w-30;
   s.blocks.push(block('image',{panel:0,x,y:76,w:56,h:56,src:choralIcon204,choralIcon204:true}));
   s.blocks.push(block('text',{panel:0,x:x+72,y:75,w:w-72,h:75,font:40,text:'Read notation',bold:true,color:'#62458a'}));
   if(e.latexMode&&embeddedImage(e.mathSrc))s.blocks.push(block('math',{panel:0,x,y:160,w,h:150,src:e.mathSrc,latex:e.notation||''}));
   else s.blocks.push(block('text',{panel:0,x,y:160,w,h:150,font:72,text:String(e.notation||'Enter notation.'),align:'center'}));
   if(String(e.reading||'').trim())s.blocks.push(block('text',{panel:0,x,y:340,w,h:152,font:40,text:String(e.reading),answerOnly:e.recall===true}));
   return s;
  });
 }
 const slides=literacyCompile205(a);
 const stem=a.type==='talk'?String(a.sentenceStem||'').trim():'';
 if(!stem)return slides;
 for(const s of slides){
  // Reserve a full-width footer, preserving the question layout and its hidden answers.
  for(const b of s.blocks){const top=s.type==='pair'?(s.activityPrompt2?91:48):55;const f=(397-top)/(510-top);b.y=top+(b.y-top)*f;b.h*=f;if(b.kind==='diagram'||b.kind==='image'||b.kind==='math'){const oldW=b.w;b.w*=f;b.x+=(oldW-b.w)/2;} }
  s.blocks.push(block('text',{panel:0,x:42,y:410,w:876,h:28,font:20,bold:true,color:'#62458a',text:'Sentence stem',stem205:true}));
  s.blocks.push(block('text',{panel:0,x:42,y:442,w:s.type==='pair'?876:Math.min(876,areas(s.type)[0].w-14),h:66,font:30,text:stem}));
 }
 return slides;
};
const literacyTitle205=a2Title;a2Title=function(a){return a.type==='notation'?(a.name?.trim()||String(a.examples[0]?.notation||'Read notation').slice(0,80)):literacyTitle205(a)};
const notationSeed205=()=>({kind:'custom2',prompt:'Read notation',notation:'3(x + 4)',reading:'Three multiplied by the sum of x and four.',recall:false,latexMode:false});
const literacyCreate205=create201;create201=function(type,example=null){if(type!=='notation')return literacyCreate205(type,example);const a={type,name:'',notes:'',minutes:0,timer:0,format:'single',instruction:'',examples:[notationSeed205()]};try{a2Commit(a,a2CompileReady(a))}catch(err){toast(err.message);insertAfter201=null}};
const literacyCard205=card201;card201=function(st,e,i){if(st.activity2.type!=='notation')return literacyCard205(st,e,i);return `<article class="inline-question vocab-card202" data-inline-q="${i}"><div class="inline-q-head"><button class="inline-preview-q" data-notation-action="preview">Expression ${i+1} ↗</button><div class="row"><button data-notation-action="up" ${i===0?'disabled':''} aria-label="Move earlier">↑</button><button data-notation-action="down" ${i===st.activity2.examples.length-1?'disabled':''} aria-label="Move later">↓</button><button data-notation-action="remove" ${st.activity2.examples.length===1?'disabled':''} aria-label="Remove expression">×</button></div></div><div class="notation-preview205">${e.latexMode&&embeddedImage(e.mathSrc)?`<img src="${esc(e.mathSrc)}" alt="${esc(e.notation||'Notation')}">`:esc(e.notation||'')}</div><label>Mathematical notation<input data-notation-text value="${esc(e.notation||'')}" placeholder="e.g. x² + 4"></label><label class="inline-check"><input type="checkbox" data-notation-latex ${e.latexMode?'checked':''}> Typeset as LaTeX</label><label>How to read it aloud<textarea rows="2" data-notation-reading>${esc(e.reading||'')}</textarea></label><label class="inline-check"><input type="checkbox" data-notation-recall ${e.recall?'checked':''}> Hide reading until Answers</label><button data-notation-action="add">＋ Add expression</button></article>`};
const literacyBind205=bindCard201;bindCard201=function(host,st,i){if(st.activity2.type!=='notation')return literacyBind205(host,st,i);const txt=host.querySelector('[data-notation-text]'),latex=host.querySelector('[data-notation-latex]'),reading=host.querySelector('[data-notation-reading]'),recall=host.querySelector('[data-notation-recall]');let busy=false;
 const refresh=()=>{const e=st.activity2.examples[i],p=host.querySelector('.notation-preview205');p.replaceChildren();if(e.latexMode&&embeddedImage(e.mathSrc)){const img=document.createElement('img');img.src=e.mathSrc;img.alt=e.notation;p.append(img)}else p.textContent=e.notation||''};
 const changeNotation=async()=>{if(busy)return;busy=true;txt.disabled=latex.disabled=true;const value=txt.value,mode=latex.checked;try{const src=mode?(await webEquation(value)).src:'';if(!update201(st,i,d=>{d.notation=value;d.latexMode=mode;d.mathSrc=src},false))throw Error('Could not update notation.');refresh()}catch(err){toast(err.message);txt.value=st.activity2.examples[i].notation||'';latex.checked=!!st.activity2.examples[i].latexMode}finally{busy=false;txt.disabled=latex.disabled=false}};
 txt.onchange=latex.onchange=changeNotation;reading.onchange=()=>{if(!update201(st,i,d=>d.reading=reading.value,false))reading.value=st.activity2.examples[i].reading||''};recall.onchange=()=>{if(!update201(st,i,d=>d.recall=recall.checked,false))recall.checked=!!st.activity2.examples[i].recall};
 for(const b of host.querySelectorAll('[data-notation-action]'))b.onclick=()=>{if(busy)return;const act=b.dataset.notationAction;if(act==='preview'){current=lesson.slides.indexOf(stageSlides(st)[i]);renderAuthor2();return}update201(st,i,(d,a)=>{if(act==='add'){if(a.examples.length>=100)throw Error('Limit is 100 expressions');a.examples.splice(i+1,0,notationSeed205())}else if(act==='remove'&&a.examples.length>1)a.examples.splice(i,1);else if(act==='up'||act==='down'){const j=i+(act==='up'?-1:1);if(j>=0&&j<a.examples.length)[a.examples[i],a.examples[j]]=[a.examples[j],a.examples[i]]}})};
};
const literacyRender205=renderAuthor2;renderAuthor2=function(){literacyRender205();if(!authorMode2)return;for(const host of $('authorView').querySelectorAll('[data-inline-stage]')){const st=lesson.stages.find(s=>s.id===host.dataset.inlineStage);if(!st||!a2IsEditable(st))continue;const a=st.activity2,footer=host.querySelector('.inline-footer');if(!footer)continue;if(a.type==='notation'){const edit=host.querySelector('[data-a2-edit]');if(edit)edit.hidden=true;footer.innerHTML='<p class="muted">One slide per expression. Read it together, or hide the spoken wording for recall.</p>';}else if(a.type==='talk'){const label=document.createElement('label');label.className='sentence-stem205';label.textContent='Sentence stem (optional)';const el=document.createElement('textarea');el.rows=2;el.placeholder='I think … because …';el.value=a.sentenceStem||'';label.append(el);footer.append(label);el.onchange=()=>{if(!inlineCommit201(st,{...clone(st.activity2),sentenceStem:el.value},false))el.value=st.activity2.sentenceStem||''};}}};
renderAuthor2();
