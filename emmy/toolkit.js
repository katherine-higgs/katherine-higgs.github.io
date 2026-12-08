/* Maths Studio GCSE toolkit. Pure mathematical definitions and SVG renderers. */
const extraShapes={
 cuboid:['Cuboid',{a:8,b:5,c:4},[['a','Length'],['b','Width'],['c','Height']]],
 cylinder:['Cylinder',{a:3,b:8},[['a','Radius'],['b','Height']]],
 cone:['Cone',{a:3,b:8},[['a','Radius'],['b','Perpendicular height']]],
 sphere:['Sphere',{a:5},[['a','Radius']]],
 prism:['Triangular prism',{a:6,b:4,c:10},[['a','Triangle base'],['b','Triangle height'],['c','Prism length']]],
 righttriangle:['Right-angled triangle',{a:3,b:4},[['a','Horizontal leg'],['b','Vertical leg']]],
 angle:['Angles on a straight line',{a:65},[['a','Known angle (°)']]],
 bar:['Bar chart',{a:4,b:7,c:5,d:3},[['a','Frequency A'],['b','Frequency B'],['c','Frequency C'],['d','Frequency D']]],
 pie:['Pie chart',{a:4,b:6,c:2,d:8},[['a','Frequency A'],['b','Frequency B'],['c','Frequency C'],['d','Frequency D']]],
 histogram:['Histogram',{a:10,b:30,c:20},[['a','Frequency 0–10'],['b','Frequency 10–30'],['c','Frequency 30–40']]],
 boxplot:['Box plot',{a:2,b:5,c:8,d:12,e:16},[['a','Minimum'],['b','Lower quartile'],['c','Median'],['d','Upper quartile'],['e','Maximum']]],
 scatter:['Scatter graph',{a:2,b:1,c:2},[['a','Trend slope'],['b','Intercept'],['c','Spread']]],
 cumulative:['Cumulative frequency',{a:5,b:9,c:12,d:6},[['a','Frequency 0–10'],['b','Frequency 10–20'],['c','Frequency 20–30'],['d','Frequency 30–40']]],
 frequency:['Frequency polygon',{a:4,b:7,c:5,d:3},[['a','Frequency 0–10'],['b','Frequency 10–20'],['c','Frequency 20–30'],['d','Frequency 30–40']]],
 tree:['Probability tree',{a:0.4,b:0.6,c:0.3},[['a','P(A)'],['b','P(B given A)'],['c','P(B given not A)']]],
 primevenn:['Prime-factor Venn diagram',{a:24,b:36},[['a','First number'],['b','Second number']]],
 venn:['Two-set Venn diagram',{a:5,b:3,c:7,d:4},[['a','A only'],['b','Intersection'],['c','B only'],['d','Neither']]],
 linear:['Straight-line graph',{a:2,b:1},[['a','Gradient'],['b','Intercept']]],
 quadratic:['Quadratic graph',{a:1,b:0,c:-4},[['a','x² coefficient'],['b','x coefficient'],['c','Constant']]],
 barwhole:['Bar model · part–whole',{a:12,b:8},[['a','First part'],['b','Second part']]],
 barcompare:['Bar model · comparison',{a:12,b:5},[['a','Larger amount'],['b','Smaller amount']]],
 barequal:['Bar model · equal parts',{a:4,b:5},[['a','Number of parts'],['b','Value of each part']]],
 fraction:['Fraction bar',{a:3,b:8},[['a','Shaded parts'],['b','Total parts']]],
 functionmachine:['Function machine',{a:3,steps:[{op:'×',value:2},{op:'+',value:5}]},[['a','Input']]],
 xytable:['x/y value table',{a:-2,b:1,c:2,d:1,e:5},[['a','First x-value'],['b','Step'],['c','Gradient m'],['d','Intercept c'],['e','Number of rows']]],
 coordinategraph:['Coordinate geometry · straight line',{a:2,b:1,c:5,d:1},[['a','Gradient m'],['b','Y-intercept c'],['c','Axis range (5, 10 or 20)'],['d','Plot integer points (0/1)']]]
};
function functionMachineSteps(p){return Array.isArray(p?.steps)&&p.steps.length?p.steps:[{op:['+','−','×','÷'][Number(p?.c)||0],value:Number(p?.b)||1}]}
// Prime-factor diagrams use a multiset: repeated primes appear separately.
function primeFactors(n){if(!Number.isInteger(n)||n<2||n>10000)return [];const out=[];for(let k=2;k*k<=n;k++)while(n%k===0){out.push(k);n/=k}if(n>1)out.push(n);return out}
function primeRegions(a,b){const left=primeFactors(a),right=primeFactors(b),common=[];for(let i=0;i<left.length;){const j=right.indexOf(left[i]);if(j<0){i++;continue}common.push(left[i]);left.splice(i,1);right.splice(j,1)}const product=xs=>xs.reduce((v,x)=>v*x,1);return {left,common,right,hcf:product(common),lcm:product([...left,...common,...right])}}
function validExtra(b){if(typeof isCompound==='function'&&isCompound(b.shape))return compoundValid(b);const p=b.params||{};if(b.shape==='functionmachine'){const steps=Array.isArray(p.steps)?p.steps:[{op:['+','−','×','÷'][Number(p.c)||0],value:Number(p.b)||1}];return p.a!==null&&p.a!==''&&Number.isFinite(+p.a)&&Math.abs(+p.a)<=10000&&steps.length>=1&&steps.length<=6&&steps.every(s=>s.value!==null&&s.value!==''&&['+','−','×','÷'].includes(s.op)&&Number.isFinite(+s.value)&&Math.abs(+s.value)<=10000&&(s.op!=='÷'||+s.value!==0));}if(!extraShapes[b.shape][2].every(([k])=>p[k]!==null&&p[k]!==''&&Number.isFinite(+p[k])&&Math.abs(+p[k])<=10000))return false;const {a,b:d,c,d:e,e:f}=Object.fromEntries(Object.entries(p).map(([k,v])=>[k,+v]));const counts=()=>[a,d,c,e].every(v=>Number.isInteger(v)&&v>=0)&&a+d+c+e>0;switch(b.shape){case'barwhole':return a>0&&d>0&&Math.min(a,d)/(a+d)>=.025;case'barcompare':return a>d&&d>0&&d/a>=.025&&(a-d)/a>=.025;case'barequal':return Number.isInteger(a)&&a>=2&&a<=12&&d>0;case'primevenn':return [a,d].every(v=>Number.isInteger(v)&&v>=2&&v<=10000);case'cuboid':case'prism':return a>0&&d>0&&c>0;case'cylinder':case'cone':case'righttriangle':return a>0&&d>0;case'sphere':return a>0;case'angle':return a>0&&a<180;case'bar':case'pie':case'cumulative':case'frequency':case'venn':return counts();case'histogram':return [a,d,c].every(v=>Number.isInteger(v)&&v>=0)&&a+d+c>0;case'boxplot':return a<=d&&d<=c&&c<=e&&e<=f&&a<f;case'scatter':return c>=0&&c<=20&&Math.abs(a)<=20&&Math.abs(d)<=20;case'tree':return [a,d,c].every(v=>v>=0&&v<=1);case'linear':return Math.abs(a)<=20&&Math.abs(d)<=100;case'quadratic':return a!==0&&[a,d,c].every(v=>Math.abs(v)<=20);case'fraction':return Number.isInteger(a)&&Number.isInteger(d)&&a>=0&&d>0&&d<=20&&a<=d;case'functionmachine':return Number.isInteger(c)&&c>=0&&c<=3&&Number.isInteger(a)&&Number.isInteger(d)&&Math.abs(a)<=50&&d>0&&d<=20;case'xytable':return Number.isInteger(a)&&Number.isInteger(d)&&Number.isInteger(f)&&f>=2&&f<=8&&d>0&&Math.abs(a)<=20&&Math.abs(c)<=10&&Math.abs(e)<=20;case'coordinategraph':return Math.abs(a)<=5&&Math.abs(d)<=10&&Number.isInteger(c)&&c>=4&&c<=20&&(e===0||e===1);default:return false}}
function extraAnswer(b){if(typeof isCompound==='function'&&isCompound(b.shape))return compoundAnswer(b);const p=b.params,a=+p.a,d=+p.b,c=+p.c,e=+p.d,u=b.unit||'cm';switch(b.shape){case'barwhole':return `Total = ${fmt(a+d)}`;case'barcompare':return `Difference = ${fmt(a-d)}`;case'barequal':return `Total = ${fmt(a*d)}`;case'primevenn':{const r=primeRegions(a,d);return `HCF = ${r.hcf}; LCM = ${r.lcm}`}case'cuboid':return `${fmt(a*d*c)} ${u}³`;case'prism':return `${fmt(a*d*c/2)} ${u}³`;case'cylinder':return `${fmt(a*a*d)}π ${u}³`;case'cone':return `${fmt(a*a*d/3)}π ${u}³ (coefficient rounded if needed)`;case'sphere':return `${fmt(4*a**3/3)}π ${u}³ (coefficient rounded if needed)`;case'righttriangle':return `${fmt(Math.hypot(a,d))} ${u} (rounded if needed)`;case'angle':return `${fmt(180-a)}°`;case'bar':case'pie':case'cumulative':case'frequency':case'venn':return `Total = ${a+d+c+e}`;case'histogram':return `Total frequency = ${a+d+c}`;case'boxplot':return `IQR = ${fmt(e-d)}`;case'tree':return `P(A and B) = ${fmt(a*d)}`;case'linear':return `Gradient = ${fmt(a)}`;case'fraction':return `${a}/${d}`;case'functionmachine':{const steps=Array.isArray(p.steps)?p.steps:[{op:['+','−','×','÷'][c],value:d}];let value=a;const parts=[fmt(value)];for(const step of steps){const n=+step.value;value=step.op==='+'?value+n:step.op==='−'?value-n:step.op==='×'?value*n:value/n;parts.push(`${step.op} ${fmt(n)}`,fmt(value))}return parts.join(' → ')}case'xytable':return `y = ${fmt(c)}x ${e<0?'−':'+'} ${fmt(Math.abs(e))}`;case'coordinategraph':return `y = ${fmt(a)}x ${d<0?'−':'+'} ${fmt(Math.abs(d))}`;default:return ''}}
function extraDiagram(b){if(typeof isCompound==='function'&&isCompound(b.shape))return compoundRender(b);const p=b.params,a=+p.a,d=+p.b,c=+p.c,e=+p.d,f=+p.e,u=b.unit||'cm',col=/^#[\da-f]{6}$/i.test(b.fill)?b.fill:'#dce8f5';let s='';const palette=[col,'#f6ce8d','#a8d9b7','#cbbce9'];const t=(x,y,v,anchor='middle',size=13)=>`<text x="${x}" y="${y}" font-size="${size}" font-family="Arial" text-anchor="${anchor}" fill="#20232b">${esc(v)}</text>`;const l=(x,y,x2,y2,dash=false)=>`<path d="M${x} ${y}L${x2} ${y2}" fill="none" stroke="#252a36" stroke-width="1.5" ${dash?'stroke-dasharray="4 3"':''}/>`;const poly=(pts,fill=col)=>`<polygon points="${pts}" fill="${fill}" stroke="#252a36" stroke-width="1.5" stroke-linejoin="round"/>`;const rect=(x,y,w,h,fill=col)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#252a36" stroke-width="1.3"/>`;const ellipse=(x,y,rx,ry,fill=col)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="#252a36" stroke-width="1.5"/>`;const dim=(v,k)=>measurementLabel(b,k,v,' '+u);
 switch(b.shape){
 case'cuboid':s+=poly('65,75 112,35 260,35 213,75','#eef3fa')+poly('213,75 260,35 260,148 213,188','#b5c8df')+rect(65,75,148,113)+t(139,208,dim(a,'a'))+t(267,173,dim(d,'b'),'middle')+t(57,135,dim(c,'c'),'end');break;
 case'prism':s+=poly('45,185 115,75 260,40 190,150','#eef3fa')+poly('45,185 190,150 285,150 140,185','#b5c8df')+poly('115,75 260,40 285,150 140,185','#c2d3e8')+poly('45,185 115,75 140,185')+l(115,75,115,185,true)+l(115,177,123,177)+l(123,177,123,185)+t(93,207,dim(a,'a'))+t(109,130,dim(d,'b'),'end')+t(218,180,dim(c,'c'));break;
 case'cylinder':s+=rect(88,55,144,120)+ellipse(160,175,72,22)+`<rect x="89" y="56" width="142" height="119" fill="${col}"/>`+l(88,55,88,175)+l(232,55,232,175)+ellipse(160,55,72,22,'#eef3fa')+l(160,55,232,55)+t(196,48,dim(a,'a'))+l(250,55,250,175)+t(257,119,dim(d,'b'),'start');break;
 case'cone':s+=ellipse(160,177,75,23)+poly('85,177 160,28 235,177')+`<path d="M85 177 A75 23 0 0 0 235 177" fill="${col}" stroke="#252a36" stroke-width="1.5"/>`+l(160,28,160,177,true)+l(160,177,235,177,true)+t(151,102,dim(d,'b'),'end')+t(199,169,dim(a,'a'));break;
 case'sphere':s+=ellipse(160,108,85,85)+`<ellipse cx="160" cy="108" rx="85" ry="24" fill="none" stroke="#777" stroke-dasharray="5 4"/>`+l(160,108,245,108)+t(201,101,dim(a,'a'));break;
 case'righttriangle':{let k=Math.min(210/a,140/d),x=45,y=185,xx=x+a*k,yy=y-d*k;s+=poly(`${x},${y} ${xx},${y} ${x},${yy}`)+l(x+10,y,x+10,y-10)+l(x+10,y-10,x,y-10)+t((x+xx)/2,204,dim(a,'a'))+t(x-8,(y+yy)/2,dim(d,'b'),'end')+t((x+xx)/2+10,(y+yy)/2-10,unknownKeys(b).length?fmt(Math.hypot(a,d))+' '+u:'x');break}
 case'angle':{let x=160,y=163,r=44,rad=a*Math.PI/180,xx=x+110*Math.cos(rad),yy=y-110*Math.sin(rad);s+=l(25,y,295,y)+l(x,y,xx,yy)+`<path d="M${x+r} ${y} A${r} ${r} 0 0 0 ${x+r*Math.cos(rad)} ${y-r*Math.sin(rad)}" fill="none" stroke="#7856ad" stroke-width="2"/>`+t(x+65*Math.cos(rad/2),y-65*Math.sin(rad/2),measurementLabel(b,'a',a,'°'))+t(x+65*Math.cos((rad+Math.PI)/2),y-65*Math.sin((rad+Math.PI)/2),unknownLetter(b,'a')?fmt(180-a)+'°':'x');break}
 case'pie':{let values=[a,d,c,e],sum=values.reduce((x,y)=>x+y,0),start=-Math.PI/2;values.forEach((v,i)=>{let end=start+v/sum*Math.PI*2;if(v===sum)s+=ellipse(100,110,82,82,palette[i]);else if(v>0)s+=`<path d="M100 110 L${100+82*Math.cos(start)} ${110+82*Math.sin(start)} A82 82 0 ${end-start>Math.PI?1:0} 1 ${100+82*Math.cos(end)} ${110+82*Math.sin(end)} Z" fill="${palette[i]}" stroke="#252a36"/>`;s+=rect(202,44+i*33,14,14,palette[i])+t(222,56+i*33,`${'ABCD'[i]}: ${measurementLabel(b,['a','b','c','d'][i],v)}`,'start');start=end});break}
 case'boxplot':{let min=Math.floor(a),max=Math.ceil(f),px=v=>35+(v-min)/(max-min)*255,y=95;s+=l(px(a),y,px(f),y)+rect(px(d),y-24,px(e)-px(d),48)+l(px(c),y-24,px(c),y+24)+l(px(a),y-13,px(a),y+13)+l(px(f),y-13,px(f),y+13)+l(35,165,290,165);for(let i=0;i<=5;i++){let v=min+(max-min)*i/5;s+=l(px(v),165,px(v),171)+t(px(v),188,fmt(v))}break}
 case'tree':{let nodes=[[22,115],[120,62],[120,168],[255,32],[255,91],[255,139],[255,198]];[[0,1,a],[0,2,1-a],[1,3,d],[1,4,1-d],[2,5,c],[2,6,1-c]].forEach(([i,j,v],idx)=>{let [x,y]=nodes[i],[xx,yy]=nodes[j];s+=l(x,y,xx,yy)+t((x+xx)/2,(y+yy)/2-7,measurementLabel(b,['a','not_a','b','not_b','c','not_c'][idx],v))});s+=t(120,50,'A')+t(120,184,'Not A');['B','Not B','B','Not B'].forEach((v,i)=>s+=t(260,nodes[i+3][1]+4,v,'start'));break}
 case'primevenn':{const r=primeRegions(a,d);s+=`<circle cx="111" cy="120" r="95" fill="${col}" fill-opacity=".55" stroke="#252a36" stroke-width="1.7"/><circle cx="209" cy="120" r="95" fill="#cbbce9" fill-opacity=".45" stroke="#252a36" stroke-width="1.7"/>`+t(68,20,measurementLabel(b,'a',a),'middle',18)+t(252,20,measurementLabel(b,'b',d),'middle',18);if(b.showFactors!==false){const region=(xs,x)=>{const cols=xs.length>5?2:1,rows=Math.ceil(xs.length/cols);return xs.map((v,i)=>t(x+(cols===2?(i%2===0?-18:18):0),120+(Math.floor(i/cols)-(rows-1)/2)*17+5,v,'middle',16)).join('')};s+=region(r.left,72)+region(r.common,160)+region(r.right,248)}break}
 case'venn':s+=rect(25,22,270,180,'#fff')+`<circle cx="122" cy="104" r="67" fill="${col}" fill-opacity=".65" stroke="#252a36"/><circle cx="198" cy="104" r="67" fill="#cbbce9" fill-opacity=".55" stroke="#252a36"/>`+t(85,32,'A')+t(237,32,'B')+t(94,109,measurementLabel(b,'a',a))+t(160,109,measurementLabel(b,'b',d))+t(226,109,measurementLabel(b,'c',c))+t(277,191,measurementLabel(b,'d',e));break;
 case'barwhole':{const w=264*a/(a+d);s+=rect(28,90,w,55)+rect(28+w,90,264-w,55,palette[1])+t(28+w/2,122,measurementLabel(b,'a',a),'middle',Math.min(15,w/3))+t(28+w+(264-w)/2,122,measurementLabel(b,'b',d),'middle',Math.min(15,(264-w)/3))+l(28,76,292,76)+l(28,76,28,85)+l(292,76,292,85)+t(160,66,'Total ?', 'middle',15);break}
 case'barcompare':{const w=240*d/a;s+=rect(48,57,240,42)+rect(48,132,w,42,palette[1])+t(168,83,measurementLabel(b,'a',a),'middle',15)+t(48+w/2,158,measurementLabel(b,'b',d),'middle',Math.min(15,w/3))+l(48+w,120,48+w,183,true)+l(288,120,288,183,true)+l(48+w,192,288,192)+t((48+w+288)/2,210,'?', 'middle',15);break}
 case'barequal':{const w=264/a;for(let i=0;i<a;i++)s+=rect(28+i*w,90,w,55)+t(28+(i+.5)*w,122,measurementLabel(b,'b',d),'middle',Math.min(15,w/2.7));s+=l(28,76,292,76)+l(28,76,28,85)+l(292,76,292,85)+t(160,66,'Total ?', 'middle',15);break}
 case'fraction':{let w=270/d;for(let i=0;i<d;i++)s+=rect(25+i*w,78,w,65,i<a?col:'#fff');break}
 case'functionmachine':{const steps=Array.isArray(p.steps)?p.steps:[{op:['+','−','×','÷'][c],value:d}],n=steps.length;let value=a;const outputs=[];for(const step of steps){const q=+step.value;value=step.op==='+'?value+q:step.op==='−'?value-q:step.op==='×'?value*q:value/q;outputs.push(value)}const left=7,right=313,top=65,boxY=78,boxH=82,edgeW=42,usable=right-left-2*edgeW,slot=usable/n,boxW=Math.max(24,Math.min(58,slot-9));s+=`<rect x="${left}" y="${boxY}" width="${edgeW}" height="${boxH}" rx="8" fill="#e8f0fb" stroke="#396aab" stroke-width="2"/>`+t(left+edgeW/2,boxY+22,'IN','middle',10)+t(left+edgeW/2,boxY+55,fmt(a),'middle',16);for(let i=0;i<n;i++){const x=left+edgeW+i*slot+(slot-boxW)/2,cy=boxY+boxH/2,op=steps[i].op;s+=`<path d="M${left+edgeW+(i*slot)} ${cy}h${Math.max(4,(slot-boxW)/2-3)}m-6 -5 6 5-6 5" fill="none" stroke="#252a36" stroke-width="2"/>`;s+=`<rect x="${x}" y="${boxY}" width="${boxW}" height="${boxH}" rx="9" fill="#ffe58a" stroke="#b88b25" stroke-width="2"/>`;s+=t(x+boxW/2,boxY+34,op,'middle',Math.min(21,boxW*.42))+t(x+boxW/2,boxY+59,fmt(steps[i].value),'middle',Math.min(15,boxW*.29));}const outX=right-edgeW;const lastRight=left+edgeW+(n-1)*slot+(slot+boxW)/2;s+=`<path d="M${lastRight} ${boxY+boxH/2}H${outX}" stroke="#252a36" stroke-width="2" fill="none"/>`;s+=`<rect x="${outX}" y="${boxY}" width="${edgeW}" height="${boxH}" rx="8" fill="#e7f2e8" stroke="#54875b" stroke-width="2"/>`+t(outX+edgeW/2,boxY+22,'OUT','middle',10)+t(outX+edgeW/2,boxY+55,reveal?fmt(value):'','middle',16);if(reveal)s+=t(160,194,`Final answer: ${fmt(value)}`,'middle',15);break}
 case'xytable':{const rows=clamp(Math.round(f),2,8),x0=20,y0=32,rh=Math.min(25,168/(rows+1)),cw=140;s+=t(160,18,'X / Y VALUE TABLE','middle',16);s+=rect(x0,y0,cw*2,rh*(rows+1),'#fff');s+=rect(x0,y0,cw,rh,'#eee7f8')+rect(x0+cw,y0,cw,rh,'#eee7f8');for(let i=0;i<=rows+1;i++)s+=l(x0,y0+i*rh,x0+cw*2,y0+i*rh);s+=l(x0+cw,y0,x0+cw,y0+rh*(rows+1));s+=t(x0+cw/2,y0+19,'x','middle',15)+t(x0+cw+cw/2,y0+19,'y','middle',15);for(let i=0;i<rows;i++){const x=a+i*d,y=c*x+e;s+=t(x0+cw/2,y0+rh*(i+1)+19,fmt(x),'middle',14)+t(x0+cw+cw/2,y0+rh*(i+1)+19,reveal?fmt(y):'','middle',14)}break}
 case'coordinategraph':{const R=c,X=18,Y=10,S=284,mapX=x=>X+(x+R)*S/(2*R),mapY=y=>Y+(R-y)*S/(2*R),step=R>=16?4:R>=8?2:1;for(let v=-R;v<=R;v+=step){s+=l(mapX(v),Y,mapX(v),Y+S,true)+l(X,mapY(v),X+S,mapY(v),true);if(v!==0){s+=t(mapX(v),mapY(0)+12,String(v),'middle',8);s+=t(mapX(0)-5,mapY(v)+3,String(v),'end',8)}}s+=`<path d="M${X} ${mapY(0)}H${X+S} M${mapX(0)} ${Y}V${Y+S}" stroke="#252a36" stroke-width="2" fill="none"/>`;s+=t(X+S-2,mapY(0)-5,'x','end',10)+t(mapX(0)+5,Y+8,'y','start',10);const y1=a*(-R)+d,y2=a*R+d;s+=`<defs><clipPath id="miniGraphClip${esc(b.id||"graph")}"><rect x="${X}" y="${Y}" width="${S}" height="${S}"/></clipPath></defs><path d="M${mapX(-R)} ${mapY(y1)}L${mapX(R)} ${mapY(y2)}" stroke="#7856ad" stroke-width="3.5" fill="none" clip-path="url(#miniGraphClip${esc(b.id||"graph")})"/>`;if(e===1){for(let x=-R;x<=R;x++){const y=a*x+d;if(Number.isInteger(y)&&y>=-R&&y<=R)s+=`<circle cx="${mapX(x)}" cy="${mapY(y)}" r="3" fill="#16776c"/>`}}if(reveal)s+=t(160,222,`y = ${fmt(a)}x ${d<0?'−':'+'} ${fmt(Math.abs(d))}`,'middle',13);break}
 default:{let xs=36,xe=295,yt=18,yb=185,px,py;const axes=(xmin,xmax,ymin,ymax,xlabel,ylabel)=>{px=v=>xs+(v-xmin)/(xmax-xmin)*(xe-xs);py=v=>yb-(v-ymin)/(ymax-ymin)*(yb-yt);for(let i=0;i<=5;i++){let v=ymin+(ymax-ymin)*i/5,y=py(v);s+=`<path d="M${xs} ${y}H${xe}" stroke="#d7dbe3"/>`+t(xs-5,y+4,fmt(v),'end',10)}s+=l(xs,yt,xs,yb)+l(xs,yb,xe,yb)+t(166,221,xlabel)+t(40,12,ylabel,'start',11)};const ticks=(vals)=>vals.forEach(v=>s+=l(px(v),yb,px(v),yb+4)+t(px(v),200,fmt(v),'middle',10));let values=[a,d,c,e];
 if(b.shape==='bar'){axes(0,4,0,Math.max(5,Math.ceil(Math.max(...values)/5)*5),'Category','Frequency');values.forEach((v,i)=>{s+=rect(px(i+.17),py(v),px(.66)-px(0),yb-py(v),palette[i])+t(px(i+.5),201,'ABCD'[i])})}
 else if(b.shape==='histogram'){let density=[a/10,d/20,c/10],edges=[0,10,30,40];axes(0,40,0,Math.max(1,Math.ceil(Math.max(...density))),'Value','Frequency density');ticks(edges);density.forEach((v,i)=>s+=rect(px(edges[i]),py(v),px(edges[i+1])-px(edges[i]),yb-py(v),palette[i]))}
 else if(b.shape==='frequency'||b.shape==='cumulative'){let cum=0,ys=b.shape==='cumulative'?[0,...values.map(v=>cum+=v)]:values,xs2=b.shape==='cumulative'?[0,10,20,30,40]:[5,15,25,35];axes(0,40,0,Math.max(5,Math.ceil(Math.max(...ys)/5)*5),'Value',b.shape==='cumulative'?'Cumulative frequency':'Frequency');ticks([0,10,20,30,40]);s+=`<polyline points="${ys.map((v,i)=>`${px(xs2[i])},${py(v)}`).join(' ')}" fill="none" stroke="#7856ad" stroke-width="2"/>`;ys.forEach((v,i)=>s+=ellipse(px(xs2[i]),py(v),3,3,'#7856ad'))}
 else if(b.shape==='scatter'){let pts=Array.from({length:9},(_,i)=>[i+1,a*(i+1)+d+c*[.4,-.8,.9,-.3,.7,-.6,.1,-.9,.6][i]]),lo=Math.min(0,...pts.map(q=>q[1])),hi=Math.max(1,...pts.map(q=>q[1]));axes(0,10,Math.floor(lo),Math.ceil(hi),'x','y');ticks([0,2,4,6,8,10]);pts.forEach(([x,y])=>s+=ellipse(px(x),py(y),3,3,'#7856ad'))}
 else{let fn=x=>b.shape==='linear'?a*x+d:a*x*x+d*x+c,points=Array.from({length:81},(_,i)=>[-5+i/8,fn(-5+i/8)]),lo=Math.floor(Math.min(-5,...points.map(q=>q[1]))),hi=Math.ceil(Math.max(5,...points.map(q=>q[1])));axes(-5,5,lo,hi,'x','y');ticks([-5,-3,-1,0,1,3,5]);s+=l(px(0),yt,px(0),yb)+l(xs,py(0),xe,py(0))+`<polyline points="${points.map(([x,y])=>`${px(x)},${py(y)}`).join(' ')}" fill="none" stroke="#7856ad" stroke-width="2"/>`}
 }}return s;
}
// Topic recipes deliberately vary a single controlled parameter, not arbitrary numbers in prose.
function gcd(a,b){while(b){[a,b]=[b,a%b]}return a}
// Interpret the number field's decimal digits exactly, including scientific notation.
// Do not round the amount at the end of each year: round the final balance once.
function decimalRatio(value){
 const [coefficient,exponent='0']=String(value).toLowerCase().split('e');
 const [whole,fraction='']=coefficient.split('.'), scale=fraction.length-Number(exponent);
 const digits=BigInt(whole+fraction);
 return scale>=0?[digits,10n**BigInt(scale)]:[digits*10n**BigInt(-scale),1n];
}
function compoundInterestMoney(amount,rate,years){
 const [principal,principalScale]=decimalRatio(amount),[percent,percentScale]=decimalRatio(rate);
 const rateScale=100n*percentScale,n=BigInt(years);
 const numerator=100n*principal*(rateScale+percent)**n,denominator=principalScale*rateScale**n;
 const pence=numerator/denominator+(2n*(numerator%denominator)>=denominator?1n:0n);
 return `£${pence/100n}.${String(pence%100n).padStart(2,'0')}`;
}
const Q=(question,answer,steps='',shape=null,params=null)=>({question,answer:String(answer),steps,shape,params});
const D=(shape,params,question,steps='')=>Q(question,shapeAnswer(shape,params),steps,shape,params);
function shapeAnswer(shape,params){return answer({shape,params,unit:'cm'})}

