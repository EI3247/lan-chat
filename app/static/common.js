/* LAN Chat 公共前端工具（聊天页 / 网盘页 / 后台页共用，须在页面脚本之前加载） */
const $=s=>document.querySelector(s);
const fileStore=new Map();
const FI_EXT={apk:'apk',apks:'apk',apkm:'apk',xapk:'apk',aab:'apk',ipa:'apk',exe:'exe',com:'exe',bat:'exe',cmd:'exe',msi:'pkg',deb:'pkg',rpm:'pkg',pkg:'pkg',dmg:'pkg',apkpure:'apk',zip:'zip',rar:'zip','7z':'zip',tar:'zip',gz:'zip',tgz:'zip',bz2:'zip',xz:'zip',zst:'zip',jar:'zip',war:'zip',pdf:'pdf',doc:'doc',docx:'doc',rtf:'doc',odt:'doc',wps:'doc',xls:'xls',xlsx:'xls',csv:'xls',ods:'xls',et:'xls',ppt:'ppt',pptx:'ppt',odp:'ppt',dps:'ppt',txt:'txt',md:'txt',log:'txt',ini:'txt',conf:'txt',cfg:'txt',nfo:'txt',srt:'txt',ass:'txt',vtt:'txt',text:'txt',py:'code',js:'code',mjs:'code',ts:'code',jsx:'code',tsx:'code',java:'code',c:'code',cc:'code',cpp:'code',h:'code',hpp:'code',cs:'code',go:'code',rs:'code',php:'code',rb:'code',lua:'code',json:'code',xml:'code',html:'code',htm:'code',css:'code',scss:'code',vue:'code',sh:'code',bash:'code',zsh:'code',ps1:'code',toml:'code',yml:'code',yaml:'code',patch:'code',diff:'code',png:'img',jpg:'img',jpeg:'img',gif:'img',webp:'img',bmp:'img',avif:'img',svg:'img',heic:'img',heif:'img',ico:'img',mp4:'vid',mkv:'vid',avi:'vid',mov:'vid',webm:'vid',flv:'vid',wmv:'vid',m4v:'vid',rmvb:'vid',mpg:'vid',mpeg:'vid','3gp':'vid',mp3:'aud',wav:'aud',flac:'aud',aac:'aud',ogg:'aud',m4a:'aud',wma:'aud',opus:'aud',ape:'aud',ttf:'font',otf:'font',woff:'font',woff2:'font',eot:'font',db:'db',sqlite:'db',sqlite3:'db',sql:'db',mdb:'db',accdb:'db',iso:'iso',img:'iso',cue:'iso',nrg:'iso',vcd:'iso',key:'key',pem:'key',crt:'key',cer:'key',pfx:'key',p12:'key',pub:'key',ppk:'key'};

/* 来自 files.js: fiIcon */
function fiIcon(name,kind){var m=String(name||'').toLowerCase().match(/\.([a-z0-9]{1,8})$/);var k=m?FI_EXT[m[1]]:'';return '/static/icons/'+(k||(kind==='image'?'img':kind==='video'?'vid':kind==='audio'?'aud':kind==='text'?'txt':'file'))+'.svg'}

/* 来自 files.js: fiImg */
function fiImg(name,kind,cls){return '<img class="fi-svg'+(cls?' '+cls:'')+'" src="'+fiIcon(name,kind)+'" alt="" loading="lazy" draggable="false">'}

/* 来自 files.js: fileKindIcon */
function fileKindIcon(kind,name){return fiImg(name,kind)}

/* 来自 app.js: toast */
function toast(t){const e=$('#toast'); e.textContent=t; e.classList.remove('hidden'); setTimeout(()=>e.classList.add('hidden'),1800)}

/* 来自 app.js: pad2 */
function pad2(n){return n<10?"0"+n:""+n}

