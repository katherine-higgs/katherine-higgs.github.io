/* Emmy planner refinement: named teaching chunks, one Add to chunk workflow,
   and a reliably visible slide-content toolbar in Slides mode. */
'use strict';
(()=>{
  const byId=id=>document.getElementById(id);
  const escText=s=>String(s??'');
  function openChunkAddMenu(host,g,kept){
    // Original buttons were detached (not discarded) when the row was
    // replaced, so their handlers still work from here.
    const roleButtons=kept?.roleButtons||[...host.querySelectorAll('[data-p3-add-role]')];
    const other=kept?.other||host.querySelector('[data-p3-other]');
    const pair=kept?.pair||host.querySelector('[data-p3-add-pair]');
    const combine=kept?.combine||host.querySelector('[data-p3-convert-pair]');
    const options=[
      ['＋ Pair · We do / You do','Another pair in this same chunk',()=>pair?.click()],
      ...(combine?[['＋ Combine We do + You do','Combine We do and the first You do into one pair slide',()=>combine.click()]]:[]),
      ['Blank slide','A clean slide inside this teaching chunk',()=>insertBlankIntoChunk(g)],
      ['I do · Worked example','Model a method or worked solution',()=>roleButtons.find(b=>b.dataset.p3AddRole==='I do')?.click()],
      ['We do · Guided practice','Work through examples together',()=>roleButtons.find(b=>b.dataset.p3AddRole==='We do')?.click()],
      ['You do · Independent practice','Give pupils questions to try',()=>roleButtons.find(b=>b.dataset.p3AddRole==='You do')?.click()],
      ['Exposition · Explain a concept','A plain section for explaining, with text, maths or diagrams',()=>{other?.click();[...document.querySelectorAll('#dialogBody [data-p3-pick]')].find(b=>b.textContent.trim().startsWith('Exposition'))?.click()}],
      ['Other activity','Diagnostics, hinge questions, visualisations and more',()=>other?.click()]
    ];
    dialog('Add to chunk',`<div class="add-menu">${options.map((o,i)=>`<button data-chunk-add="${i}"><strong>${o[0]}</strong><small>${o[1]}</small><span>›</span></button>`).join('')}</div>`);
    for(const b of document.querySelectorAll('#dialogBody [data-chunk-add]'))b.onclick=()=>{const action=options[Number(b.dataset.chunkAdd)]?.[2];closeDialog();if(action)action()};
  }
  function insertBlankIntoChunk(g){
    const first=g.stages[0],meta=first?.chunk21;if(!meta)return;
    if(lesson.slides.length>=200)return toast('Lesson limit is 200 slides.');
    const st=makeStage('Blank slide');st.chunk21={...clone(meta),role:'Blank slide'};
    const s=slide('blank');s.autoArrange=false;s.stageId=st.id;s.activityLabel2='Blank slide';
    const last=g.stages.at(-1),stageAt=lesson.stages.indexOf(last)+1;
    const slideAt=lesson.slides.findLastIndex(x=>x.stageId===last.id)+1;
    lesson.stages.splice(stageAt,0,st);lesson.slides.splice(slideAt,0,s);current=slideAt;selected=null;panel=0;
    renderAll();changed();
  }
  function enhancePlanner(){
    if(!document.body.classList.contains('planner3'))return;
    const view=byId('authorView');if(!view)return;
    for(const host of view.querySelectorAll('[data-p3-group]')){
      const id=host.dataset.p3Group;const first=lesson?.stages?.find(s=>(s.chunk21?.id||s.id)===id);const g=lesson?.stages?(()=>{const stages=lesson.stages.filter(s=>s.chunk21?.id===id);return stages.length?{id,chunk:true,stages}:null})():null;
      if(!g||host.dataset.chunkRefined==='1')continue;
      host.dataset.chunkRefined='1';
      const head=host.querySelector('.p3-headtext');
      if(head&&g.chunk){
        // The editable field is the chunk name; remove the old static heading
        // so the name is never displayed twice.
        head.querySelector(':scope > strong')?.remove();
        const name=document.createElement('label');name.className='p3-chunk-name-field';name.textContent='Chunk name';
        const input=document.createElement('input');input.type='text';input.value=first.chunk21.name||'Teaching chunk';input.setAttribute('aria-label','Teaching chunk name');input.dataset.p3ChunkName='';name.append(input);head.prepend(name);
        input.onchange=()=>{const value=input.value.trim()||'Teaching chunk';g.stages.forEach(s=>{if(s.chunk21)s.chunk21.name=value});changed()};
        const intention=host.querySelector('[data-p3-title]');if(intention){const label=document.createElement('label');label.className='p3-learning-intention-label';label.textContent='Learning intention';intention.parentNode.insertBefore(label,intention);label.append(intention)}
        const addrow=host.querySelector('.p3-activity-buttons');if(addrow){const kept={pair:host.querySelector('[data-p3-add-pair]'),combine:host.querySelector('[data-p3-convert-pair]'),roleButtons:[...addrow.querySelectorAll('[data-p3-add-role]')],other:addrow.querySelector('[data-p3-other]')};const stash=document.createElement('div');stash.hidden=true;stash.setAttribute('aria-hidden','true');for(const b of [kept.pair,kept.combine,...kept.roleButtons,kept.other])if(b){b.hidden=true;b.tabIndex=-1;stash.append(b)}host.append(stash);const add=document.createElement('button');add.className='primary';add.type='button';add.textContent='＋ Add to chunk';add.setAttribute('aria-label','Add content to this teaching chunk');add.onclick=()=>openChunkAddMenu(host,g,kept);addrow.replaceChildren(add);}
      }
    }
  }
  // Planner rendering is dynamic; enhance after each render without replacing its data engine.
  const baseRender=renderAuthor2;
  renderAuthor2=function(...args){const result=baseRender.apply(this,args);enhancePlanner();return result};
  // Toolbar visibility is managed by authoring-tools.js only. Keeping it out
  // of this planner enhancement avoids competing a2View wrappers and delayed
  // hidden-attribute updates.
  enhancePlanner();
})();