// Perpendicular-line question families. Values are deliberately varied but exact.
function perpGcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a||1}
function perpFrac(n,d=1){if(d<0){n=-n;d=-d}const g=perpGcd(n,d);n/=g;d/=g;return d===1?String(n):`${n}/${d}`}
function perpTerm(m){if(!m||m.n===0)return '';const sign=m.n<0?'−':'';const a={n:Math.abs(m.n),d:m.d};return sign+(a.n===a.d?'':perpFrac(a.n,a.d))+'x'}
function perpEquation(m,c){const term=perpTerm(m);if(!term)return `y = ${perpFrac(c.n,c.d)}`;const cs=c.n===0?'':(c.n<0?' − ':' + ')+perpFrac(Math.abs(c.n),c.d);return `y = ${term}${cs}`}
function perpSlope(dx,dy){const g=perpGcd(dx,dy);return {n:dy/g,d:dx/g}}
function perpNegativeReciprocal(m){return {n:-m.d,d:m.n}}
function perpPointLine(m,x,y){const c={n:y*m.d-m.n*x,d:m.d};const g=perpGcd(c.n,c.d);return {n:c.n/g,d:c.d/g}}
const topics={
 'number':{label:'Number',items:{
  'fractions':['Add fractions (same denominator)',n=>{let a=n+1,b=2,d=12,g=gcd(a+b,d);return Q(`Calculate ${a}/${d} + ${b}/${d}.`,`${(a+b)/g}/${d/g}`,'Keep the denominator. Add the numerators. Simplify.')}],
  'percentage':['Percentage of an amount',n=>Q(`Find 15% of £${40+20*n}.`,`£${(40+20*n)*.15}`,'Find 10% and 5%. Add them.')],
  'percentchange':['Percentage increase',n=>Q(`Increase £${40+20*n} by 15%.`,`£${fmt((40+20*n)*1.15)}`,'Find 15% of the amount. Add to the original.')],
  'standard':['Standard form',n=>Q(`Write ${fmt((2+n/10)*100000)} in standard form.`,`${fmt(2+n/10)} × 10⁵`,'Move the decimal. Count the places.')],
  'ratio':['Sharing in a ratio',n=>Q(`Share £${5*(n+5)} in the ratio 2 : 3.`,`£${2*(n+5)} and £${3*(n+5)}`,'Find the total parts. Find one part. Multiply.')],
  'compound':['Compound interest',n=>Q(`£${100*(n+5)} is invested for 2 years at 5% per year. Find the final amount.`,compoundInterestMoney(100*(n+5),5,2),'Use multiplier 1.05 twice.')]
 }},
 'algebra':{label:'Algebra',items:{
  'expand':['Expand single brackets',n=>Q(`Expand ${n+2}(x + 4).`,`${n+2}x + ${4*(n+2)}`,'Multiply each term inside the bracket.')],
  'expandneg':['Expand with negatives',n=>Q(`Expand −${n+2}(x − 4).`,`−${n+2}x + ${4*(n+2)}`,'Multiply both terms. Check the signs.')],
  'solve':['Solve two-step equations',n=>Q(`Solve 3x + 5 = ${3*(n+2)+5}.`,`x = ${n+2}`,'Subtract 5. Divide by 3.')],
  'factor':['Factorise single brackets',n=>Q(`Factorise ${n+2}x + ${4*(n+2)}.`,`${n+2}(x + 4)`,'Find the highest common factor.')],
  'quadratics':['Factorise quadratics',n=>Q(`Factorise x² + ${n+5}x + ${3*(n+2)}.`,`(x + 3)(x + ${n+2})`,'Find two numbers with the required sum and product.')],
  'nth':['Find the nth term',n=>Q(`Find the nth term of ${[1,2,3,4].map(i=>(n+2)*i+3).join(', ')} …`,`${n+2}n + 3`,'Find the common difference. Compare with its times table.')],
  'gradient':['Gradient of a straight line',n=>D('linear',{a:n+1,b:1},'Find the gradient of this line.','Change in y ÷ change in x.')],
  'perpgradient':['Gradient of a perpendicular line',n=>{const slopes=[1,2,3,4,-1,-2,-3,-4];const m=slopes[n%slopes.length],p=perpNegativeReciprocal({n:m,d:1});return Q(`A line has gradient ${m}. Find the gradient of a line perpendicular to it.`,perpFrac(p.n,p.d),'Perpendicular gradients are negative reciprocals: change the sign and turn the fraction upside down.') }],
  'perplinepoint':['Equation of a perpendicular line (given a line and a point)',n=>{const slopes=[1,2,3,4,-1,-2,-3,-4],m=slopes[n%8],c=[2,-3,1,4,-2,3,-1,5][n%8],x=[2,3,4,2,3,4,2,3][n%8],pm=perpNegativeReciprocal({n:m,d:1}),y=c+pm.n*x/pm.d,pc={n:c,d:1};return Q(`Find the equation of the line perpendicular to y = ${m===1?'x':m===-1?'−x':m+'x'} ${c<0?'− '+Math.abs(c):'+ '+c} that passes through (${x}, ${perpFrac(y)}). Give your answer in the form y = mx + c.`,perpEquation(pm,pc),'Find the original gradient, take its negative reciprocal, then substitute the given point into y = mx + c to find the intercept.') }],
  'perpthreepoints':['Equation of a perpendicular line (given three points)',n=>{const pairs=[[2,1],[3,1],[2,3],[4,1],[1,2],[3,2],[1,3],[4,3]], [dx,dy]=pairs[n%8], x=[1,2,-1,3,2,-2,1,4][n%8], y=[4,-1,2,5,3,4,-3,1][n%8], pm={n:-dx,d:dy}, pc=perpPointLine(pm,x,y);return Q(`A and B lie on the same straight line. A(${0}, ${0}) and B(${dx}, ${dy}). Find the equation of the line perpendicular to AB that passes through C(${x}, ${y}). Give your answer in the form y = mx + c.`,perpEquation(pm,pc),'Calculate the gradient of AB using the two points. Take the negative reciprocal, then use point C to calculate the intercept.') }],
  'simultaneous':['Simultaneous equations',n=>Q(`Solve simultaneously:\nx + y = ${n+5}\nx − y = ${n-1}`,`x = ${n+2}, y = 3`,'Add the equations. Solve for x. Substitute.')]
 }},
 'geometry':{label:'Geometry and measures',items:{
  'rectangle':['Area of a rectangle',n=>D('rectangle',{a:n+5,b:4},'Calculate the area.','Multiply length by width.')],
  'triangle':['Area of a triangle',n=>D('triangle',{a:n+6,b:4,offset:.45},'Calculate the area.','Multiply base by perpendicular height. Divide by 2.')],
  'parallelogram':['Area of a parallelogram',n=>D('parallelogram',{a:n+5,b:4,offset:.3},'Calculate the area.','Multiply base by perpendicular height.')],
  'trapezium':['Area of a trapezium',n=>D('trapezium',{a:6,b:10,c:n+3,offset:.5},'Calculate the area.','Add the parallel sides. Multiply by height. Divide by 2.')],
  'circle':['Area of a circle',n=>D('circle',{a:n+2},'Find the area in terms of π.','Square the radius. Multiply by π.')],
  'sector':['Area of a sector',n=>D('sector',{a:6,b:30*(n+1)},'Find the area in terms of π.','Use angle ÷ 360 × πr².')],
  'pythagoras':['Pythagoras: hypotenuse',n=>D('righttriangle',{a:3*(n+1),b:4*(n+1)},'Find the hypotenuse x.','Square both legs. Add. Take the square root.')],
  'angles':['Angles on a straight line',n=>D('angle',{a:45+5*n},'Find angle x.','Angles on a straight line sum to 180°.')],
  'cuboid':['Volume of a cuboid',n=>D('cuboid',{a:n+5,b:4,c:3},'Calculate the volume.','Multiply length × width × height.')],
  'prism':['Volume of a triangular prism',n=>D('prism',{a:6,b:4,c:n+5},'Calculate the volume.','Find the triangular cross-sectional area. Multiply by length.')],
  'cylinder':['Volume of a cylinder',n=>D('cylinder',{a:3,b:n+4},'Find the volume in terms of π.','Find πr². Multiply by height.')],
  'cone':['Volume of a cone',n=>D('cone',{a:3,b:n+4},'Find the volume in terms of π.','Find πr²h. Divide by 3.')],
  'trig':['Right-angle trigonometry',n=>Q(`In a right-angled triangle, the side opposite a ${30+5*n}° angle is x and the hypotenuse is 10 cm. Find x to 1 d.p.`,`${(10*Math.sin((30+5*n)*Math.PI/180)).toFixed(1)} cm`,'Use sine = opposite ÷ hypotenuse.')]
 }},
 'stats':{label:'Statistics and probability',items:{
  'mean':['Calculate the mean',n=>Q(`Find the mean of ${[n+2,n+4,n+6,n+8].join(', ')}.`,n+5,'Add the values. Divide by the number of values.')],
  'range':['Calculate the range',n=>Q(`Find the range of 3, 7, 9, ${n+12}, 5.`,n+9,'Subtract the smallest value from the largest.')],
  'bar':['Read a bar chart',n=>D('bar',{a:4,b:7,c:n+3,d:3},'How many observations are there in total?','Add the four frequencies.')],
  'pie':['Pie chart angles',n=>Q(`In a survey of 36 people, ${n+4} chose A. Calculate the angle for A.`,`${(n+4)*10}°`,'Divide frequency by total. Multiply by 360.')],
  'histogram':['Frequency density',n=>Q(`A class interval has width 10 and frequency ${10*(n+2)}. Calculate its frequency density.`,n+2,'Frequency ÷ class width.')],
  'boxplot':['Interquartile range',n=>D('boxplot',{a:0,b:5,c:10,d:15+n,e:25},'Find the interquartile range.','Upper quartile − lower quartile.')],
  'cumulative':['Cumulative frequency',n=>D('cumulative',{a:5,b:9,c:n+8,d:6},'How many observations are there in total?','Read the final cumulative frequency.')],
  'venn':['Venn diagrams',n=>D('venn',{a:4,b:n+2,c:6,d:3},'How many people are represented in total?','Add all four regions, including neither.')],
  'tree':['Probability trees',n=>D('tree',{a:(n+2)/10,b:.5,c:.3},'Find P(A and B).','Multiply probabilities along the relevant branches.')],
  'probability':['Probability of a single event',n=>Q(`A bag contains ${n+2} red counters and 5 blue counters. Find P(red).`,`${(n+2)/gcd(n+2,n+7)}/${(n+7)/gcd(n+2,n+7)}`,'Number of favourable outcomes ÷ total outcomes.')]
 }}
};
function topicRecipe(key){for(const group of Object.values(topics))if(Object.hasOwn(group.items,key))return group.items[key];throw Error('Unknown topic')}
function examples(key,start,count){const [,recipe]=topicRecipe(key);return Array.from({length:count},(_,i)=>recipe(start+i))}

