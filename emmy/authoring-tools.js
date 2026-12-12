/* Single owner for the original slide-authoring toolbar visibility. */
'use strict';
(()=>{
  const tools=document.getElementById('advancedTools');
  if(!tools) return;
  // Preserve the legacy question trigger migration performed by slides-fit.js.
  const legacyBar=document.querySelector('.slides-tools212');
  const legacyQuestion=legacyBar?.querySelector('.primary');
  const questionGroup=tools.querySelector('[aria-label=\"Question tools\"]');
  const questionLabel=questionGroup?.querySelector('span');
  if(legacyQuestion&&questionLabel) questionLabel.after(legacyQuestion);
  legacyBar?.remove();
  const sync=()=>{
    const inSlides=document.body.classList.contains('slides212');
    tools.hidden=!inSlides;
    document.body.classList.toggle('emmy-slide-authoring',inSlides);
  };
  // a2View changes the body mode class synchronously; sync immediately after it.
  if(typeof window.a2View==='function'){
    const original=window.a2View;
    window.a2View=function(...args){
      const result=original.apply(this,args);
      sync();
      return result;
    };
  }
  // Also catch mode changes initiated by other planner controls or restored state.
  const observer=new MutationObserver(sync);
  observer.observe(document.body,{attributes:true,attributeFilter:['class']});
  sync();
  // Keep the original question-tool click handler installed by library212.js.
  // It inserts question blocks into the selected slide without replacing it.
})();
