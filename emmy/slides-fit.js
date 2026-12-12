/* Slide authoring tools: present in Slides mode, revealed on slide hover/focus. */
'use strict';
(()=>{
 const tools=$('advancedTools');
 const oldBar=document.querySelector('.slides-tools212');
 const maths=oldBar?.querySelector('.primary');
 if(maths)tools?.querySelector('[aria-label=\"Question tools\"]')?.querySelector('span')?.after(maths);
 oldBar?.remove();
 const sync=()=>{
   const slides=document.body.classList.contains('slides212');
   if(tools)tools.hidden=false;
   document.body.classList.toggle('emmy-slide-authoring',slides);
 };
 const prior=a2View;
 a2View=function(...args){const result=prior.apply(this,args);sync();return result};
 sync();
})();
