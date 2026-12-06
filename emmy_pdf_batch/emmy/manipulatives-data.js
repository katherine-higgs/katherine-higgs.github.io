'use strict';
function registerDataManipulatives(register){
 const action=(label,run,id)=>{const b=document.createElement('button');b.type='button';b.textContent=label;if(id)b.id=id;b.addEventListener('click',run);controls.append(b);return b};
 const box=(x,y,w,h,fill,attrs={})=>add('rect',{x,y,width:w,height:h,fill,rx:5,...attrs});
 const names=['A','B','C','D','E'];
 const transfer=(values,from,to)=>{
  if(from===to||!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=values.length||to>=values.length||values[from]<1)return false;
  values[from]--;values[to]++;return true;
 };
 function meanControls(){
  for(const [index,name] of names.entries()){
   const key='d'+index,f=field(name+' starting count',key,{min:0,max:16,step:1});
   f.addEventListener('change',()=>{s().counts[index]=s()[key];s().source=-1;s().moves=0;draw()});
  }
  for(const [caption,key] of [['Move from','from'],['Move to','to']]){
   const f=field(caption,key,names);
   f.addEventListener('change',()=>{s().source=-1;draw()});
  }
  action('Move one counter',()=>{
   const q=s();q.source=names.indexOf(q.from);
   meanMove(names.indexOf(q.to));
  },'meanTransfer');
  action('Restore starting groups',()=>{const q=s();q.counts=names.map((_,i)=>q['d'+i]);q.source=-1;q.moves=0;draw()},'meanRestore');
 }
 function meanMove(i){
  const q=s(),k=q.source;
  if(k<0){if(q.counts[i]>0){q.source=i;draw()}return}
  if(k===i){q.source=-1;draw();return}
  if(transfer(q.counts,k,i)){q.source=-1;q.moves++;draw()}
 }
 function meanDraw(){
  const q=s(),n=q.counts.length,sum=q.counts.reduce((a,b)=>a+b,0),avg=sum/n;
  text(400,35,'Share the counters out equally',29,P);
  text(400,76,q.source<0?'Choose a group with counters, then choose where one should move.':'Moving one counter from '+names[q.source]+'. Choose a different group.',16,I);
  const scale=Math.min(25,266/Math.max(12,...q.counts,avg)),base=388;
  line(65,base,735,base,G,2);
  names.forEach((name,i)=>{
   const x=135+i*132,selected=q.source===i;
   const g=add('g',{role:'button',tabindex:'0','aria-label':`Group ${name}, ${q.counts[i]} counters`,'aria-pressed':String(selected),'data-mean-group':name,class:'clickable'});
   const background=box(x-47,104,94,323,selected?'#e3d6f6':'#f7f3fb',{stroke:selected?P:'#dfd5e8','stroke-width':selected?3:1});
   g.append(background);
   for(let j=0;j<q.counts[i];j++){
    const r=box(x-28,base-(j+1)*scale+2,56,Math.max(1,scale-4),selected?'#a58acb':'#cdb9eb',{stroke:'#7856ad','stroke-width':1});
    g.append(r);
   }
   text(x,410,name+' · '+q.counts[i],17,I,{},g);
   const use=()=>{meanMove(i);svg.querySelector('[data-mean-group="'+name+'"]')?.focus()};
   g.addEventListener('focus',()=>background.setAttribute('stroke-width','3'));
   g.addEventListener('blur',()=>background.setAttribute('stroke-width',selected?'3':'1'));
   g.addEventListener('click',use);
   g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();use()}});
  });
  if(reveal){const y=base-avg*scale;line(73,y,730,y,'#246b5a',2.8,{'stroke-dasharray':'6 5','pointer-events':'none'});text(400,449,`Equal share = ${fmt(avg)} counters per group`,21,T)}
  else text(400,449,`Total: ${sum} counters · Moves: ${q.moves}`,20,I);
  answer(`Mean = ${sum} ÷ ${n} = ${fmt(avg)}. Moving counters changes individual counts, not their total or mean.${sum%n?' If you can split counters, each group gets a fractional share.':''}`);
 }
 register({key:'meanSharing',category:'Statistics & probability',title:'Mean as equal sharing',description:'Move counters between groups without changing the total.',hint:'Predict the equal share. Redistribute the counters, then reveal the mean line.',keywords:'average arithmetic mean data fair share balance transfer',icon:'<path d="M3 20h18M5 17V9h3v8m3 0V5h3v12m3 0v-4h3v4"/>',defaults:{counts:[2,7,3,8,5],d0:2,d1:7,d2:3,d3:8,d4:5,source:-1,moves:0,from:'B',to:'A'},controls:meanControls,draw:meanDraw});
 const ways=sum=>6-Math.abs(7-sum);
 const die=()=>Math.floor(Math.random()*6)+1;
 function roll(n){const q=s();for(let i=0;i<n;i++){const a=die(),b=die();q.counts[a+b-2]++;q.rolls++;q.last=[a,b]}draw()}
 function clearRolls(){const q=s();q.counts=Array(11).fill(0);q.last=null;q.rolls=0;draw()}
 function diceControls(){action('Roll once',()=>roll(1),'diceRoll1');action('Roll 10',()=>roll(10),'diceRoll10');action('Roll 100',()=>roll(100),'diceRoll100');toggle('Compare expected pattern','expected');action('Clear results',clearRolls,'diceClear')}
 function diceDraw(){
  const q=s(),top=106,base=378,y0=Math.max(4,...q.counts,q.expected?Math.ceil(q.rolls/6):0),step=Math.max(1,Math.ceil(y0/4)),max=step*4;
  text(400,31,'Roll two fair dice and add them',29,P);
  text(400,72,q.last?`Last roll: ${q.last[0]} + ${q.last[1]} = ${q.last[0]+q.last[1]}   •   ${q.rolls} trials`:'Predict which total will come up most often.',20,I);
  const y=n=>base-(base-top)*n/max;
  for(let i=0;i<=4;i++){line(72,y(i*step),743,y(i*step),G,1.1);text(51,y(i*step),i*step,14,I)}
  const cx=i=>98+i*61;
  for(let i=0;i<11;i++){
   const sum=i+2,x=cx(i),n=q.counts[i];if(n)box(x-21,y(n),42,base-y(n),'#bb9cdd',{stroke:'#654490','stroke-width':1});
   if(q.expected&&q.rolls){const ey=y(q.rolls*ways(sum)/36);line(x-22,ey,x+22,ey,'#1a7064',3)}
   text(x,402,sum,17,I);
  }
  text(400,426,q.expected&&q.rolls?'Purple bars: observed frequency  ·  Green marks: expected frequency':'Horizontal axis: total on the two dice',15,I);
  // Direct controls remain available when the presentation tray is closed.
  for(const [i,label,run] of [[0,'Roll once',()=>roll(1)],[1,'Roll 10',()=>roll(10)],[2,'Roll 100',()=>roll(100)]]){
   const x=183+i*147,g=add('g',{role:'button',tabindex:'0','aria-label':label,'data-dice-action':i,class:'clickable'});
   const button=box(x,449,132,34,'#eee7f8',{stroke:'#7655a4','stroke-width':1.2});g.append(button);
   text(x+66,466,label,15,I,{},g);
   const use=()=>{run();svg.querySelector('[data-dice-action="'+i+'"]')?.focus()};
   g.addEventListener('focus',()=>button.setAttribute('stroke-width','3'));
   g.addEventListener('blur',()=>button.setAttribute('stroke-width','1.2'));
   g.addEventListener('click',use);
   g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();use()}});
  }
  answer('There are 36 equally likely ordered pairs. Six give 7, so P(total 7) = 6/36 = 1/6. Only one pair gives 2 and only one gives 12. The observed frequencies will vary.');
 }
 register({key:'diceSums',category:'Statistics & probability',title:'Two dice: which total wins?',description:'Simulate rolls, record the sums and compare the observed and expected frequencies.',hint:'Ask whether 2 and 7 are equally likely. Roll a few times, then compare the long-run pattern.',keywords:'dice probability distribution sample space relative frequency random simulation bar chart',icon:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h.01m8 0h.01m-4 4h.01m-4 4h.01m8 0h.01"/>',defaults:{counts:Array(11).fill(0),rolls:0,last:null,expected:false},controls:diceControls,draw:diceDraw});
}
