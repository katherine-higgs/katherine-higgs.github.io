'use strict';
// Each Visualise tab retains its own original destination. No lesson or image is
// persisted by the message bridge, and open tabs cannot retarget one another.
const visualContexts=new Map();
const exploreLink=$('exploreLink');
if(exploreLink)exploreLink.target='_blank';
function visualDestination(c){
 if(lesson!==c.lesson)return {reason:'The original lesson is no longer open. Reopen the visualisers from the correct lesson.'};
 const s=lesson.slides.find(s=>s.id===c.slideId&&s.stageId===c.stageId);
 if(!s)return {reason:'The original slide is no longer in this lesson. Reopen the visualisers from the slide you want.'};
 if(mode)return {reason:'Exit Present in the lesson before adding a visual.',retryable:true};
 const st=stageOf(s);
 if(c.generated||s.activity2Generated||s.diagnostic||st?.activity2||st?.sequence){
  if(lesson.slides.length>=200)return {reason:'The lesson already has 200 slides. Remove a slide first.',retryable:true};
  // Never split a sequence or a contiguous teaching chunk with a manual slide.
  let at=lesson.slides.indexOf(s)+1;
  const chunk=st?.chunk21?.id;
  while(at<lesson.slides.length&&(lesson.slides[at].stageId===s.stageId||
    (chunk&&stageOf(lesson.slides[at])?.chunk21?.id===chunk)))at++;
  const anchor=chunk?'chunk:'+chunk:'stage:'+s.stageId;
  while(at<lesson.slides.length&&stageOf(lesson.slides[at])?.visualAfter305===anchor)at++;
  const label=String(st?.activity2?.type==='starter'?'Starter':chunk?(st.chunk21.title||'the teaching chunk'):(st?.name||'this activity')).slice(0,80);
  return {s,at,anchor,label,after:true,description:'A separate slide will be added after '+label+'. The activity stays editable.'};
 }
 if(s.type!==c.type||!areas(s.type)[c.panel])return {reason:'The original slide layout has changed. Reopen the visualisers to choose its new panel.'};
 const number=lesson.slides.indexOf(s)+1;
 return {s,number,after:false,description:'Destination: slide '+number+(areas(s.type).length>1?' · '+panelName(c.panel,s.type):'')+'.'};
}
function closeVisualContext(token){
 const c=visualContexts.get(token);if(!c)return;
 visualContexts.delete(token);clearTimeout(c.closeTimer);c.channel.close();
}
function openVisualContext(e){
 if(e.defaultPrevented||(e.type==='auxclick'&&e.button!==1)||!('BroadcastChannel' in window))return;
 const target=active();if(!target)return;
 const st=stageOf(target),token=uid(),channel=new BroadcastChannel('emmy-visual-'+token);
 const c={lesson,slideId:target.id,stageId:target.stageId,type:target.type,panel,
  generated:!!(target.activity2Generated||target.diagnostic||st?.activity2||st?.sequence),channel,done:new Map(),last:Date.now()};
 for(const [key,x] of visualContexts)if(c.last-x.last>4*60*60*1000)closeVisualContext(key);
 visualContexts.set(token,c);
 const url=new URL('./explore.html',document.baseURI);
 url.searchParams.set('channel',token);url.searchParams.set('slide',String(current+1));
 if(c.generated)url.searchParams.set('insert','after');
 exploreLink.href=url.href;
 channel.onmessage=e=>{
  const d=e.data;if(!d||typeof d.id!=='string'||d.id.length>100)return;
  c.last=Date.now();
  // A short grace period lets a browser reload the same Visualise URL.
  if(d.type==='bye'){clearTimeout(c.closeTimer);c.closeTimer=setTimeout(()=>closeVisualContext(token),60000);return;}
  if(!['probe','visual'].includes(d.type))return;
  clearTimeout(c.closeTimer);
  const dest=visualDestination(c);
  if(d.type==='probe'){
   channel.postMessage({type:'status',id:d.id,reason:dest.reason,retryable:dest.retryable,
    after:dest.after,number:dest.number,description:dest.description});return;
  }
  if(c.done.has(d.id)){channel.postMessage(c.done.get(d.id));return;}
  const sendError=(error,retryable=true)=>channel.postMessage({type:'ack',id:d.id,error,retryable});
  if(dest.reason)return sendError(dest.reason,!!dest.retryable);
  if(!embeddedImage(d.src)||d.src.length>8000000)return sendError('The diagram could not be imported.');
  const net=EmmyNets.clean(d.net),sourceActive=active();
  let s=dest.s;
  if(dest.after){
   const title=typeof d.title==='string'?d.title.replace(/\s+/g,' ').trim().slice(0,78):'';
   const stage=makeStage(title?'Visualisation: '+title:'Visualisation');stage.visualAfter305=dest.anchor;
   s=slide('blank');s.stageId=stage.id;
   const heading=block('text',{text:title||'Visualisation',panel:0,font:29,bold:true});
   place(heading,s);s.blocks.push(heading);
   lesson.stages.push(stage);lesson.slides.splice(dest.at,0,s);
   current=lesson.slides.indexOf(sourceActive);
  }
  const b=block('image',{src:d.src,panel:dest.after?0:c.panel,...(net?{net}:{})});
  if(dest.after){
   Object.assign(b,{x:102,y:75,w:756,h:420});s.blocks.push(b);s.autoArrange=false;
  }else{
   place(b,s);s.blocks.push(b);if(s.autoArrange)autoLayoutSlide(s);
   if(active()===s){selected=b.id;panel=c.panel;}
  }
  renderAll();changed();
  const n=lesson.slides.indexOf(s)+1;
  const ack={type:'ack',id:d.id,slide:n,after:dest.after,label:dest.label};
  c.done.set(d.id,ack);if(c.done.size>100)c.done.delete(c.done.keys().next().value);
  channel.postMessage(ack);
  toast(dest.after?'Visual added on a separate slide after '+dest.label+'.':'Visual added to slide '+n+'.');
 };
}
if(exploreLink){exploreLink.addEventListener('click',openVisualContext);exploreLink.addEventListener('auxclick',openVisualContext);}
window.addEventListener('pagehide',e=>{if(e.persisted)return;for(const token of visualContexts.keys())closeVisualContext(token);});