/* 来自 app.js: fmt */
function fmt(ts){try{let d=new Date(ts);if(isNaN(d.getTime()))return ts;return d.getFullYear()+"/"+(d.getMonth()+1)+"/"+d.getDate()+" "+pad2(d.getHours())+":"+pad2(d.getMinutes());}catch(e){return ts}}

/* 来自 app.js: size */
function size(n){if(n==null)return''; const u=['B','KB','MB','GB','TB']; let i=0; while(n>=1024&&i<u.length-1){n/=1024;i++} return `${n.toFixed(i?1:0)} ${u[i]}`}

/* 来自 app.js: errText */
function errText(e){let m=e&&e.message?e.message:''; try{const j=JSON.parse(m); if(j&&j.detail) return j.detail}catch{} return m}

/* 来自 app.js: highlightAndScrollTo */
function highlightAndScrollTo(el){
  if(!el) return;
  const target = el.closest('.media-card, .file-item, .file-card, .bubble, .message, .admin-file-item, .admin-msg-item, tr') || el;
  requestAnimationFrame(()=>{
    target.scrollIntoView({behavior:'smooth',block:'center'});
    target.classList.remove('item-highlight-pulse');
    void target.offsetWidth;
    target.classList.add('item-highlight-pulse');
    setTimeout(()=>target.classList.remove('item-highlight-pulse'),1800);
  });
}

/* 来自 files.js: bindContainedScroll */
function bindContainedScroll(el){if(!el||el.dataset.containedScrollBound)return;el.dataset.containedScrollBound='1';let lastY=0;el.addEventListener('touchstart',e=>{lastY=e.touches[0].clientY},{passive:true});el.addEventListener('touchmove',e=>{const y=e.touches[0].clientY,dy=y-lastY;lastY=y;const atTop=el.scrollTop<=0,atBottom=el.scrollTop+el.clientHeight>=el.scrollHeight-1;if((atTop&&dy>0)||(atBottom&&dy<0))e.preventDefault();e.stopPropagation()},{passive:false});el.addEventListener('wheel',e=>{const atTop=el.scrollTop<=0,atBottom=el.scrollTop+el.clientHeight>=el.scrollHeight-1;if((atTop&&e.deltaY<0)||(atBottom&&e.deltaY>0))e.preventDefault();e.stopPropagation()},{passive:false})}

/* 来自 app.js: setModalLock */
function setModalLock(){ const open=!!document.querySelector('dialog[open]'); if(open){ if(!document.body.classList.contains('modal-open')) modalScrollY=window.scrollY||document.documentElement.scrollTop||0; document.documentElement.classList.add('modal-open'); document.body.classList.add('modal-open'); document.body.style.top=`-${modalScrollY}px`; } else { document.documentElement.classList.remove('modal-open'); document.body.classList.remove('modal-open'); document.body.style.top=''; if(modalScrollY) window.scrollTo(0,modalScrollY); modalScrollY=0; } }

/* 来自 app.js: showDialog */
function showDialog(d){ if(!d) return; try{ if(d.open) d.close(); d.showModal(); }catch(e){ d.setAttribute('open',''); d.style.display='flex'; } setModalLock(); bindStableEditorScroll(d) }

/* 来自 app.js: closeDialog */
function closeDialog(d){ if(!d) return; try{ d.close(); }catch(e){ d.removeAttribute('open'); d.style.display='none'; } setModalLock() }

