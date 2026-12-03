'use strict';
/* Emmy's Number manipulatives. Drawn on the shared printable teaching board. */
function registerNumberManipulatives(register) {
  const blue='#20668d', paleBlue='#d9eef9', egg='#fff4d7', warm='#95501a';
  const purple='#604695', palePurple='#ebe3f9', green='#137767', paleGreen='#d3eee6';
  const outline='#cecad6', paper='#f9f7fc', muted='#555066';
  const signed=n=>n<0?'−'+Math.abs(n):String(n);
  const square=(x,y,width,height,attrs={})=>add('rect',{x,y,width,height,...attrs});
  const label=(x,y,value,size=22,color=I)=>text(x,y,value,size,color,{'pointer-events':'none'});
  const heading=(title,caption)=>{label(400,40,title,32);label(400,82,caption,19,muted)};
  const refresh=fn=>{fn(s());reveal=false;draw()};
  const focusAfter=id=>svg.querySelector('[data-number-action="'+id+'"]')?.focus();
  const interactive=(node,id,name,fn,{enabled=true,tab=true}={})=>{
    const attrs={role:'button','data-number-action':id,'aria-label':name};
    if(tab)attrs.tabindex=enabled?'0':'-1';
    if(!enabled)attrs['aria-disabled']='true';
    for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
    node.style.cursor=enabled?'pointer':'default';
    function choose(keepFocus){
      if(!enabled)return;
      refresh(fn);
      if(keepFocus)focusAfter(id);
    }
    node.addEventListener('click',e=>{e.stopPropagation();choose(document.activeElement===node)});
    node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();choose(true)}});
    return node;
  };
  function boardButton(x,y,w,caption,id,fn,enabled=true){
    interactive(square(x,y,w,42,{fill:enabled?'#ffffff':'#eeeaf1',stroke:enabled?'#a494bc':'#ddd5e4','stroke-width':1.6,rx:8}),id,caption,fn,{enabled});
    label(x+w/2,y+22,caption,17,enabled?I:muted);
  }
  function controlButton(id,caption,fn){
    const b=document.createElement('button');
    b.type='button';b.id='number-control-'+id;b.textContent=caption;b.onclick=()=>refresh(fn);controls.append(b);return b;
  }

  // Grouping and cancelling are separate operations. An added zero pair changes
  // the representation, never the value. Rendering never changes the counts.
  const maxCounters=20;
  const counterActions=[
    ['plus','Add positive',q=>q.positive++,q=>q.positive<maxCounters],
    ['minus','Add negative',q=>q.negative++,q=>q.negative<maxCounters],
    ['addZero','Add zero pair',q=>{q.positive++;q.negative++},q=>q.positive<maxCounters&&q.negative<maxCounters],
    ['cancelZero','Cancel zero pair',q=>{q.positive--;q.negative--},q=>q.positive>0&&q.negative>0],
    ['clear','Clear',q=>{q.positive=q.negative=0},q=>q.positive+q.negative>0]
  ];
  function counterControls(){
    for(const [id,caption,act] of counterActions)controlButton(id,caption,act);
    controlButton('removePos','Remove positive',q=>q.positive--);
    controlButton('removeNeg','Remove negative',q=>q.negative--);
  }
  function counterDraw(){
    const q=s();
    heading('Signed counters','One positive and one negative form a zero pair.');
    for(const [sign,count,x,fill,ink,key] of [
      ['+',q.positive,43,paleBlue,blue,'positive'],
      ['−',q.negative,411,egg,warm,'negative']
    ]){
      square(x,114,346,270,{fill:paper,stroke:outline,'stroke-width':1.5,rx:14});
      label(x+173,146,key==='positive'?'Positive (+1)':'Negative (−1)',22,ink);
      for(let i=0;i<maxCounters;i++){
        const cx=x+61+(i%5)*56,cy=194+Math.floor(i/5)*46;
        const shown=i<count;
        const token=add('circle',{cx,cy,r:19,fill:shown?fill:'#ffffff',stroke:shown?ink:'#e5e1e8','stroke-width':shown?2.5:1});
        if(shown){
          const id='counter-'+key;
          interactive(token,id,'Remove one '+key+' counter',v=>v[key]--,{tab:i===count-1});
          if(i<count-1)token.removeAttribute('data-number-action');
          label(cx,cy+1,sign,23,ink);
        }else label(cx,cy+1,'·',15,'#b9b2c0');
      }
    }
    let x=45;
    for(const [id,caption,act,available] of counterActions){
      const b=document.getElementById('number-control-'+id);if(b)b.disabled=!available(q);
      const w={plus:137,minus:140,addZero:145,cancelZero:160,clear:88}[id];
      boardButton(x,416,w,caption,'counter-action-'+id,act,available(q));x+=w+11;
    }
    for(const [id, count] of [['removePos',q.positive],['removeNeg',q.negative]]){
      const b=document.getElementById('number-control-'+id);if(b)b.disabled=count===0;
    }
    answer(q.positive+' positive − '+q.negative+' negative = '+signed(q.positive-q.negative)+
      (q.positive&&q.negative?' • '+Math.min(q.positive,q.negative)+' zero pair'+(Math.min(q.positive,q.negative)===1?'':'s')+' available':''));
  }
  register({
    key:'signedCounters', category:'Number',title:'Signed counters',
    description:'Build positive and negative amounts with two-colour counters.',
    hint:'Add a zero pair without changing the value, then remove counters or cancel another pair.',
    icon:'<circle cx="8" cy="9" r="5"/><path d="M5 9h6M8 6v6"/><circle cx="16" cy="16" r="5"/><path d="M13 16h6"/>',
    defaults:{positive:5,negative:2},controls:counterControls,draw:counterDraw
  });

  const gcd=(a,b)=>b?gcd(b,a%b):a;
  const reduced=(a,b)=>{const g=gcd(a,b);return [a/g,b/g]};
  function fractionControls(){
    const q=s(),type=field('Explore','fracView',['Equivalent fractions','Multiplying fractions']);
    type.addEventListener('change',()=>{buildControls();draw()});
    field('Parts across','fracDen',{min:2,max:10});
    if(q.fracView==='Equivalent fractions')field('Split each part into','fracSplit',{min:1,max:6});
    else field('Parts down','fracRows',{min:2,max:10});
    controlButton('fracClear','Clear shading',v=>{v.fracNum=0;v.fracRowNum=0});
  }
  function fractionStrip(q){
    const ctl=document.getElementById('field-fracSplit');if(ctl&&+ctl.value!==q.fracSplit)ctl.value=q.fracSplit;
    const x=70,w=660,hy=120,ly=287,h=67,den=q.fracDen,n=Math.min(q.fracNum,den),k=q.fracSplit;
    heading('Equivalent fractions','Select a part, then split each original part into smaller equal parts.');
    label(400,hy-15,'Original equal parts',19,purple);
    for(let i=0;i<den;i++){
      const l=x+w*i/den,bw=w/den;
      interactive(square(l,hy,bw,h,{fill:i<n?palePurple:'#fff',stroke:purple,'stroke-width':1.9}),
        'frac-top-'+i,`Shade ${i+1} of ${den} original parts`,v=>v.fracNum=i+1);
      label(l+bw/2,hy+h/2,(i+1)+'',Math.min(24,Math.floor(bw*.32)),i<n?purple:muted);
    }
    if(n>0){const ax=x+w*n/den;line(ax,hy+h+5,ax,ly-26,green,2,{'stroke-dasharray':'7 5','pointer-events':'none'})}
    label(400,ly-51,'The same whole, split again',19,green);
    square(x,ly,w,h,{fill:'#fff',stroke:green,'stroke-width':2});
    if(n>0)square(x,ly,w*n/den,h,{fill:paleGreen,'pointer-events':'none'});
    for(let i=0;i<=den*k;i++){
      const xx=x+w*i/(den*k);
      line(xx,ly,xx,ly+h,green,i%k===0?2.6:1,{'pointer-events':'none'});
    }
    for(const [ix,caption,fn,active] of [[0,'Shade none',v=>v.fracNum=0,n>0],[1,'Split −',v=>v.fracSplit--,k>1],[2,'Split +',v=>v.fracSplit++,k<6]]){
      boardButton(158+ix*166,409,151,caption,'frac-strip-'+ix,fn,active);
    }
    if(reveal){label(400,382,`${n}/${den} = ${n*k}/${den*k}`,24,green)}
    answer(n+'/'+den+' = '+(n*k)+'/'+(den*k)+' • The shaded area is unchanged. Both counts are multiplied by '+k+'.');
  }
  function fractionProduct(q){
    const dx=q.fracDen,dy=q.fracRows,n=Math.min(q.fracNum,dx),m=Math.min(q.fracRowNum,dy);
    const x=154,y=163,w=522,h=248,bw=w/dx,bh=h/dy;
    heading('Multiplying fractions','Shade columns across and rows down. Where do the colours overlap?');
    for(let i=0;i<dx;i++)for(let j=0;j<dy;j++){
      square(x+i*bw,y+j*bh,bw,bh,{fill:i<n&&j<m?'#ae92d5':i<n?palePurple:j<m?paleGreen:'#fff',stroke:'#b5a6c4','stroke-width':1,'pointer-events':'none'});
    }
    square(x,y,w,h,{fill:'none',stroke:purple,'stroke-width':2.2,'pointer-events':'none'});
    for(let i=0;i<dx;i++){
      const xx=x+i*bw;
      interactive(square(xx+2,119,bw-4,35,{rx:6,fill:i<n?palePurple:'#fff',stroke:purple}),
        'frac-col-'+i,`Shade ${i+1} of ${dx} columns`,v=>v.fracNum=i+1);
      label(xx+bw/2,137,i+1,17,purple);
    }
    for(let j=0;j<dy;j++){
      const yy=y+j*bh;
      interactive(square(108,yy+2,35,bh-4,{rx:5,fill:j<m?paleGreen:'#fff',stroke:green}),
        'frac-row-'+j,`Shade ${j+1} of ${dy} rows`,v=>v.fracRowNum=j+1);
      label(125,yy+bh/2,j+1,Math.min(17,Math.max(13,bh*.62)),green);
    }
    if(reveal)label(413,442,`${n}/${dx} × ${m}/${dy} = ${n*m}/${dx*dy}`,24,purple);
    boardButton(683,205,106,'Clear','frac-product-clear',v=>{v.fracNum=0;v.fracRowNum=0},n>0||m>0);
    const [a,b]=reduced(n*m,dx*dy);
    answer(`${n}/${dx} × ${m}/${dy} = ${n*m}/${dx*dy}${b===dx*dy?'':b===1?' = '+a:' = '+a+'/'+b} • ${n*m} of the ${dx*dy} grid cells overlap.`);
  }
  register({
    key:'fractionArea',category:'Number',title:'Fraction area models',
    description:'Shade, repartition and multiply fractions on the same-sized whole.',
    hint:'Choose an original part or switch to multiplying. In the grid, use the markers above and to the left.',
    icon:'<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 12h18M9 4v16M15 4v16"/>',
    defaults:{fracView:'Equivalent fractions',fracDen:3,fracNum:2,fracSplit:2,fracRows:4,fracRowNum:3},
    controls:fractionControls,draw(){const q=s();if(q.fracView==='Multiplying fractions')fractionProduct(q);else fractionStrip(q)}
  });

  function ratioControls(){
    field('A parts','ratioA',{min:1,max:8});
    field('B parts','ratioB',{min:1,max:8});
    field('Total to share','ratioTotal',{min:1,max:999});
    controlButton('ratioUnit','Show unit value',q=>{q.ratioUnit=!q.ratioUnit});
    controlButton('ratioExample','Try 3 : 2 with 40',q=>{q.ratioA=3;q.ratioB=2;q.ratioTotal=40;q.ratioUnit=false;q.ratioPicked=-1;buildControls()});
  }
  function ratioValue(n,d){
    const [a,b]=reduced(n,d);
    if(b===1)return String(a);
    let test=b;while(test%2===0)test/=2;while(test%5===0)test/=5;
    return test===1?String(a/b):a+'/'+b;
  }
  function ratioDraw(){
    const q=s(),a=q.ratioA,b=q.ratioB,n=a+b,total=q.ratioTotal;
    const unit=document.getElementById('number-control-ratioUnit');if(unit){
      unit.textContent=q.ratioUnit?'Hide unit value':'Show unit value';
      unit.setAttribute('aria-pressed',String(q.ratioUnit));
    }
    heading('Share in a ratio',`How would you share ${total} in the ratio ${a} : ${b}?`);
    const x=73,w=654,part=w/n,y=222;
    const one=ratioValue(total,n),shareA=ratioValue(total*a,n),shareB=ratioValue(total*b,n);
    const picked=q.ratioPicked>=0&&q.ratioPicked<n?q.ratioPicked:-1;
    const bu=(k,on)=>on?k:'?';
    // Brace over whole, simple brackets under the two consecutive allocations.
    path(`M${x} 198v-14h${w}v14`,{stroke:muted,'stroke-width':2});
    label(400,159,'Total = '+total,25);
    for(let i=0;i<n;i++){
      const isA=i<a,xx=x+part*i,col=isA?purple:green,shown=reveal||q.ratioUnit;
      const cell=interactive(square(xx,y,part,75,{fill:isA?palePurple:paleGreen,stroke:i===picked?I:col,'stroke-width':i===picked?3:1.6}),
        'ratio-part-'+i,`Highlight equal part ${i+1}, assigned to ${isA?'A':'B'}`,v=>v.ratioPicked=(v.ratioPicked===i?-1:i));
      cell.setAttribute('aria-pressed',String(i===picked));
      if(shown&&part>31)label(xx+part/2,y+38,one,Math.min(20,part/Math.max(1,one.length)*1.26),col);
      else label(xx+part/2,y+38,isA?'A':'B',Math.min(21,part*.48),col);
    }
    for(const [left,span,colour,caption] of [[0,a,purple,'A = '+bu(shareA,reveal)],[a,b,green,'B = '+bu(shareB,reveal)]]){
      const xx=x+part*left,ww=part*span;
      path(`M${xx+2} 312v11h${Math.max(1,ww-4)}v-11`,{stroke:colour,'stroke-width':2,'pointer-events':'none'});
      // Offset the two labels vertically so even a one-part share stays legible.
      label(xx+ww/2,left?377:352,caption,23,colour);
    }
    boardButton(292,413,216,q.ratioUnit?'Hide unit value':'Show unit value','ratio-unit',v=>{v.ratioUnit=!v.ratioUnit});
    if(picked>=0)label(400,112,(q.ratioUnit||reveal)?`Part ${picked+1} has value ${one}`:`Part ${picked+1} is the same size as each other part`,18,muted);
    answer(`${a} + ${b} = ${n} equal parts • ${total} ÷ ${n} = ${one} per part • A = ${shareA}, B = ${shareB}.`);
  }
  register({
    key:'ratioBar',category:'Ratio & proportion',title:'Ratio sharing bars',
    description:'Partition a total into equal parts and see how a ratio allocates them.',
    hint:'Click a part to highlight it. Reveal the unit value first, then reveal both shares when pupils are ready.',
    icon:'<rect x="2" y="7" width="20" height="10" rx="1"/><path d="M6 7v10M10 7v10M14 7v10M18 7v10"/>',
    defaults:{ratioA:2,ratioB:3,ratioTotal:35,ratioUnit:false,ratioPicked:-1},controls:ratioControls,draw:ratioDraw
  });

  const money=new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',maximumFractionDigits:2,minimumFractionDigits:2});
  const amount=n=>(Math.abs(n-Math.round(n*100)/100)>1e-10?'≈ ':'')+money.format(n);
  function percentageControls(){
    field('Change','percentFlow',['Increase','Decrease']);
    field('Change (%)','percentDelta',{min:5,max:80,step:5});
    field('Final price (£)','percentFinal',{min:1,max:2500,step:0.01});
    controlButton('reverseUnit','Show 1% value',q=>{q.percentUnit=!q.percentUnit});
  }
  function percentDraw(){
    const q=s(),increase=q.percentFlow==='Increase',delta=q.percentDelta,
      finalPct=100+(increase?delta:-delta),last=q.percentFinal,unit=last/finalPct,original=100*unit;
    const unitButton=document.getElementById('number-control-reverseUnit');
    if(unitButton){unitButton.textContent=q.percentUnit?'Hide 1% value':'Show 1% value';unitButton.setAttribute('aria-pressed',String(q.percentUnit))}
    const x=85,scale=620/Math.max(finalPct,100),full=100*scale,known=finalPct*scale,diff=delta*scale;
    heading('Reverse percentages','The price after the change is known. What was the price before it?');
    const oldY=167,newY=298,h=58;
    label(405,134,'Before: 100% of the original price',22,purple);
    square(x,oldY,full,h,{fill:palePurple,stroke:purple,'stroke-width':2,rx:4});
    if(!increase){
      square(x+known,oldY,diff,h,{fill:'#f6e1d4',stroke:warm,'stroke-width':1.7,'stroke-dasharray':'6 4'});
      line(x+known+4,oldY+h-9,x+full-4,oldY+9,warm,1.5,{'pointer-events':'none'});
    }
    label(x+(increase?full:known)/2,oldY+30,reveal?amount(original):'Original price = ?',22,purple);
    label(405,269,`After: ${finalPct}% of the original price`,22,green);
    square(x,newY,known,h,{fill:paleGreen,stroke:green,'stroke-width':2,rx:4});
    if(increase)square(x+full,newY,diff,h,{fill:'#ffefc8',stroke:warm,'stroke-width':1.7});
    label(x+Math.min(full,known)/2,newY+30,money.format(last),22,green);
    const tx=x+(increase?full:known)+diff/2,ty=increase?newY+73:oldY+75;
    label(Math.min(756,Math.max(48,tx)),ty,`${increase?'+':'−'}${delta}%`,16,warm);
    line(x,oldY+h+4,x,newY-4,muted,1.5,{'stroke-dasharray':'5 5','pointer-events':'none'});
    if(q.percentUnit||reveal)label(400,402,`1% of the original price = ${amount(unit)}`,22,green);
    boardButton(154,437,156,'Increase','reverse-inc',v=>{v.percentFlow='Increase';buildControls()},!increase);
    boardButton(323,437,156,'Decrease','reverse-dec',v=>{v.percentFlow='Decrease';buildControls()},increase);
    boardButton(492,437,156,q.percentUnit?'Hide 1% value':'Show 1% value','reverse-unit',v=>v.percentUnit=!v.percentUnit);
    answer(`${finalPct}% = ${money.format(last)} • 1% = ${amount(unit)} • Original price: ${amount(original)}. `);
  }
  register({
    key:'reversePercentageBars',category:'Ratio & proportion',title:'Reverse percentage bars',
    description:'Align the 100% starting value and the known price after an increase or decrease.',
    hint:'Ask which bar is the original 100%. Show the 1% value as a scaffold or reveal the full answer.',
    icon:'<path d="M3 5h14v5H3zm0 9h18v5H3zM17 14v5M3 10v4"/>',
    defaults:{percentFlow:'Increase',percentDelta:20,percentFinal:96,percentUnit:false},
    controls:percentageControls,draw:percentDraw
  });
}