// Orthographic 3D solids: real coordinates, independent yaw and pitch.
const solidShapes=new Set(['cuboid','prism','cylinder','cone','sphere']);
function solidAngles(b){const n=(v,d)=>Number.isFinite(Number(v))?Number(v):d;return {yaw:((n(b.yaw,35)%360)+360)%360,pitch:Math.max(-85,Math.min(85,n(b.pitch,25)))}}
function solidDiagram(b){
 const {yaw,pitch}=solidAngles(b), p=b.params, a=+p.a,d=+p.b,c=+p.c, u=b.unit||'cm', col=/^#[\da-f]{6}$/i.test(b.fill)?b.fill:'#dce8f5';
 const rad=Math.PI/180, cy=Math.cos(yaw*rad),sy=Math.sin(yaw*rad),cp=Math.cos(pitch*rad),sp=Math.sin(pitch*rad);
 const max=Math.max(a,Number.isFinite(d)?d:0,Number.isFinite(c)?c:0, ['sphere','cone','cylinder'].includes(b.shape)?2*a:0), k=142/max;
 // x horizontal, y vertical, z depth; positive transformed z faces viewer.
 const project=([x,y,z])=>{const X=x*cy+z*sy,Z=-x*sy+z*cy;return [160+k*X,112-k*(y*cp-Z*sp),y*sp+Z*cp]};
 const xy=v=>`${v[0].toFixed(3)},${v[1].toFixed(3)}`, pts=vs=>vs.map(xy).join(' ');
 const path=(v,w,dash=false)=>`<path d="M${xy(v)} L${xy(w)}" fill="none" stroke="#252a36" stroke-width="1.7" ${dash?'stroke-dasharray="4 3"':''}/>`;
 const polygon=(vs,fill=col)=>`<polygon points="${pts(vs)}" fill="${fill}" stroke="#252a36" stroke-width="1.6" stroke-linejoin="round"/>`;
 const dim=(v,w,label,inside=false)=>{const m=[(v[0]+w[0])/2,(v[1]+w[1])/2];let dx=m[0]-160,dy=m[1]-112, len=Math.hypot(dx,dy);if(len<1){dx=1;dy=-1;len=Math.SQRT2}let nx=dx/len,ny=dy/len;if(!inside){const ex=w[0]-v[0],ey=w[1]-v[1],el=Math.hypot(ex,ey);if(el>1){nx=-ey/el;ny=ex/el;if(nx*dx+ny*dy<0){nx=-nx;ny=-ny}}}const n=inside?12:8+Math.abs(nx)*Math.max(10,String(label).length*3.9)+Math.abs(ny)*8,x=m[0]+n*nx,y=m[1]+n*ny;return `<text x="${x}" y="${y+4}" font-size="14" font-family="Arial" text-anchor="middle" fill="#20232b" stroke="white" stroke-width="3" paint-order="stroke" stroke-linejoin="round">${esc(label)}</text>`};
 const label=(v,key)=>measurementLabel(b,key,v,' '+u); let out='';
 if(b.shape==='cuboid'||b.shape==='prism'){
  const isBox=b.shape==='cuboid';let V,F,D;
  if(isBox){V=[[-a/2,-c/2,-d/2],[a/2,-c/2,-d/2],[a/2,c/2,-d/2],[-a/2,c/2,-d/2],[-a/2,-c/2,d/2],[a/2,-c/2,d/2],[a/2,c/2,d/2],[-a/2,c/2,d/2]];F=[[0,1,2,3],[4,5,6,7],[0,4,7,3],[1,5,6,2],[3,2,6,7],[0,1,5,4]];D=[{value:a,key:'a',edges:[[0,1],[3,2],[4,5],[7,6]]},{value:d,key:'b',edges:[[0,4],[1,5],[2,6],[3,7]]},{value:c,key:'c',edges:[[0,3],[1,2],[4,7],[5,6]]}];}
  else{V=[[-a/2,-d/2,-c/2],[a/2,-d/2,-c/2],[-a/2,d/2,-c/2],[-a/2,-d/2,c/2],[a/2,-d/2,c/2],[-a/2,d/2,c/2]];F=[[0,1,2],[3,4,5],[0,1,4,3],[0,2,5,3],[1,2,5,4]];D=[{value:a,key:'a',edges:[[0,1],[3,4]]},{value:d,key:'b',edges:[[0,2],[3,5]]},{value:c,key:'c',edges:[[0,3],[1,4],[2,5]]}];}
  const P=V.map(project), center=V.reduce((s,v)=>s.map((x,i)=>x+v[i]/V.length),[0,0,0]), C=project(center);
  const visible=F.map((f,i)=>{const q=f.map(j=>P[j]), A=q[0],B=q[1],D=q[2],cross=(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0]); const v=V[f[0]],w=V[f[1]],t=V[f[2]], U=w.map((x,i)=>x-v[i]),T=t.map((x,i)=>x-v[i]),N=[U[1]*T[2]-U[2]*T[1],U[2]*T[0]-U[0]*T[2],U[0]*T[1]-U[1]*T[0]], sign=N.reduce((s,x,j)=>s+x*(v[j]-center[j]),0)>=0?1:-1;return {f,i,q,front:cross*sign < -1e-7,depth:q.reduce((s,v)=>s+v[2]/q.length,0)}});
  const faces=visible.filter(f=>f.front).sort((a,b)=>a.depth-b.depth);for(const f of faces)out+=polygon(f.q,col)+`<polygon points="${pts(f.q)}" fill="${f.i%3===1?'#ffffff':'#34465c'}" opacity="${f.i%3===1?.23:f.i%3===2?.13:.04}"/>`;
  const edgeCount=new Map();for(const f of faces)for(let i=0;i<f.f.length;i++){const key=[f.f[i],f.f[(i+1)%f.f.length]].sort((a,b)=>a-b).join(',');edgeCount.set(key,(edgeCount.get(key)||0)+1)}
  const frontEdges=new Set(faces.flatMap(f=>f.f.map((v,i)=>[v,f.f[(i+1)%f.f.length]].sort((a,b)=>a-b).join(','))));
  if(b.hiddenEdges)for(const f of visible.filter(f=>!f.front))for(let i=0;i<f.f.length;i++){let v=f.f[i],w=f.f[(i+1)%f.f.length];if(!frontEdges.has([v,w].sort((a,b)=>a-b).join(',')))out+=path(P[v],P[w],true)}
  for(const {value,key,edges} of D){const scores=edges.filter(([i,j])=>frontEdges.has([i,j].sort((a,b)=>a-b).join(','))).map(([i,j])=>{const v=P[i],w=P[j],m=[(v[0]+w[0])/2,(v[1]+w[1])/2];return {v,w,score:(edgeCount.get([i,j].sort((a,b)=>a-b).join(','))===1?2000:frontEdges.has([i,j].sort((a,b)=>a-b).join(','))?1000:0)+Math.hypot(m[0]-C[0],m[1]-C[1])+Math.hypot(v[0]-w[0],v[1]-w[1])*.3+(v[2]+w[2])*.005}}).sort((a,b)=>b.score-a.score);const q=scores[0];if(q&&Math.hypot(q.v[0]-q.w[0],q.v[1]-q.w[1])>5)out+=dim(q.v,q.w,label(value,key));}
 }else{
  const ring=(y,r)=>Array.from({length:64},(_,i)=>project([r*Math.cos(i*Math.PI/32),y,r*Math.sin(i*Math.PI/32)]));
  const hull=vs=>{let sorted=vs.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]), cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);let lo=[],hi=[];for(const q of sorted){while(lo.length>=2&&cross(lo.at(-2),lo.at(-1),q)<=0)lo.pop();lo.push(q)}for(const q of sorted.reverse()){while(hi.length>=2&&cross(hi.at(-2),hi.at(-1),q)<=0)hi.pop();hi.push(q)}return [...lo.slice(0,-1),...hi.slice(0,-1)]};
  const ringLine=(vs,full=false,centerDepth=0)=>{let r='';for(let i=0;i<vs.length;i++){const v=vs[i],w=vs[(i+1)%vs.length],front=(v[2]+w[2])/2>=centerDepth;if(full||front||b.hiddenEdges)r+=path(v,w,!full&&!front)}return r};
  if(b.shape==='sphere'){const r=k*a;out+=`<circle cx="160" cy="112" r="${r}" fill="${col}" stroke="#252a36" stroke-width="1.7"/>`+ringLine(ring(0,a));const O=project([0,0,0]), R=project([a,0,0]);out+=path(O,R,true)+dim(O,R,label(a,'a'),true)}
  else{const bot=ring(-d/2,a),top=b.shape==='cylinder'?ring(d/2,a):[project([0,d/2,0])];out+=polygon(hull([...bot,...top]));const topVisible=pitch>=0;out+=ringLine(bot,!topVisible,project([0,-d/2,0])[2]);if(b.shape==='cylinder')out+=ringLine(top,topVisible,project([0,d/2,0])[2]);const y=b.shape==='cylinder'&&topVisible?d/2:-d/2, O=project([0,y,0]), R=project([a,y,0]);out+=path(O,R,true)+dim(O,R,label(a,'a'),true);const A=project([0,-d/2,0]),B=project([0,d/2,0]);if(b.shape==='cone')out+=path(A,B,true);const side=bot.reduce((best,v)=>v[0]>best[0]?v:best,bot[0]), shift=[side[0]-A[0]+14,side[1]-A[1]], AA=[A[0]+shift[0],A[1]+shift[1]], BB=[B[0]+shift[0],B[1]+shift[1]];out+=path(AA,BB)+dim(AA,BB,label(d,'b'));}
 }
 return out;
}