/* 来自 files.js: bindStableEditorScroll */
function bindStableEditorScroll(root=document){ root.querySelectorAll?.('#textFileContent,#composeText').forEach(el=>{ if(el.dataset.stableScrollBound)return; el.dataset.stableScrollBound='1'; let lastX=0,lastY=0; el.addEventListener('touchstart',e=>{lastX=e.touches[0].clientX;lastY=e.touches[0].clientY},{passive:true}); el.addEventListener('touchmove',e=>{ const t=e.touches[0], x=t.clientX, y=t.clientY, dx=x-lastX, dy=y-lastY; lastX=x; lastY=y; const horizontal=Math.abs(dx)>Math.abs(dy); const atLeft=el.scrollLeft<=0, atRight=el.scrollLeft+el.clientWidth>=el.scrollWidth-1; const atTop=el.scrollTop<=0, atBottom=el.scrollTop+el.clientHeight>=el.scrollHeight-1; if(horizontal){ if((atLeft&&dx>0)||(atRight&&dx<0)) e.preventDefault(); e.stopPropagation(); return; } if((atTop&&dy>0)||(atBottom&&dy<0)) e.preventDefault(); e.stopPropagation(); },{passive:false}); el.addEventListener('wheel',e=>{ const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY); const atLeft=el.scrollLeft<=0, atRight=el.scrollLeft+el.clientWidth>=el.scrollWidth-1; const atTop=el.scrollTop<=0, atBottom=el.scrollTop+el.clientHeight>=el.scrollHeight-1; if(horizontal){ if((atLeft&&e.deltaX<0)||(atRight&&e.deltaX>0)) e.preventDefault(); e.stopPropagation(); return; } if((atTop&&e.deltaY<0)||(atBottom&&e.deltaY>0)) e.preventDefault(); e.stopPropagation(); },{passive:false}); }); }

