/* Emmy v1.0 · local PDF section importer (bordered-table MVP)
   PDF pages are rendered and processed in this browser tab. The PDF bytes are never uploaded. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const PDFJS_VERSION='4.10.38';
let pdfjsPromise=null, pending=[];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function loadPdfJs(){
  if(!pdfjsPromise){
    pdfjsPromise=import(`https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build/pdf.min.mjs`).then(pdfjs=>{
      pdfjs.GlobalWorkerOptions.workerSrc=`https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build/pdf.worker.min.mjs`;
      return pdfjs;
    }).catch(err=>{pdfjsPromise=null;throw new Error('Emmy could not load its PDF reader. Check that your browser can access cdn.jsdelivr.net, or ask your IT team to allow it.');});
  }
  return pdfjsPromise;
}
function groupRows(rows){
  const groups=[]; for(const y of rows){const last=groups[groups.length-1];if(last&&y-last[last.length-1]<=3)last.push(y);else groups.push([y]);}
  return groups.map(g=>Math.round(g.reduce((a,b)=>a+b,0)/g.length));
}
function detectSections(canvas){
  const ctx=canvas.getContext('2d',{willReadFrequently:true}),{width:w,height:h}=canvas;
  const pixels=ctx.getImageData(0,0,w,h).data, x0=Math.floor(w*.025),x1=Math.ceil(w*.975), span=x1-x0, hits=[];
  for(let y=0;y<h;y++){
    let dark=0; const off=y*w*4;
    for(let x=x0;x<x1;x++){const p=off+x*4;if(pixels[p]<105&&pixels[p+1]<105&&pixels[p+2]<105)dark++;}
    if(dark>=span*.56)hits.push(y);
  }
  const lines=groupRows(hits).filter(y=>y>h*.015&&y<h*.985);
  const edges=[0,...lines,h], regions=[];
  for(let i=0;i<edges.length-1;i++){
    let top=edges[i],bottom=edges[i+1];
    if(bottom-top<h*.075)continue;
    const pad=Math.max(2,Math.round(h*.004));
    top=Math.max(0,top+(i===0?0:pad));bottom=Math.min(h,bottom-(i===edges.length-2?0:pad));
    if(bottom-top>h*.07)regions.push({top,bottom,sourceTop:top,sourceBottom:bottom});
  }
  return regions.length?regions:[{top:0,bottom:h,sourceTop:0,sourceBottom:h}];
}
async function pageCanvas(page){
  const base=page.getViewport({scale:1}),scale=Math.min(2,1800/Math.max(base.width,base.height));
  const viewport=page.getViewport({scale:Math.max(1.2,scale)}),canvas=document.createElement('canvas');
  canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
  await page.render({canvasContext:canvas.getContext('2d',{alpha:false}),viewport,background:'#ffffff'}).promise;
  return canvas;
}
async function openPdf(file){
  if(file.size>80*1024*1024)throw new Error('This PDF is over 80 MB. Try a smaller file or split it into smaller PDFs.');
  const pdfjs=await loadPdfJs(),data=new Uint8Array(await file.arrayBuffer());
  return pdfjs.getDocument({data}).promise;
}
async function analyseRange(doc,from,to,fileName){
  const found=[],total=to-from+1,batchSize=5;
  window.emmyPdfDialog?.(`<p class="muted">Analysing <strong>${esc(fileName)}</strong>, pages ${from}–${to}. Emmy processes five pages at a time in your browser.</p><div class="pdf-progress"><div class="pdf-progress-track"><span id="pdfProgressFill"></span></div><p id="pdfProgressText" class="muted">Preparing page ${from} of ${to}…</p></div><div class="dialog-actions"><button id="pdfStop">Cancel</button></div>`);
  let cancelled=false;$('pdfStop').onclick=()=>{cancelled=true;window.emmyPdfClose?.();};
  for(let batchStart=from;batchStart<=to;batchStart+=batchSize){
    if(cancelled)throw new Error('PDF import cancelled.');
    const batchEnd=Math.min(to,batchStart+batchSize-1);
    for(let n=batchStart;n<=batchEnd;n++){
      if(cancelled)throw new Error('PDF import cancelled.');
      const canvas=await pageCanvas(await doc.getPage(n));
      const regions=detectSections(canvas);
      regions.forEach((r,i)=>found.push({page:n,index:i+1,canvas,top:r.top,bottom:r.bottom,checked:true,ratio:canvas.width/(r.bottom-r.top)}));
      const done=n-from+1,fill=$('pdfProgressFill'),label=$('pdfProgressText');
      if(fill)fill.style.width=`${done/total*100}%`;
      if(label)label.textContent=`Processed page ${n} of ${to} · ${found.length} sections found`;
    }
    await new Promise(resolve=>setTimeout(resolve,0));
  }
  return found;
}
function cropData(region){
  // Keep the detected section intact here; full-slide 16:9 centre-cropping is applied by the slide renderer.
  const source=region.canvas,sx=0,sy=0;
  const sw=source.width,sh=Math.max(1,region.bottom-region.top);
  const c=document.createElement('canvas');c.width=sw;c.height=sh;
  c.getContext('2d').drawImage(source,sx,region.top+sy,sw,sh,0,0,sw,sh);
  return c.toDataURL('image/jpeg',.94);
}
function renderPreview(){
  const host=$('pdfSectionPreview');if(!host)return;
  host.innerHTML=pending.map((r,i)=>`<article class="pdf-region-card" data-region="${i}"><label class="pdf-region-head"><input type="checkbox" data-pdf-check="${i}" ${r.checked?'checked':''}><strong>Page ${r.page} · Section ${r.index}</strong><span>${Math.round((r.bottom-r.top)/r.canvas.height*100)}% page height</span></label><div class="pdf-region-thumb"><img alt="Preview of page ${r.page}, section ${r.index}" src="${cropData(r)}"></div><div class="pdf-region-adjust"><label>Top <input type="range" min="0" max="${r.canvas.height-1}" value="${r.top}" data-pdf-top="${i}"></label><label>Bottom <input type="range" min="1" max="${r.canvas.height}" value="${r.bottom}" data-pdf-bottom="${i}"></label></div></article>`).join('');
  host.querySelectorAll('[data-pdf-check]').forEach(el=>el.onchange=()=>{pending[+el.dataset.pdfCheck].checked=el.checked;});
  host.querySelectorAll('[data-pdf-top]').forEach(el=>el.oninput=()=>{const r=pending[+el.dataset.pdfTop];r.top=Math.min(+el.value,r.bottom-40);updateThumb(+el.dataset.pdfTop);});
  host.querySelectorAll('[data-pdf-bottom]').forEach(el=>el.oninput=()=>{const r=pending[+el.dataset.pdfBottom];r.bottom=Math.max(+el.value,r.top+40);updateThumb(+el.dataset.pdfBottom);});
}
function updateThumb(i){const r=pending[i],card=document.querySelector(`[data-region="${i}"]`);if(!card)return;card.querySelector('.pdf-region-thumb img').src=cropData(r);}
function openReview(regions,fileName){
  pending=regions;const selectedCount=regions.filter(r=>r.checked).length;
  const html=`<p class="muted">Emmy has found ${regions.length} possible section${regions.length===1?'':'s'} in <strong>${esc(fileName)}</strong>. Review the crops, untick anything you don't want, and adjust the top or bottom if needed. Imported sections are fitted proportionally within the full 16:9 slide; blank space is fine. The selected section is stretched to fill the slide; the original left and right page edges are simply included as part of the image.</p><p class="muted">This first version looks for strong horizontal table borders. It may treat a page without clear borders as one section.</p><div id="pdfSectionPreview" class="pdf-section-preview"></div><div class="dialog-actions"><button id="pdfCancel">Cancel</button><button id="pdfCreate" class="primary">Create ${selectedCount} slide${selectedCount===1?'':'s'}</button></div>`;
  window.emmyPdfDialog?.(html);
  $('pdfCancel').onclick=()=>{window.emmyPdfClose?.();pending=[];};
  const updateCount=()=>{const n=pending.filter(r=>r.checked).length;$('pdfCreate').textContent=`Create ${n} slide${n===1?'':'s'}`;$('pdfCreate').disabled=n===0;};
  $('pdfCreate').onclick=()=>{try{const chosen=pending.filter(r=>r.checked);if(!chosen.length)return;const items=chosen.map(r=>({src:cropData(r),ratio:16/9}));const count=window.emmyCreateSlidesFromPdf(items);window.emmyPdfClose?.();toast(`${count} slide${count===1?'':'s'} created from PDF sections`);pending=[];}catch(err){console.error('PDF slide creation failed',err);toast(err.message||'Could not create slides');}};
  $('pdfSectionPreview').addEventListener('change',e=>{if(e.target.matches('[data-pdf-check]'))updateCount();});
  renderPreview();updateCount();
}
async function startImport(file){
  if(!file)return;
  if(file.type!=='application/pdf'&&!file.name.toLowerCase().endsWith('.pdf'))return toast('Choose a PDF file.');
  try{
    toast('Opening PDF locally…');
    const doc=await openPdf(file),max=doc.numPages;
    window.emmyPdfDialog?.(`<p class="muted">Choose which pages contain the lesson you want to import from <strong>${esc(file.name)}</strong>. The PDF has ${max} page${max===1?'':'s'}.</p><div class="pdf-range-grid"><label>From page<input id="pdfFrom" type="number" min="1" max="${max}" value="1"></label><label>To page<input id="pdfTo" type="number" min="1" max="${max}" value="${Math.min(max,10)}"></label></div><p id="pdfRangeError" class="muted" role="alert"></p><p class="muted">Only this range will be analysed. Emmy works through five pages at a time, then lets you review the detected sections before creating slides.</p><div class="dialog-actions"><button id="pdfRangeCancel">Cancel</button><button id="pdfRangeGo" class="primary">Find sections</button></div>`);
    $('pdfRangeCancel').onclick=()=>window.emmyPdfClose?.();
    $('pdfRangeGo').onclick=async()=>{
      const from=Number($('pdfFrom').value),to=Number($('pdfTo').value),err=$('pdfRangeError');
      if(!Number.isInteger(from)||!Number.isInteger(to)||from<1||to<from||to>max){err.textContent=`Enter a valid range between pages 1 and ${max}.`;return;}
      $('pdfRangeGo').disabled=true;
      try{const regions=await analyseRange(doc,from,to,file.name);if(!regions.length)throw new Error('No sections were found in that page range.');openReview(regions,file.name);}
      catch(e){window.emmyPdfClose?.();toast(e.message||'Could not analyse this PDF.');}
    };
  }catch(err){toast(err.message||'Could not read this PDF.');}
}
function install(){
  const toolbar=document.querySelector('.toolbar-group[aria-label="Add content"]');if(!toolbar||$('importPdfSections'))return;
  const btn=document.createElement('button');btn.id='importPdfSections';btn.type='button';btn.textContent='▤';btn.setAttribute('aria-label','Import PDF sections');btn.title='Import PDF sections · Split bordered worksheet sections into individual slides';btn.classList.add('toolbar-icon-button');
  const input=document.createElement('input');input.type='file';input.accept='application/pdf,.pdf';input.hidden=true;input.id='pdfSectionsInput';
  btn.onclick=()=>input.click();input.onchange=()=>{startImport(input.files?.[0]);input.value='';};toolbar.append(btn);toolbar.append(input);
  const style=document.createElement('style');style.textContent=`.pdf-range-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}.pdf-range-grid label{display:grid;gap:5px;font-size:13px}.pdf-range-grid input{width:100%;padding:9px;border:1px solid var(--line,#ddd);border-radius:8px;background:var(--surface,#fff);color:inherit}.pdf-progress-track{height:9px;background:var(--surface-2,#eee);border-radius:99px;overflow:hidden}.pdf-progress-track span{display:block;width:0;height:100%;background:var(--accent,#8060b5);transition:width .12s}.pdf-section-preview{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;max-height:55vh;overflow:auto;padding:3px}.pdf-region-card{border:1px solid var(--line,#ddd);border-radius:12px;padding:10px;min-width:0}.pdf-region-head{display:flex;align-items:center;gap:7px;font-size:13px}.pdf-region-head span{margin-left:auto;color:var(--muted,#666);font-size:11px}.pdf-region-thumb{height:180px;background:#f5f3f8;border-radius:8px;margin:9px 0;display:flex;align-items:center;justify-content:center;overflow:hidden}.pdf-region-thumb img{width:100%;height:100%;object-fit:contain}.pdf-region-adjust{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pdf-region-adjust label{font-size:12px;display:grid;gap:4px}.pdf-region-adjust input{width:100%;min-width:0}@media(max-width:600px){.pdf-section-preview{grid-template-columns:1fr}}`;
  document.head.append(style);
}
window.addEventListener('DOMContentLoaded',install);
window.emmyPdfDialog=html=>{const d=$('dialog');$('dialogTitle').textContent='Import PDF sections';$('dialogBody').innerHTML=html;d.showModal();};
window.emmyPdfClose=()=>{const d=$('dialog');if(d.open)d.close();};
})();
