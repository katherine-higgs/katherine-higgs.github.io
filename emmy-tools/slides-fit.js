/* The freeform editor keeps one full set of tools, with no disclosure to open. */
'use strict';
(()=>{
 const tools=$('advancedTools'), advanced=$('advancedToggle'), oldBar=document.querySelector('.slides-tools212');
 const maths=oldBar?.querySelector('.primary');
 if(maths)tools.querySelector('[aria-label="Question tools"]').querySelector('span').after(maths);
 oldBar?.remove();
 let wasSlides=false,previousHidden=tools.hidden;
 const currentView=a2View;
 a2View=function(...args){
   const value=currentView.apply(this,args);
   const slides=document.body.classList.contains('slides212');
   if(slides&&!wasSlides){previousHidden=tools.hidden;tools.hidden=false}
   else if(!slides&&wasSlides){tools.hidden=previousHidden}
   advanced.setAttribute('aria-expanded',String(!tools.hidden));
   wasSlides=slides;
   return value;
 };
 a2View();
})();
