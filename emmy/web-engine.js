'use strict';
// All processing is in this tab. No application API or external CDN.
window.MathJax={startup:{typeset:false},tex:{packages:['base','ams'],maxBuffer:3000},svg:{fontCache:'none'},options:{enableMenu:false}};
async function webEquation(latex){
 let tex=String(latex||'').trim().replace(/□/g,'\\mathrel{\\small\\square}').replace(/\\square\b/g,(m,off,s)=>/\\(?:small|scriptstyle|footnotesize)\s*$/.test(s.slice(0,off))?m:'\\mathrel{\\small\\square}').replace(/^\\\[|\\\]$/g,'').replace(/^\$+|\$+$/g,'');
 if(!tex||tex.length>1500)throw Error('Enter a shorter equation');
 await MathJax.startup.promise;
 let node=MathJax.tex2svg(tex,{display:true}),svg=node.querySelector('svg');
 if(!svg||node.querySelector('[data-mml-node="merror"]'))throw Error('Unsupported or invalid LaTeX');
 let vb=svg.getAttribute('viewBox').split(/\s+/).map(Number),ratio=vb[2]/vb[3];if(!(ratio>0&&Number.isFinite(ratio)))throw Error('Invalid equation dimensions');
 let width=Math.max(1,Math.min(1800,Math.round(240*ratio))),height=Math.max(1,Math.round(width/ratio));if(height>1200){width=Math.max(1,Math.round(width*1200/height));height=1200;}
 svg.setAttribute('width',width);svg.setAttribute('height',height);svg.setAttribute('color','#171923');svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
 let url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}));try{let im=await loadImage(url),c=document.createElement('canvas');c.width=width;c.height=height;c.getContext('2d').drawImage(im,0,0);return {src:c.toDataURL('image/png'),width,height}}finally{URL.revokeObjectURL(url)}
}
async function webExport(kind,images,notes,links=[]){
 if(kind==='pptx'){if(typeof PptxGenJS==='undefined'){await new Promise((resolve,reject)=>{let s=document.createElement('script');s.src='./vendor/pptxgen.js?v=417';s.onload=resolve;s.onerror=()=>reject(Error('Could not load PowerPoint exporter'));document.head.append(s)});}let p=new PptxGenJS();p.layout='LAYOUT_WIDE';for(let i=0;i<images.length;i++){let s=p.addSlide();s.addImage({data:images[i],x:0,y:0,w:13.333333,h:7.5});for(const l of links[i]||[])s.addShape(p.ShapeType.rect,{x:l.x/960*13.333333,y:l.y/540*7.5,w:l.w/960*13.333333,h:l.h/540*7.5,fill:{color:'FFFFFF',transparency:100},line:{color:'FFFFFF',transparency:100},hyperlink:{url:l.url}});if(notes[i])s.addNotes(notes[i]);}return await p.write({outputType:'blob'});}
 if(kind!=='pdf')throw Error('Unsupported export');
 // Minimal PDF writer for JPEG-backed 16:9 pages. Byte offsets are tracked exactly.
 let chunks=[],offset=0,refs=[0],enc=new TextEncoder(),add=v=>{let b=typeof v==='string'?enc.encode(v):v;chunks.push(b);offset+=b.length},obj=(id,body)=>{refs[id]=offset;add(`${id} 0 obj\n`);body();add('\nendobj\n')};
 add('%PDF-1.4\n% emmy\n');obj(1,()=>add('<< /Type /Catalog /Pages 2 0 R >>'));obj(2,()=>add(`<< /Type /Pages /Count ${images.length} /Kids [${images.map((_,i)=>`${3+i*3} 0 R`).join(' ')}] >>`));
 for(let i=0;i<images.length;i++){let im=await loadImage(images[i]),c=document.createElement('canvas');c.width=1920;c.height=1080;let ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,1920,1080);ctx.drawImage(im,0,0,1920,1080);let raw=atob(c.toDataURL('image/jpeg',.96).split(',')[1]),bytes=Uint8Array.from(raw,x=>x.charCodeAt(0)),id=3+i*3;
 let annotationObjects=(links[i]||[]).map(l=>{let hex=Array.from(enc.encode(l.url),b=>b.toString(16).padStart(2,'0')).join('');return `<< /Type /Annot /Subtype /Link /Rect [${l.x} ${540-l.y-l.h} ${l.x+l.w} ${540-l.y}] /Border [0 0 0] /A << /S /URI /URI <${hex}> >> >>`});let firstAnnotation=3+images.length*3+links.slice(0,i).reduce((n,a)=>n+a.length,0);let annots=annotationObjects.map((_,j)=>`${firstAnnotation+j} 0 R`).join(' ');
 obj(id,()=>add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 960 540] ${annots?' /Annots ['+annots+'] ':''} /Resources << /XObject << /Im0 ${id+1} 0 R >> >> /Contents ${id+2} 0 R >>`));obj(id+1,()=>{add(`<< /Type /XObject /Subtype /Image /Width 1920 /Height 1080 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`);add(bytes);add('\nendstream')});let commands='q\n960 0 0 540 0 0 cm\n/Im0 Do\nQ\n';obj(id+2,()=>add(`<< /Length ${commands.length} >>\nstream\n${commands}endstream`));annotationObjects.forEach((a,j)=>obj(firstAnnotation+j,()=>add(a)));}
 let start=offset;add(`xref\n0 ${refs.length}\n0000000000 65535 f \n`);for(let i=1;i<refs.length;i++)add(`${String(refs[i]).padStart(10,'0')} 00000 n \n`);add(`trailer\n<< /Size ${refs.length} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`);return new Blob(chunks,{type:'application/pdf'});
}