/* 来自 files.js: highlightCodeSyntax */
function highlightCodeSyntax(code, ext){
  let esc = escapeHtml(code);
  if(ext === 'json'){
    return esc.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, match => {
      let cls = 'hl-num';
      if(/^"/.test(match)){ cls = /:$/.test(match) ? 'hl-key' : 'hl-str'; }
      else if(/true|false/.test(match)){ cls = 'hl-bool'; }
      else if(/null/.test(match)){ cls = 'hl-null'; }
      return `<span class="${cls}">${match}</span>`;
    });
  }
  return esc
    .replace(/(#|\/\/)(.*)$/gm, '<span class="hl-cmt">$&</span>')
    .replace(/(["'`])(?:(?=(\\?))\2.)*?\1/g, '<span class="hl-str">$&</span>')
    .replace(/\b(def|class|function|const|let|var|return|if|else|elif|for|while|import|from|export|async|await|try|catch|except|finally|public|private|static|void|int|str|bool|SELECT|INSERT|UPDATE|DELETE|FROM|WHERE)\b/g, '<span class="hl-kw">$&</span>')
    .replace(/\b(\d+)\b/g, '<span class="hl-num">$&</span>');
}

/* 来自 files.js: fileInfoMarkup */
function fileInfoMarkup(f,rows,openUrl,downUrl){const kv=rows.map(([k,v])=>`<div class="info-row"><span>${esc(k)}</span><code>${esc(v||'')}</code></div>`).join('');return `<form method="dialog" class="dialog-card wide file-info-card" onsubmit="event.preventDefault()"><div class="file-info-head"><div class="file-info-badge">${fileKindIcon(f.kind,f.name)}</div><div class="file-info-title"><h2>${esc(f.name||'文件详情')}</h2><p>${esc(f.kind||'file')} · ${size(f.size||0)} · ${esc(f.uploader||'未知用户')}</p></div></div><div class="file-info-scroll"><div class="file-info-grid">${kv}</div></div><div class="dialog-actions"><button value="cancel" class="ghost">关闭</button><a class="ghost" href="${openUrl}" target="_blank" rel="noopener">打开</a><a class="primary" href="${downUrl}" download>下载</a></div></form>`}

/* 来自 app.js: setTextFileMode */
function setTextFileMode(mode){
  const dlg=$('#textFileDialog'), ta=$('#textFileContent'), wrap=$('#textFileCodeViewer'); if(!dlg||!ta)return;
  const edit=mode==='edit'; dlg.dataset.mode=edit?'edit':'view'; ta.readOnly=!edit;
  if(wrap) wrap.style.display = edit ? 'none' : 'block';
  ta.style.display = edit ? 'block' : 'none';
  $('#textFileTitle')?.classList.toggle('editing-title',edit);
  document.querySelectorAll('[data-text-view]').forEach(x=>{if(x.id==='editTextFile'&&dlg.dataset.isOwner==='0'){x.classList.add('hidden')}else{x.classList.toggle('hidden',edit)}});
  document.querySelectorAll('[data-text-edit]').forEach(x=>x.classList.toggle('hidden',!edit));
}

/* 来自 app.js: openTextFile */
async function openTextFile(fid){
  try{
    const d=await api(`/api/file/${fid}/text`); const dlg=$('#textFileDialog'), ta=$('#textFileContent'), code=$('#textFileCode'), wrap=$('#textFileCodeViewer');
    dlg.dataset.fid=fid; dlg.dataset.isOwner=d.is_owner?'1':'0'; dlg.dataset.original=d.content; dlg.dataset.fileName=d.name;
    $('#textFileTitle').textContent=d.name; $('#textFileMeta').textContent=`${size(d.size)} · ${d.encoding}`;
    ta.value=d.content;
    const ext = (d.name||'').split('.').pop().toLowerCase();
    if(code) code.innerHTML = highlightCodeSyntax(d.content, ext);
    setTextFileMode('view');
    showDialog(dlg);
  }catch(e){toast('文本文件打开失败')}
}

/* 来自 files.js: bindTextFileDialog */
function bindTextFileDialog(afterSave){document.querySelectorAll('.dialog button[value="cancel"]').forEach(btn=>btn.addEventListener('click',e=>{e.preventDefault();closeDialog(btn.closest('dialog'))}));document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',setModalLock));$('#closeTextFile')&&($('#closeTextFile').onclick=()=>closeDialog($('#textFileDialog')));$('#editTextFile')&&($('#editTextFile').onclick=()=>setTextFileMode('edit'));$('#cancelTextFile')&&($('#cancelTextFile').onclick=()=>{const dlg=$('#textFileDialog'),ta=$('#textFileContent');if(!confirm('确定放弃本次修改？'))return;ta.value=dlg.dataset.original||'';setTextFileMode('view')});$('#saveTextFile')&&($('#saveTextFile').onclick=async()=>{if(!confirm('确定保存修改？'))return;const dlg=$('#textFileDialog'),fid=dlg.dataset.fid,ta=$('#textFileContent');await api(`/api/file/${fid}/text`,{method:'PATCH',body:JSON.stringify({content:ta.value})});dlg.dataset.original=ta.value;toast('文本文件已保存');setTextFileMode('view');afterSave&&afterSave()})}

/* 来自 app.js: openLightboxFromImg */
function openLightboxFromImg(imgEl, container){
  const sel = imgEl.hasAttribute('data-img-open') ? '[data-img-open]' : 'img.zoomable';
  const imgs=[...(container||document).querySelectorAll(sel)];
  const list=imgs.map(im=>im.dataset.imgOpen||im.dataset.full||im.src);
  let idx=imgs.indexOf(imgEl); if(idx<0) idx=0;
  openLightbox(list[idx]||imgEl.dataset.imgOpen||imgEl.dataset.full||imgEl.src, document.body, false, list, idx, imgs);
}

/* 来自 app.js: openLightbox */
function openLightbox(src, mount=document.body, round=false, gallery=null, gIndex=0, imgEls=null){
  let old=document.querySelector('.lightbox'); if(old){old.remove();}
  document.documentElement.classList.add('lightbox-open'); document.body.classList.add('lightbox-open');
  
  let zoom=1, x=0, y=0, pointers=new Map(), dragStart=null, pinchStart=null, tapStart=null, clickTimer=null;
  let isSwiping=false, isTransitioning=false;
  const gList=Array.isArray(gallery)&&gallery.length?gallery:[src]; let gPos=Math.max(0,Math.min(gIndex,gList.length-1));
  const gEls=Array.isArray(imgEls)&&imgEls.length===gList.length?imgEls:null;
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));

  let box=document.createElement('div'); box.className='lightbox'+(round?' lightbox-round':'');
  const counter=gList.length>1?`<span class="lightbox-counter-inline"><span>${gPos+1}</span>/${gList.length}</span>`:'';
  const navBtns=gList.length>1?`<button class="lightbox-nav prev" data-gprev aria-label="上一张">‹</button><button class="lightbox-nav next" data-gnext aria-label="下一张">›</button>`:'';
  const locateBtn=`<button data-glocate title="定位到原图位置">📍</button>`;

  // 3 槽平移轨道：-100vw - gap(24px) | 0 | 100vw + gap(24px)
  box.innerHTML=`<div class="lightbox-tools">${locateBtn}${counter}<button data-zout title="缩小">−</button><button data-zreset title="重置">100%</button><button data-zin title="放大">＋</button><button class="lightbox-close" title="关闭">×</button></div>${navBtns}<div class="lightbox-viewport"><div class="lightbox-track"><div class="lightbox-slot slot-prev"></div><div class="lightbox-slot slot-curr"><img class="lightbox-img" src="${src}" alt="大图"></div><div class="lightbox-slot slot-next"></div></div></div>`;

  const viewport=box.querySelector('.lightbox-viewport');
  const track=box.querySelector('.lightbox-track');
  const slotPrev=box.querySelector('.slot-prev');
  const slotCurr=box.querySelector('.slot-curr');
  const slotNext=box.querySelector('.slot-next');

  const img=()=>slotCurr.querySelector('.lightbox-img');
  
  const applyZoom=()=>{ const im=img(); if(im){ im.style.transform=`translate3d(${x}px, ${y}px, 0) scale(${zoom})`; im.style.cursor=zoom>1?'grab':'zoom-in'; } };
  const resetZoom=()=>{zoom=1;x=0;y=0;applyZoom()};
  
  const close=()=>{document.removeEventListener('keydown',escHandler); box.remove(); if(!document.querySelector('.lightbox')){document.documentElement.classList.remove('lightbox-open'); document.body.classList.remove('lightbox-open'); document.body.style.transform=''; document.documentElement.style.transform=''}};
  const updateCounter=()=>{ const c=box.querySelector('.lightbox-counter-inline span'); if(c) c.textContent=String(gPos+1); };

  function renderSlots(){
    // 渲染 prev
    if(gPos>0){
      slotPrev.innerHTML=`<img class="lightbox-img" src="${gList[gPos-1]}" alt="上一张">`;
    } else {
      slotPrev.innerHTML='';
    }
    // 渲染 next
    if(gPos<gList.length-1){
      slotNext.innerHTML=`<img class="lightbox-img" src="${gList[gPos+1]}" alt="下一张">`;
    } else {
      slotNext.innerHTML='';
    }
  }
  renderSlots();

  function locateCurrent(){
    const targetEl = (gEls && gEls[gPos]) || null;
    close();
    if(targetEl && targetEl.nodeType){
      highlightAndScrollTo(targetEl);
    } else {
      const match = document.querySelector(`img.zoomable[data-full="${CSS.escape(gList[gPos])}"], img.zoomable[src="${CSS.escape(gList[gPos])}"], [data-img-open="${CSS.escape(gList[gPos])}"]`);
      if(match) highlightAndScrollTo(match);
    }
  }

  // 轨道平移动画（420ms，极度平滑的自然减速曲线）
  function slideTo(targetPos, dur=420){
    if(isTransitioning) return;
    isTransitioning=true;
    const diff = targetPos - gPos; // +1: 下一张, -1: 上一张, 0: 回原位
    const slotW = window.innerWidth + 24;
    const targetTranslate = -diff * slotW;

    track.style.transition = `transform ${dur}ms cubic-bezier(0.16, 1, 0.3, 1)`;
    track.style.transform = `translate3d(${targetTranslate}px, 0, 0)`;

    setTimeout(()=>{
      track.style.transition = 'none';
      if(diff !== 0){
        gPos = targetPos;
        slotCurr.innerHTML = `<img class="lightbox-img" src="${gList[gPos]}" alt="大图">`;
        updateCounter();
        renderSlots();
      }
      track.style.transform = 'translate3d(0, 0, 0)';
      zoom=1; x=0; y=0;
      isTransitioning=false;
      isSwiping=false;
      applyZoom();
    }, dur + 10);
  }

  function go(dir){
    if(gList.length<2 || isTransitioning) return;
    const ni=gPos+dir;
    if(ni<0 || ni>=gList.length) return;
    slideTo(ni, 420);
  }

  const dist=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  const mid=(a,b)=>({clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2});
  const zoomAt=(newZoom,cx,cy)=>{newZoom=clamp(newZoom,.5,6); const im=img(); if(!im)return; const rect=im.getBoundingClientRect(); const ox=cx-(rect.left+rect.width/2); const oy=cy-(rect.top+rect.height/2); if(zoom!==0){x-=ox*(newZoom/zoom-1); y-=oy*(newZoom/zoom-1)} zoom=newZoom; applyZoom()};

  box.onclick=e=>{
    if(e.target.closest('[data-glocate]')){locateCurrent();return}
    if(e.target.closest('[data-gprev]')){go(-1);return}
    if(e.target.closest('[data-gnext]')){go(1);return}
    if(e.target===box||e.target===viewport||e.target.closest('.lightbox-close')) close();
    if(e.target.closest('[data-zin]')) zoomAt(zoom+.25, innerWidth/2, innerHeight/2);
    if(e.target.closest('[data-zout]')) zoomAt(zoom-.25, innerWidth/2, innerHeight/2);
    if(e.target.closest('[data-zreset]')) resetZoom();
  };

  box.addEventListener('wheel',e=>{e.preventDefault(); zoomAt(zoom*(e.deltaY<0?1.12:.88), e.clientX, e.clientY)},{passive:false});
  box.addEventListener('dblclick',e=>{e.preventDefault(); clearTimeout(clickTimer); if(zoom>1.05) resetZoom(); else zoomAt(2.5,e.clientX,e.clientY)});

  box.addEventListener('pointerdown',e=>{
    if(!e.target.closest('.lightbox-img') || isTransitioning) return;
    e.preventDefault();
    pointers.set(e.pointerId,{clientX:e.clientX,clientY:e.clientY});
    if(pointers.size===1){
      tapStart={x:e.clientX,y:e.clientY,t:Date.now(),moved:false};
      isSwiping=false;
      track.style.transition='none';
    }
    img()?.setPointerCapture?.(e.pointerId);
    if(pointers.size===1 && zoom>1){
      dragStart={sx:e.clientX,sy:e.clientY,bx:x,by:y};
      const im=img(); if(im)im.style.cursor='grabbing';
    }
    if(pointers.size===2){
      tapStart=null; isSwiping=false;
      track.style.transform='translate3d(0, 0, 0)';
      let ps=[...pointers.values()];
      pinchStart={d:dist(ps[0],ps[1]),z:zoom,bx:x,by:y,m:mid(ps[0],ps[1])};
    }
  },{passive:false});

  box.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId) || isTransitioning) return;
    e.preventDefault();
    pointers.set(e.pointerId,{clientX:e.clientX,clientY:e.clientY});
    
    // 双指缩放
    if(pointers.size===2 && pinchStart){
      let ps=[...pointers.values()]; let m=mid(ps[0],ps[1]);
      zoom=clamp(pinchStart.z*dist(ps[0],ps[1])/Math.max(1,pinchStart.d),.5,6);
      x=pinchStart.bx+(m.clientX-pinchStart.m.clientX);
      y=pinchStart.by+(m.clientY-pinchStart.m.clientY);
      applyZoom(); return;
    }

    // 放大后单指拖拽图片自身
    if(pointers.size===1 && zoom>1.05 && dragStart){
      x=dragStart.bx+(e.clientX-dragStart.sx);
      y=dragStart.by+(e.clientY-dragStart.sy);
      applyZoom(); return;
    }

    // 1倍率下滑动整个轨道（100% 真实物理跟手）
    if(pointers.size===1 && zoom<=1.05 && tapStart){
      const dx=e.clientX-tapStart.x, dy=e.clientY-tapStart.y;
      if(Math.abs(dx)>6 || Math.abs(dy)>6) tapStart.moved=true;

      if(!isSwiping && Math.abs(dx)>8 && Math.abs(dx)>Math.abs(dy)*1.2 && gList.length>1){
        isSwiping=true;
      }

      if(isSwiping){
        let moveX=dx;
        // 边界阻尼感
        if((gPos===0 && dx>0) || (gPos===gList.length-1 && dx<0)){
          moveX = dx * 0.35;
        }
        track.style.transform=`translate3d(${moveX}px, 0, 0)`;
      }
    }
  },{passive:false});

  const end=e=>{
    if(!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    
    if(isSwiping){
      const dx=e.clientX-tapStart.x;
      const dt=Date.now()-tapStart.t;
      const velocity=Math.abs(dx)/Math.max(1,dt); // 速度像素/毫秒
      
      const shouldSwitch = (Math.abs(dx) > window.innerWidth * 0.18) || (velocity > 0.45 && Math.abs(dx) > 30);
      const dir = dx < 0 ? 1 : -1;
      const nextPos = gPos + dir;

      if(shouldSwitch && nextPos >= 0 && nextPos < gList.length){
        slideTo(nextPos, 420);
      } else {
        // 弹回当前
        slideTo(gPos, 320);
      }
      tapStart=null; dragStart=null; pinchStart=null;
      return;
    }

    const wasTap = tapStart && !tapStart.moved && (Date.now()-tapStart.t<300) && pointers.size===0;
    dragStart=null; pinchStart=null;
    const im=img(); if(im)im.style.cursor=zoom>1?'grab':'zoom-in';
    if(wasTap && zoom<=1.05){
      clearTimeout(clickTimer);
      clickTimer=setTimeout(close,260);
    }
    tapStart=null;
  };

  box.addEventListener('pointerup',end);
  box.addEventListener('pointercancel',end);
  box.addEventListener('pointerleave',e=>{ if(pointers.has(e.pointerId)) end(e) });

  const escHandler=e=>{
    if(e.key==='Escape'){close()}
    else if(e.key==='ArrowLeft'){go(-1)}
    else if(e.key==='ArrowRight'){go(1)}
  };
  document.addEventListener('keydown',escHandler);

  (mount||document.body).appendChild(box); applyZoom();
}

/* 来自 files.js: openVideoBox */
function openVideoBox(src,poster=''){
  let old=document.querySelector('.video-lightbox'); old?.remove();
  document.documentElement.classList.add('lightbox-open'); document.body.classList.add('lightbox-open');
  const box=document.createElement('div'); box.className='lightbox video-lightbox';
  box.innerHTML=`<button class="lightbox-close" type="button">×</button><video src="${src}" ${poster?`poster="${poster}"`:''} controls autoplay preload="metadata"></video><button class="media-loop-btn lightbox-loop-btn" type="button" data-loop-btn title="循环播放">循环</button>`;
  try{ const _lv=box.querySelector('video'); const _lb=box.querySelector('[data-loop-btn]'); if(_lv&&_lb){ _lb.onclick=(ev)=>{ ev.preventDefault(); ev.stopPropagation(); _lv.loop=!_lv.loop; _lb.classList.toggle('on',_lv.loop); }; } }catch(e){}
  const escH=e=>{if(e.key==='Escape') close()};
  const close=()=>{document.removeEventListener('keydown',escH); box.remove(); document.documentElement.classList.remove('lightbox-open'); document.body.classList.remove('lightbox-open')};
  box.onclick=e=>{if(e.target===box||e.target.closest('.lightbox-close')) close()};
  document.addEventListener('keydown',escH);
  document.body.appendChild(box);
}

function esc(s){return String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function escapeHtml(s){return esc(s)}

let modalScrollY=0;
