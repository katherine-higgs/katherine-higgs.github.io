(()=>{'use strict';
const prismKinds=['Triangular prism','Trapezium prism','Parallelogram prism','Pentagonal prism','Hexagonal prism'];
const kinds=['Cube','Cuboid',...prismKinds,'Square-based pyramid','Cylinder','Cone','Sphere'];
const isPrism=q=>prismKinds.includes(q.solid);
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));const fmt=n=>Number(n.toFixed(3)).toString().replace('-', '−');
const defaults={solid:'Cuboid',cross:'Equilateral',trap:'Isosceles',w:5,d:3,h:4,top:3,fold:0,yaw:35,pitch:55,labels:true,foldedLabels:"visible",status:false,summary:false,colourMode:"pairs",unit:"cm",fill:"#dce8f5",letters:{},hiddenEdges:false};
function clean(o){
 if(!o||!kinds.includes(o.solid))return null;const q={...defaults,solid:o.solid};
 for(const k of ['w','d','h','top'])q[k]=Number.isFinite(+o[k])&&+o[k]>0?clamp(+o[k],1e-8,10000):defaults[k];
 for(const [k,lo,hi] of [['fold',0,100],['yaw',-360,360],['pitch',-180,180]])if(Number.isFinite(+o[k]))q[k]=clamp(+o[k],lo,hi);
 if(q.solid==='Sphere')q.fold=100;
 else if(curved(q))q.fold=q.fold<50?0:100;
 q.cross=['Equilateral','Isosceles','Scalene','Right-angled'].includes(o.cross)?o.cross:defaults.cross;
 q.trap=['Isosceles','Right-angled'].includes(o.trap)?o.trap:defaults.trap;
 q.labels=o.labels!==false;q.foldedLabels=o.foldedLabels==="off"?"off":"visible";q.status=o.status===true;q.summary=o.summary===true;
 q.colourMode=['pairs','congruent','plain'].includes(o.colourMode)?o.colourMode:'pairs';
 if(typeof o.unit==='string')q.unit=o.unit.trim().slice(0,24);
 if(typeof o.fill==='string'&&/^#[\da-f]{6}$/i.test(o.fill))q.fill=o.fill;
 q.hiddenEdges=o.hiddenEdges===true;
 q.letters=Object.fromEntries(['w','d','h','top'].flatMap(k=>typeof o.letters?.[k]==='string'&&/^[A-Za-zα-ωΑ-Ω]$/.test(o.letters[k])?[[k,o.letters[k]]]:[]));
 return q;
}
const faceColors=['#d8c8f0','#b6dcd8','#e8c3ce','#c9d8f3','#f2d4a8','#c9c0ea'];
const boxColors=['#ed928e','#f4cf67','#92c7df'];
const boxPair=[0,1,1,2,2,0];
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
function prismSection(q){const {w,h,top}=q;let pts,area,kind=q.solid.replace(' prism',''),altitude=null;
if(q.solid==='Triangular prism'){const H=q.cross==='Equilateral'?w*Math.sqrt(3)/2:h;const apex=q.cross==='Right-angled'?0:q.cross==='Scalene'?w*.25:w/2;pts=[[0,0],[w,0],[apex,H]];area=w*H/2;altitude=H;kind=q.cross.toLowerCase()+' triangle';}
else if(q.solid==='Trapezium prism'){const offset=q.trap==='Right-angled'?0:(w-top)/2;pts=[[0,0],[w,0],[offset+top,h],[offset,h]];area=(w+top)*h/2;altitude=h;kind=q.trap.toLowerCase()+' trapezium';}
else if(q.solid==='Parallelogram prism'){const offset=w*.3;pts=[[0,0],[w,0],[w+offset,h],[offset,h]];area=w*h;altitude=h;kind='parallelogram';}
else{const n=q.solid==='Pentagonal prism'?5:6;pts=[[0,0]];for(let j=0;j<n-1;j++){const last=pts.at(-1),ang=2*Math.PI*j/n;pts.push([last[0]+w*Math.cos(ang),last[1]+w*Math.sin(ang)])}area=n*w*w/(4*Math.tan(Math.PI/n));kind='regular '+(n===5?'pentagon':'hexagon');}
const edges=pts.map((p,i)=>{const n=pts[(i+1)%pts.length];return [n[0]-p[0],n[1]-p[1]]});const lengths=edges.map(e=>Math.hypot(...e)),perimeter=lengths.reduce((a,b)=>a+b,0);return {pts,area,edges,lengths,perimeter,kind,altitude};}
const curvedKinds=['Cylinder','Cone','Sphere'];
const curved=q=>curvedKinds.includes(q.solid);
const canUnfold=q=>q&&q.solid!=='Sphere';
const noNetText='A sphere has no exact flat net. Its surface cannot flatten without stretching or tearing.';
const xml=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const labelValue=(q,key,value)=>q.letters[key]||approx(value);
const withUnit=(q,label)=>label+(q.unit?' '+q.unit:'');
function curvedInfo(q){
 const r=q.w,h=q.h,l=Math.hypot(r,h),u=q.unit, area=q.solid==='Sphere'?4*r*r:q.solid==='Cylinder'?2*r*(r+h):r*(r+l), volume=q.solid==='Sphere'?4*r**3/3:q.solid==='Cylinder'?r*r*h:r*r*h/3;
 return 'Surface area '+approx(area)+'π '+u+'² • Volume '+approx(volume)+'π '+u+'³';
}
function curvedMarkup(q){
 const sphere=q.solid==='Sphere', cylinder=q.solid==='Cylinder', r=q.w,h=q.h,l=Math.hypot(r,h),tau=2*Math.PI;
 const flat=q.fold===0&&!sphere, labels=q.labels&&(flat||q.foldedLabels!=='off'), stroke='#51456b';
 const body=q.colourMode==='plain'?q.fill:'#92c7df', cap=q.colourMode==='plain'?q.fill:'#f4cf67';
 const txtLabel=(x,y,s,size)=>txt(x,y,s,size||23);
 const pointList=pts=>pts.map(p=>p[0]+','+p[1]).join(' ');
 const poly=(pts,fill,marks='')=>'<polygon '+marks+' points="'+pointList(pts)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2.5" stroke-linejoin="round"/>';
 const circ=(x,y,r,fill,marks='')=>'<circle '+marks+' cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2.5"/>';
 const line=(a,b,dashed=false,hidden=false)=>'<path d="M'+a.join(',')+' L'+b.join(',')+'" fill="none" stroke="'+stroke+'" stroke-width="2"'+(hidden?' data-net-hidden-edge="" stroke-dasharray="1 4" stroke-linecap="round"':dashed?' stroke-dasharray="6 5"':'')+'/>';
 const ring=(f,n=96)=>Array.from({length:n},(_,i)=>f(tau*i/n));
 const fit=pts=>{
  const xx=pts.map(p=>p[0]),yy=pts.map(p=>p[1]),x=(Math.min(...xx)+Math.max(...xx))/2,y=(Math.min(...yy)+Math.max(...yy))/2;
  const s=Math.min(650/(Math.max(...xx)-Math.min(...xx)||1),330/(Math.max(...yy)-Math.min(...yy)||1));
  return {p:([a,b])=>[400+(a-x)*s,251+(b-y)*s],s};
 };
 const radius=labelValue(q,'w',r),height=labelValue(q,'h',h),rText=withUnit(q,radius);
 const measure=(x,y,s)=>'<g data-net-measure="edge">'+txtLabel(x,y,s)+'</g>';
 const mark=(face,pair)=>'data-net-face="'+face+'"'+(pair?' data-face-pair="'+pair+'"':'');
 let out=q.status&&canUnfold(q)?'<g data-net-text="status">'+txtLabel(400,30,flat?'Flat net':'Folded solid',22)+'</g>':'';
 if(flat&&cylinder){
  const w=tau*r,{p,s}=fit([[0,-2*r],[w,h+2*r]]),A=p([0,0]),B=p([w,h]);
  out+=poly([A,[B[0],A[1]],B,[A[0],B[1]]],body,mark('lateral'));
  const C=p([w/2,-r]),D=p([w/2,h+r]);
  out+=circ(...C,r*s,cap,mark('top','ends'))+circ(...D,r*s,cap,mark('base','ends'));
  if(labels){out+=measure(400,A[1]+(B[1]-A[1])/2,withUnit(q,(q.letters.w?'2π'+radius:fmt(2*r)+'π')+' × '+height))+line(C,[C[0]+r*s,C[1]])+measure(C[0],C[1]-Math.min(14,r*s/2),'r = '+rText);}
 }else if(flat){
  const alpha=tau*r/l,a=Math.PI/2-alpha/2,b=a+alpha;
  const at=t=>[l*Math.cos(t),l*Math.sin(t)], arc=[...Array.from({length:129},(_,i)=>at(a+alpha*i/128)),...[0,Math.PI/2,Math.PI,3*Math.PI/2,2*Math.PI].filter(t=>t>=a&&t<=b).map(at)];
  const {p,s}=fit([[0,0],...arc,[-r,l+r],[r,l+2*r]]), apex=p([0,0]), A=p(at(a)),B=p(at(b)),C=p([0,l+r]);
  out+='<path '+mark('lateral')+' d="M'+apex.join(',')+' L'+A.join(',')+' A'+l*s+','+l*s+' 0 '+(alpha>Math.PI?1:0)+' 1 '+B.join(',')+' Z" fill="'+body+'" stroke="'+stroke+'" stroke-width="2.5" stroke-linejoin="round"/>';
  out+=circ(...C,r*s,cap,mark('base'));
  if(labels){out+=line(C,[C[0]+r*s,C[1]])+measure(C[0],C[1]+Math.min(16,r*s/2),'r = '+rText);
   const x=(apex[0]+A[0])/2,y=(apex[1]+A[1])/2;
   out+=measure(x+(x<400?-48:48),y, q.letters.w||q.letters.h?'Slant height':'ℓ = '+withUnit(q,approx(l)));
  }
 }else{
  const yaw=q.yaw*Math.PI/180, pitch=q.pitch*Math.PI/180, sn=Math.sin(pitch),cs=Math.cos(pitch);
  const project=([x,y,z])=>{const A=x*Math.cos(yaw)-y*Math.sin(yaw),B=x*Math.sin(yaw)+y*Math.cos(yaw);return [A,B*cs-z*sn,B*sn+z*cs]};
  if(sphere){
   const R=155, p=([x,y,z])=>{const P=project([x,y,z]);return [400+R*P[0],251+R*P[1],P[2]]};
   out+=circ(400,251,R,body,mark('sphere'));
   const pts=ring(t=>p([Math.cos(t),Math.sin(t),0]));
   for(let i=0;i<pts.length;i++){const A=pts[i],B=pts[(i+1)%pts.length];if(A[2]+B[2]>=0||q.hiddenEdges)out+=line(A.slice(0,2),B.slice(0,2),false,A[2]+B[2]<0);}
   if(labels){out+=line([400,251],[555,251])+measure(478,231,rText);}
  }else{
   const top=ring(t=>project(cylinder?[r*Math.cos(t),r*Math.sin(t),h/2]:[0,0,h/2])),base=ring(t=>project([r*Math.cos(t),r*Math.sin(t),-h/2]));
   const {p}=fit([...top,...base]), capFront=cs>=0, centerTop=p(project([0,0,h/2])),centerBase=p(project([0,0,-h/2]));
   const depth=pts=>pts.reduce((sum,a)=>sum+a[2],0)/pts.length;
   const hull=pts=>{const list=pts.slice().sort((x,y)=>x[0]-y[0]||x[1]-y[1]),cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const walk=vs=>{const out=[];for(const v of vs){while(out.length>1&&cross(out.at(-2),out.at(-1),v)<=0)out.pop();out.push(v)}return out.slice(0,-1)};return [...walk(list),...walk(list.reverse())]};
   out+=poly(hull([...top,...base].map(p)),body,mark('lateral'));
   if(Math.abs(cs)>1e-6&&cylinder)out+=poly((capFront?top:base).map(p),cap,mark(capFront?'top':'base','ends'));
   if(!cylinder&&!capFront)out+=poly(base.map(p),cap,mark('base'));
   if(q.hiddenEdges) {
    const capPoints=capFront?base:top, facing=depth(capPoints);
    for(let i=0;i<capPoints.length;i++){const A=capPoints[i],B=capPoints[(i+1)%capPoints.length];if(A[2]+B[2]<2*facing&&Math.hypot(A[0]-B[0],A[1]-B[1])>1e-8)out+=line(p(A),p(B),false,true);}
   }
   if(labels){const C=cylinder&&capFront?centerTop:centerBase;
    const rr=(cylinder&&capFront?top:base).map(p).reduce((a,b)=>a[0]>b[0]?a:b);
    out+=line(C,rr,!cylinder&&capFront)+measure((C[0]+rr[0])/2,(C[1]+rr[1])/2+((cylinder&&capFront)?-14:18),rText);
    const x=10+Math.max(...[...top,...base].map(v=>p(v)[0]));
    if(Math.abs(centerTop[1]-centerBase[1])>15)out+=line([x,centerTop[1]],[x,centerBase[1]])+measure(x+36,(centerTop[1]+centerBase[1])/2,withUnit(q,height));
   }
  }
 }
 if(q.summary&&!Object.values(q.letters).some(Boolean)){
  const note=sphere?'Radius: '+rText:'Radius: '+rText+'  ·  Perpendicular height: '+withUnit(q,height)+(cylinder?'':'  ·  Slant height: '+withUnit(q,approx(l)));
  out+='<g data-net-measure="summary">'+txtLabel(400,474,note,20)+'</g>';
 }
 return out;
}

const approx=n=>Math.abs(n-Math.round(n))<1e-8?fmt(n):'≈ '+fmt(n);
function prismInfo(q,c){const n=c.pts.length,sa=2*c.area+c.perimeter*q.d,v=c.area*q.d;return `${n+2} faces • ${3*n} edges • ${2*n} vertices | Cross-sectional area ${approx(c.area)} cm² • Surface area ${approx(sa)} cm² • Volume ${approx(v)} cm³`;}
function prismNet(q,face){const c=prismSection(q),n=c.pts.length;let x=0;for(let i=0;i<n;i++){const len=c.lengths[i],e=c.edges[i],prev=c.edges[i-1];let angle=i?Math.atan2(prev[0]*e[1]-prev[1]*e[0],prev[0]*e[0]+prev[1]*e[1])*180/Math.PI:0;const group=c.lengths.findIndex(l=>Math.abs(l-len)<=1e-9*Math.max(l,len));
 const side=i===0?labelValue(q,'w',q.w):q.cross==='Right-angled'&&i===2&&q.solid==='Triangular prism'?labelValue(q,'h',q.h):q.letters.w||q.letters.h?'':approx(len);
 face(rect(x,0,len,q.d),side?side+' × '+labelValue(q,'d',q.d):labelValue(q,'d',q.d),i-1,i?[[x,0],[x,q.d]]:null,angle,faceColors[group],'side-'+group);x+=len;}
// Both congruent ends hinge to the same side of the prism. Their colour is shared.
face(c.pts.map(([x,y])=>[x,-y]),'Cross-section',0,[[0,0],[q.w,0]],90,'#ded0f1','ends');face(c.pts.map(([x,y])=>[x,q.d+y]),'Cross-section',0,[[0,q.d],[q.w,q.d]],90,'#ded0f1','ends');return prismInfo(q,c);}
function makeSolid(q){if(curved(q))return {F:[],info:curvedInfo(q)};let w=q.w,d=q.d,h=q.h,F=[];const face=(points,label,parent=-1,hinge=null,angle=0,color=faceColors[F.length%faceColors.length],pair=null)=>{F.push({points,label,parent,hinge,angle,color,pair});return F.length-1};let info;
if(q.solid==='Cube'||q.solid==='Cuboid'){if(q.solid==='Cube')d=h=w;face(rect(0,0,w,d),`${w} × ${d}`);face(rect(-h,0,h,d),`${h} × ${d}`,0,[[0,0],[0,d]],90);face(rect(w,0,h,d),`${h} × ${d}`,0,[[w,0],[w,d]],90);const top=face(rect(0,-h,w,h),`${w} × ${h}`,0,[[0,0],[w,0]],90);face(rect(0,d,w,h),`${w} × ${h}`,0,[[0,d],[w,d]],90);face(rect(0,-h-d,w,d),`${w} × ${d}`,top,[[0,-h],[w,-h]],90);const dims=[[w,d],[h,d],[w,h]],keys=dims.map(a=>a.slice().sort((x,y)=>x-y).join(','));
 F.forEach((f,i)=>{const pair=boxPair[i];f.pair=q.colourMode==='congruent'?keys.indexOf(keys[pair]):pair;f.color=boxColors[f.pair]});
 const a=labelValue(q,'w',w),b=q.solid==='Cube'?a:labelValue(q,'d',d),c=q.solid==='Cube'?a:labelValue(q,'h',h);
 F.forEach((f,i)=>{f.label=[a+' × '+b,c+' × '+b,a+' × '+c][boxPair[i]]});info=`6 faces • 12 edges • 8 vertices | Surface area = ${2*(w*d+w*h+d*h)} cm² • Volume = ${w*d*h} cm³`;}
else if(isPrism(q)){info=prismNet(q,face);}
else{const l=Math.hypot(h,w/2),ang=Math.acos(-w/2/l)*180/Math.PI;face(rect(0,0,w,w),`${w} × ${w}`);face([[0,0],[0,w],[-l,w/2]],'Triangle',0,[[0,0],[0,w]],ang);face([[w,0],[w,w],[w+l,w/2]],'Triangle',0,[[w,0],[w,w]],ang);face([[0,0],[w,0],[w/2,-l]],'Triangle',0,[[0,0],[w,0]],ang);face([[0,w],[w,w],[w/2,w+l]],'Triangle',0,[[0,w],[w,w]],ang);info=`5 faces • 8 edges • 5 vertices | Slant height ≈ ${fmt(l)} cm • Surface area ≈ ${fmt(w*w+2*w*l)} cm² • Volume ${w*w*h%3===0?'=':'≈'} ${fmt(w*w*h/3)} cm³`;}
if(q.solid==='Square-based pyramid')F.slice(1).forEach(f=>{f.pair='triangles';f.color='#efaaa9'});
if(q.colourMode==='plain')F.forEach(f=>f.color=q.fill);
return {F,info};}
function projectNet(q){const {F,info}=makeSolid(q),t=q.fold/100,rad=Math.PI/180;function hingeRotate(p,f){if(!f.hinge)return p;const [[ax,ay],[bx,by]]=f.hinge,dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy),u=dx/len,v=dy/len;const c=f.points.reduce((r,p)=>[r[0]+p[0]/f.points.length,r[1]+p[1]/f.points.length],[0,0]);const sign=Math.sign(u*(c[1]-ay)-v*(c[0]-ax));const a=f.angle*rad*t*sign,co=Math.cos(a),si=Math.sin(a),x=p[0]-ax,y=p[1]-ay,z=p[2],dot=u*x+v*y;return [ax+x*co+v*z*si+u*dot*(1-co),ay+y*co-u*z*si+v*dot*(1-co),z*co+(u*y-v*x)*si]}
const transform=(p,i)=>{let v=[p[0],p[1],0];while(i>=0){v=hingeRotate(v,F[i]);i=F[i].parent}return v};let faces=F.map((f,i)=>({...f,i,xyz:f.points.map(p=>transform(p,i))}));let all=faces.flatMap(f=>f.xyz);const centre=[0,1,2].map(k=>(Math.min(...all.map(p=>p[k]))+Math.max(...all.map(p=>p[k])))/2);const yaw=q.yaw*rad*t,pitch=q.pitch*rad*t;const project=p=>{let [x,y,z]=p.map((v,i)=>v-centre[i]);let X=x*Math.cos(yaw)-y*Math.sin(yaw),Y=x*Math.sin(yaw)+y*Math.cos(yaw);return [X,Y*Math.cos(pitch)-z*Math.sin(pitch),Y*Math.sin(pitch)+z*Math.cos(pitch)]};faces.forEach(f=>{f.xy=f.xyz.map(project);f.depth=f.xy.reduce((a,p)=>a+p[2],0)/f.xy.length});all=faces.flatMap(f=>f.xy);const minX=Math.min(...all.map(p=>p[0])),maxX=Math.max(...all.map(p=>p[0])),minY=Math.min(...all.map(p=>p[1])),maxY=Math.max(...all.map(p=>p[1]));const sc=Math.min(690/(maxX-minX||1),340/(maxY-minY||1)),X=x=>400+(x-(minX+maxX)/2)*sc,Y=y=>255+(y-(minY+maxY)/2)*sc;
return {faces,info,X,Y,sc};}
const txt=(x,y,s,size=20)=>`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" fill="#30283d" text-anchor="middle" dominant-baseline="middle" font-weight="600" paint-order="stroke" stroke="white" stroke-width="2.5" stroke-linejoin="round">${xml(s)}</text>`;
// Determine the outward normal by testing against an interior point.
function frontFaces(faces){
 const vertices=faces.flatMap(f=>f.xy),centre=[0,1,2].map(k=>vertices.reduce((sum,p)=>sum+p[k],0)/vertices.length);
 return faces.filter(f=>{
  const [a,b,c]=f.xy,u=b.map((x,k)=>x-a[k]),v=c.map((x,k)=>x-a[k]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const orientation=n.reduce((sum,x,k)=>sum+x*(a[k]-centre[k]),0);
  return Math.sign(orientation)*n[2]>Math.hypot(...n)*1e-8;
 });
}
// Compare projected depth at a point against each convex face. Positive depth is nearer.
function occluded(p,faces){for(const f of faces){const a=f.xy[0];for(let i=1;i<f.xy.length-1;i++){const b=f.xy[i],c=f.xy[i+1],ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-a[0],vy=c[1]-a[1],det=ux*vy-uy*vx;if(Math.abs(det)<1e-9)continue;const dx=p[0]-a[0],dy=p[1]-a[1],u=(dx*vy-dy*vx)/det,v=(ux*dy-uy*dx)/det;if(u>=-1e-7&&v>=-1e-7&&u+v<=1+1e-7){const z=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]);if(z>p[2]+1e-6)return true;}}}return false;}
const uniqueLengths=ns=>ns.filter((n,i)=>ns.findIndex(m=>Math.abs(n-m)<1e-7)===i);
// At a rotation, group box edges by direction, not numeric length: a cube
// has three directions even though all three numbers match. Draw no rear edges.
function edgeMeasurements(q,{faces,X,Y}){
 const box=q.solid==='Cube'||q.solid==='Cuboid', triangle=q.solid==='Triangular prism', candidates=new Map();
 const section=triangle?prismSection(q):null;
 const right=triangle&&q.cross==='Right-angled';
 const triangleGroups=triangle?[
  {key:'base',name:'Triangle base',dim:'w',len:section.lengths[0]},
  {key:'slope',name:right?'Hypotenuse':'Triangle side 2',dim:null,len:section.lengths[1]},
  {key:right?'height':'side',name:right?'Triangle height':'Triangle side 3',dim:right?'h':null,len:section.lengths[2]},
  {key:'length',name:'Prism length',dim:'d',len:q.d}
 ]:[];
 const groupLabel=g=>withUnit(q,g.dim?labelValue(q,g.dim,g.len):approx(g.len));
 const wanted=triangleGroups.filter(g=>g.dim||!(q.letters.w||q.letters.h));
 const axisKey=(a,b)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  if(Math.abs(dy)>Math.hypot(dx,dy,dz)*.5)return 'length';
  const best=section.edges.map(([x,z],i)=>({i,error:Math.min(Math.hypot(dx-x,dz-z),Math.hypot(dx+x,dz+z))})).sort((a,b)=>a.error-b.error)[0];
  return triangleGroups[best.i].key;
 };
 const key3=p=>p.map(v=>Math.round(v*1e6)).join(',');
 for(const f of faces)for(let i=0;i<f.xy.length;i++){
  const j=(i+1)%f.xy.length,a=f.xy[i],b=f.xy[j],va=f.xyz[i],vb=f.xyz[j];
  const edgeKey=[key3(va),key3(vb)].sort().join('|');
  if(candidates.has(edgeKey))continue;
  const local=f.points[i],next=f.points[j],len=Math.hypot(local[0]-next[0],local[1]-next[1]);
  const axis=box?va.map((v,k)=>Math.abs(v-vb[k])).reduce((best,v,k,all)=>v>all[best]?k:best,0):null;
  const x1=X(a[0]),y1=Y(a[1]),x2=X(b[0]),y2=Y(b[1]),span=Math.hypot(x2-x1,y2-y1);
  if(span<10)continue; // skip directions pointing straight into the screen
  const samples=[.5,.35,.65].map(t=>a.map((v,k)=>v+(b[k]-v)*t));
  const at=samples.find(p=>!occluded(p,faces));if(!at)continue;
  const x=X(at[0]),y=Y(at[1]);const key=triangle?axisKey(va,vb):'';
  candidates.set(edgeKey,{len,axis,key,x,y,nx:-(y2-y1)/span,ny:(x2-x1)/span,score:span+Math.hypot(x-400,y-255)*.5});
 }
 const list=[...candidates.values()];
 const groups=box?[0,1,2].map(axis=>list.filter(c=>c.axis===axis)):triangle?wanted.map(g=>list.filter(c=>c.key===g.key)):uniqueLengths(list.map(c=>c.len)).sort((a,b)=>a-b).map(len=>list.filter(c=>Math.abs(c.len-len)<1e-7));
 const shown=new Set();
 const used=[];let out='';
 for(const group of groups){
  if(!group.length)continue;
  const {axis,len,key}=group[0],label=triangle?groupLabel(wanted.find(g=>g.key===key)):withUnit(q,box?labelValue(q,q.solid==='Cube'?'w':['w','d','h'][axis],len):approx(len)),size=24,w=label.length*size*.57+12,h=32;let best=null;
  for(const c of group)for(const sign of [1,-1])for(const gap of [27,42,57,72]){
   const x=c.x+sign*c.nx*gap,y=c.y+sign*c.ny*gap;
   if(x-w/2<8||x+w/2>792||y-h/2<(q.status?46:8)||y+h/2>(triangle?429:q.summary?439:492))continue;
   if(used.some(r=>Math.abs(x-r.x)<(w+r.w)/2+6&&Math.abs(y-r.y)<(h+r.h)/2+5))continue;
   const score=c.score+Math.hypot(x-400,y-255)*.85-gap*.8;
   if(!best||score>best.score)best={...c,lx:x,ly:y,score};
  }
  if(!best)continue;shown.add(key);const {x,y,lx,ly}=best;used.push({x:lx,y:ly,w,h});
  out+=`<g data-net-measure="edge" data-length="${len}"${box?` data-axis="${axis}"`:triangle?` data-dimension="${key}"`:''}><path d="M${x},${y} L${lx},${ly}" fill="none" stroke="#51456b" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="2.7" fill="#51456b"/><rect x="${lx-w/2}" y="${ly-h/2}" width="${w}" height="${h}" rx="4" fill="white" fill-opacity=".96" stroke="#d9d0e5"/>${txt(lx,ly,label,size)}</g>`;
 }
 if(triangle){
  // Keep all four measurements available when an edge is hidden or foreshortened,
  // without drawing leader lines through the solid to rear edges.
  const missing=wanted.filter(g=>!shown.has(g.key)), width=760/Math.max(1,missing.length);
  for(let i=0;i<missing.length;i++){
   const g=missing[i],x=20+width*(i+.5),text=g.name+': '+groupLabel(g);
   out+='<g data-net-measure="readout" data-dimension="'+g.key+'">'+txt(x,445,text,Math.min(20,width/(text.length*.55)))+'</g>';
  }
 }
 return out;
}
function measurementSummary(q){let lines;if(q.solid==='Cube')lines=[`Edge: ${fmt(q.w)} cm`];else if(q.solid==='Cuboid')lines=[`Length: ${fmt(q.w)} cm  ·  Depth: ${fmt(q.d)} cm  ·  Height: ${fmt(q.h)} cm`];else if(isPrism(q)){const c=prismSection(q);lines=[`Cross-section sides (cm): ${uniqueLengths(c.lengths).map(approx).join(' / ')}  ·  Prism length: ${fmt(q.d)} cm`];if(c.altitude!==null)lines.push(`Perpendicular cross-section height: ${approx(c.altitude)} cm`);}else lines=[`Base edge: ${fmt(q.w)} cm  ·  Slant height: ${approx(Math.hypot(q.h,q.w/2))} cm`,`Sloping edge: ${approx(Math.hypot(q.h,q.w/Math.sqrt(2)))} cm  ·  Vertical height: ${fmt(q.h)} cm`];return `<g data-net-measure="summary">${lines.map((line,i)=>txt(400,lines.length===1?474:461+23*i,line,Math.min(24,740/(line.length*.56)))).join('')}</g>`;}
function markup(input){
 const q=clean(input);if(!q)return '';if(curved(q))return curvedMarkup(q);
 const projected=projectNet(q),{X,Y,sc}=projected,flat=q.fold===0;
 const faces=q.fold===100?frontFaces(projected.faces):projected.faces;
 let out=q.status?`<g data-net-text="status">${txt(400,30,flat?'Flat net':q.fold===100?'Folded solid':'Folding · '+Math.round(q.fold)+'%',22)}</g>`:'';
 for(const f of faces.sort((a,b)=>a.depth-b.depth)){
  out+=`<polygon data-net-face="${f.i}"${f.pair!=null?` data-face-pair="${f.pair}"`:''} points="${f.xy.map(p=>`${X(p[0])},${Y(p[1])}`).join(' ')}" fill="${f.color}" stroke="#51456b" stroke-width="2.5" stroke-linejoin="round"/>`;
  if(!q.labels||!flat)continue;
  // On a triangular net the repeated end doesn't need a second block of text.
  if(q.solid==='Triangular prism'&&f.i===4)continue;
  const cx=f.xy.reduce((a,p)=>a+p[0],0)/f.xy.length,cy=f.xy.reduce((a,p)=>a+p[1],0)/f.xy.length;
  let label=f.label;if(label==='Triangle')label=`b ${fmt(q.w)} · h ${approx(Math.hypot(q.h,q.w/2))}`;
  if(label==='Cross-section'){
   const c=prismSection(q);
   if(q.solid==='Triangular prism'||q.solid==='Parallelogram prism')label='b '+labelValue(q,'w',q.w)+(q.cross==='Equilateral'&&q.letters.w?'':' · h '+labelValue(q,'h',c.altitude));
   else if(q.solid==='Trapezium prism')label=`${fmt(q.w)}, ${fmt(q.top)} · h ${fmt(q.h)}`;
   else label=c.kind;
  }
  const span=Math.max(...f.xy.map(p=>p[0]))-Math.min(...f.xy.map(p=>p[0])),height=Math.max(...f.xy.map(p=>p[1]))-Math.min(...f.xy.map(p=>p[1]));
  const size=Math.min(clamp(Math.min(span,height)*sc*.32,9,23),Math.max(8,span*sc/(Math.max(1,label.length)*.62)));
  out+=`<g data-net-measure="face">${txt(X(cx),Y(cy),label,size)}</g>`;
 }
 if(q.fold===100&&q.hiddenEdges){
  const points=f=>f.xy.map((p,i)=>[p,f.xy[(i+1)%f.xy.length]]);
  const key=p=>p.map(v=>Math.round(v*1e6)).join(',');
  const visible=faces.flatMap(points),seen=new Set(visible.map(ab=>ab.map(key).sort().join('|')));
  const screen=ab=>ab.map(p=>[Math.round(X(p[0])*100),Math.round(Y(p[1])*100)].join(',')).sort().join('|');
  const painted=new Set(visible.map(screen));
  for(const [a,b] of projected.faces.flatMap(points)){
   const k=[a,b].map(key).sort().join('|');if(seen.has(k))continue;seen.add(k);
   const screenKey=screen([a,b]);if(painted.has(screenKey)||Math.hypot(X(a[0])-X(b[0]),Y(a[1])-Y(b[1]))<1)continue;painted.add(screenKey);
   out+='<path d="M'+X(a[0])+','+Y(a[1])+' L'+X(b[0])+','+Y(b[1])+'" fill="none" stroke="#51456b" stroke-width="2" data-net-hidden-edge="" stroke-dasharray="1 6" stroke-linecap="round" stroke-opacity=".88"/>';
  }
 }
 // Keep transition frames uncluttered: edges have a stable physical direction once the fold is complete.
 if(q.labels&&q.fold===100&&q.foldedLabels!=='off')out+=edgeMeasurements(q,{...projected,faces});
 return out+(q.summary&&!Object.values(q.letters).some(Boolean)?measurementSummary(q).replaceAll('cm',()=>xml(q.unit)):'');
}
function crossSection(q){
 const cleanQ=clean(q);if(!cleanQ||curved(cleanQ))return null;
 const model={...cleanQ,fold:100};const pr=projectNet(model),faces=pr.faces;
 const axis=['x','y','z'].includes(q.sliceAxis)?q.sliceAxis:'z',idx={x:0,y:1,z:2}[axis];
 const all=faces.flatMap(f=>f.xyz),lo=Math.min(...all.map(p=>p[idx])),hi=Math.max(...all.map(p=>p[idx]));
 const t=clamp(Number.isFinite(+q.slicePosition)?+q.slicePosition:50,1,99)/100,level=lo+(hi-lo)*t;
 const pts=[];
 const add=(xyz,xy)=>{if(!pts.some(p=>Math.hypot(p.xy[0]-xy[0],p.xy[1]-xy[1])<.01))pts.push({xyz,xy});};
 for(const f of faces)for(let i=0;i<f.xyz.length;i++){
  const a=f.xyz[i],b=f.xyz[(i+1)%f.xyz.length],pa=f.xy[i],pb=f.xy[(i+1)%f.xy.length],da=a[idx]-level,db=b[idx]-level;
  if(Math.abs(da)<1e-8)add(a,pa);
  if(da*db< -1e-12){const u=da/(da-db);add(a.map((v,k)=>v+(b[k]-v)*u),pa.map((v,k)=>v+(pb[k]-v)*u));}
 }
 if(pts.length<3)return {axis,level,points:[],path:'',flat:[],label:'No intersection at this position'};
 const centre=pts.reduce((a,p)=>[a[0]+p.xy[0]/pts.length,a[1]+p.xy[1]/pts.length],[0,0]);pts.sort((a,b)=>Math.atan2(a.xy[1]-centre[1],a.xy[0]-centre[0])-Math.atan2(b.xy[1]-centre[1],b.xy[0]-centre[0]));
 const poly=pts.map(p=>p.xy.map(v=>v.toFixed(2)).join(',')).join(' ');
 const xs=pts.map(p=>p.xyz[0]),ys=pts.map(p=>p.xyz[1]),zs=pts.map(p=>p.xyz[2]);
 return {axis,level,points:pts.map(p=>({...p,screen:[pr.X(p.xy[0]),pr.Y(p.xy[1])]})),poly,label:`${pts.length}-sided cross-section`,bounds:{x:[Math.min(...xs),Math.max(...xs)],y:[Math.min(...ys),Math.max(...ys)],z:[Math.min(...zs),Math.max(...zs)]}};
}
async function png(q){let url;try{url=URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 800 500"><rect width="800" height="500" fill="white"/>${markup(q)}</svg>`],{type:'image/svg+xml'}));const im=new Image();im.src=url;await im.decode();const c=document.createElement('canvas');c.width=1600;c.height=1000;c.getContext('2d').drawImage(im,0,0);return c.toDataURL('image/png');}finally{if(url)URL.revokeObjectURL(url)}}
window.EmmyNets={kinds,defaults,clean,markup,png,projectNet,makeSolid,prismSection,crossSection,frontFaces,curved,canUnfold,noNetText};})();
