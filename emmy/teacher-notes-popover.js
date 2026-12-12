(()=>{
  const button=document.getElementById('toggleTeacherNotes');
  const panel=document.getElementById('teacherNotesPopover');
  const close=document.getElementById('closeTeacherNotes');
  const field=document.getElementById('notes');
  if(!button||!panel||!close||!field)return;
  const setOpen=open=>{panel.hidden=!open;button.setAttribute('aria-expanded',String(open));if(open)requestAnimationFrame(()=>field.focus());};
  button.addEventListener('click',()=>setOpen(panel.hidden));
  close.addEventListener('click',()=>{setOpen(false);button.focus();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden){setOpen(false);button.focus();}});
  document.addEventListener('pointerdown',event=>{if(panel.hidden)return;if(!panel.contains(event.target)&&!button.contains(event.target))setOpen(false);});
})();
