async function api(u,o={}){const r=await fetch(u,{headers:{'Content-Type':'application/json',...(o.headers||{})},...o});if(r.status===401){showLogin();throw Error('auth')}if(!r.ok)throw Error(await r.text());return r.json()}
function showLogin(){$('#adminLogin').classList.remove('hidden');$('#adminApp').classList.add('hidden')}function showApp(){$('#adminLogin').classList.add('hidden');$('#adminApp').classList.remove('hidden')}


function openFileInfo(fid){const f=fileStore.get(fid);if(!f){toast('文件信息读取失败');return}let old=document.querySelector('#fileInfoDialog');old?.remove();const rows=[['文件名',f.name],['类型',f.kind],['大小',size(f.size||0)],['MIME',f.mime||'未知'],['上传时间',f.created_at?new Date(f.created_at).toLocaleString():'未知'],['上传者',f.uploader||'未知用户'],['用户ID',f.user_id||''],['文件ID',f.id],['public_name',f.public_name||''],['外链/打开',location.origin+(f.public_view_url||f.public_url||f.page_url||'')],['下载地址',location.origin+(f.public_download_url||f.url||'')]].concat((f.public_preview_url||f.preview_url)?[['预览地址',location.origin+(f.public_preview_url||f.preview_url)]]:[]);const openUrl=f.admin_view_url||f.public_view_url||f.public_url||f.page_url||f.view_url||f.url,downUrl=f.admin_download_url||f.public_download_url||f.url;const dlg=document.createElement('dialog');dlg.id='fileInfoDialog';dlg.className='dialog file-info-dialog';dlg.innerHTML=fileInfoMarkup(f,rows,openUrl,downUrl);document.body.appendChild(dlg);dlg.querySelector('[value="cancel"]').onclick=e=>{e.preventDefault();closeDialog(dlg)};dlg.addEventListener('close',()=>{setModalLock();dlg.remove()});bindContainedScroll(dlg.querySelector('.file-info-scroll'));showDialog(dlg)}

async function init(){let s=await fetch('/api/admin/state').then(r=>r.json()); if(s.admin){showApp();loadAll()}else showLogin()}
$('#adminLoginForm').onsubmit=async e=>{e.preventDefault();try{await api('/api/admin/login',{method:'POST',body:JSON.stringify({password:$('#adminPassword').value})});showApp();loadAll()}catch{$('#adminError').textContent='密码不对'}}
$('#logoutAdmin').onclick=async()=>{await api('/api/admin/logout',{method:'POST'});showLogin()}
async function loadConfig(){try{const c=await api('/api/admin/settings');$('#newTitle').value=c.site_title||'';$('#newFilesTitle').value=c.files_title||'';$('#newMagic').value=c.admin_magic_code||'';$('#newUploadLimit').value=c.upload_size_limit||'';$('#newUpdateCheck').checked=(c.update_check_enabled||'1')!=='0'}catch(e){}}
async function loadAll(){loadUsers(1);loadMsgs(1);loadFiles(1);loadConfig()}
function pagerHTML(prefix,total,page,per_page){const pages=Math.ceil(total/per_page)||1;return `<div class="pager"><button class="ghost pager-prev" data-pager-prefix="${prefix}" ${page<=1?'disabled':''}>上一页</button><span class="pager-info">${page}/${pages}页 · 共${total}条</span><button class="ghost pager-next" data-pager-prefix="${prefix}" ${page>=pages?'disabled':''}>下一页</button></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pager-prefix]');if(!b||b.disabled)return;const p=b.dataset.pagerPrefix;if(b.classList.contains('pager-prev'))pageState[p]--;else if(b.classList.contains('pager-next'))pageState[p]++;if(p==='users')loadUsers(pageState.users);else if(p==='msgs')loadMsgs(pageState.msgs);else if(p==='files')loadFiles(pageState.files)});
let pageState={users:1,msgs:1,files:1};
let allUsers=[];
function renderUsers(list){
  return list.map(u => {
    const onlineBadge = u.online ? '<span class="status-badge ok">🟢 在线</span>' : '<span class="status-badge grp">⚪ 离线</span>';
    const lastActive = u.last_seen_at ? fmt(u.last_seen_at) : (u.created_at ? fmt(u.created_at) : '无记录');
    return `<div class="admin-row user-admin-row">
      <div class="user-card-head">
        <b>${esc(u.nickname)}</b>
        ${onlineBadge}
        <span class="user-msg-stat">💬 消息: <strong>${u.msg_count||0}</strong> 条 · 📁 文件: <strong>${u.file_count||0}</strong> 个</span>
      </div>
      <div class="user-fields">
        <div><span>用户ID：</span><code>${esc(u.id)}</code></div>
        <div><span>身份码：</span><code>${esc(u.id_code||'无')}</code></div>
        <div><span>密码状态：</span><code>${u.has_secret?'🔑 已设密码':'— 未设密码'}</code></div>
        <div><span>最近 IP：</span><code>${esc(u.last_ip||'未知')}</code></div>
        <div><span>创建时间：</span><code>${u.created_at ? fmt(u.created_at) : '未知'}</code></div>
        <div><span>最后活跃：</span><code>${lastActive}</code></div>
      </div>
      <div class="user-edit-row">
        <label>修改昵称：<input data-unick="${u.id}" value="${esc(u.nickname)}"></label>
        <div class="admin-actions">
          <button data-usave="${u.id}" class="ghost">保存</button>
          ${u.has_secret ? `<button data-ureset="${u.id}" class="ghost">重置密码</button>` : ''}
          <button data-udel="${u.id}" class="danger">删除用户</button>
        </div>
      </div>
    </div>`;
  }).join('') || '<div class="admin-row">暂无符合条件的用户</div>';
}
function filterUsers(){loadUsers(1)}
async function loadUsers(page){
  page=page||pageState.users||1;
  pageState.users=page;
  let q=encodeURIComponent($('#userQ')?.value||'');
  let af=encodeURIComponent($('#userActiveFilter')?.value||'');
  let onlineOnly=$('#onlyOnlineUsers')?.checked ? 1 : 0;
  let d=await api(`/api/admin/users?page=${page}&per_page=20${q?`&q=${q}`:''}${af?`&active_filter=${af}`:''}&only_online=${onlineOnly}`);
  allUsers=d.users||[];
  const badge = $('#onlineCountBadge');
  if(badge) badge.textContent = d.online_count || 0;
  let html=renderUsers(allUsers);
  html+=pagerHTML('users',d.total||0,page,20);
  $('#users').innerHTML=html;
}
$('#loadUsersBtn') && ($('#loadUsersBtn').onclick=()=>loadUsers(1));
$('#userActiveFilter') && ($('#userActiveFilter').onchange=()=>loadUsers(1));
$('#onlyOnlineUsers') && ($('#onlyOnlineUsers').onchange=()=>loadUsers(1));
$('#userQ') && ($('#userQ').oninput=()=>{clearTimeout(window.userT);window.userT=setTimeout(filterUsers,200)});
$('#users').onclick=async e=>{let b=e.target.closest('button');if(!b)return;let id=b.dataset.usave||b.dataset.udel||b.dataset.ureset;if(b.dataset.usave){let nick=document.querySelector(`[data-unick="${id}"]`).value;await api(`/api/admin/users/${id}`,{method:'PATCH',body:JSON.stringify({nickname:nick})});toast('已保存')}if(b.dataset.ureset){if(confirm('重置该用户密码？重置后变为无密码，且无法在其它设备恢复（需先重新设置密码）。')){await api(`/api/admin/users/${id}/reset-secret`,{method:'POST'});toast('密码已重置');loadUsers(pageState.users)}}if(b.dataset.udel){if(confirm('确定删除这个用户身份？历史消息会保留，但显示为未知用户。')){await api(`/api/admin/users/${id}`,{method:'DELETE'});toast('用户已删除');loadUsers(pageState.users)}}}
function statusLabel(m){
  const vis = m.private ? '<span class="status-badge priv">🔒 私人</span>' : '<span class="status-badge grp">💬 群聊</span>';
  if(m.deleted) return vis + ' <span class="status-badge del">已删除</span>';
  if(m.withdrawn) return vis + ' <span class="status-badge wdn">已撤回</span>';
  return vis + ' <span class="status-badge ok">正常</span>';
}
function actionButtons(m){
  const save = `<button type="button" data-msave="${m.id}" class="btn-msg-act save">保存修改</button>`;
  const pin = `<button type="button" data-mpin="${m.id}" data-pinned="${m.pinned?1:0}" class="btn-msg-act pin ${m.pinned?'is-pinned':''}">${m.pinned?'取消置顶':'📌 置顶'}</button>`;
  const del = `<button type="button" data-mdel="${m.id}" class="btn-msg-act del">删除</button>`;
  if(m.deleted) return `<button type="button" data-mrestore="${m.id}" class="btn-msg-act restore">恢复显示</button>`;
  if(m.withdrawn) return `${save}<button type="button" data-mrestore="${m.id}" class="btn-msg-act restore">恢复显示</button>${del}`;
  return `${save}${pin}<button type="button" data-mwithdraw="${m.id}" class="btn-msg-act withdraw">撤回</button>${del}`;
}
function fileHint(m){
  if(!m.file) return '';
  let f=m.file; fileStore.set(f.id,f);
  const view=f.admin_view_url||f.public_view_url||f.view_url||f.url;
  const poster=f.admin_preview_url||f.public_preview_url||f.preview_url||'';
  const down=f.admin_download_url||f.public_download_url||f.url;
  
  let mediaHtml = '';
  if(f.kind==='image'){
    mediaHtml = `<div class="msg-file-thumb" data-img-open="${view}"><img src="${view}" alt="${esc(f.name)}" loading="lazy"><span class="zoom-tag">🔍</span></div>`;
  } else if(f.kind==='video'){
    mediaHtml = `<div class="msg-file-thumb video-thumb" data-video-open="${view}" data-poster="${poster}">${poster?`<img src="${poster}" alt="${esc(f.name)}" loading="lazy" onerror="this.style.display='none'">`:''}<span class="play-badge-mini">▶</span></div>`;
  } else if(f.kind==='audio'){
    mediaHtml = `<div class="msg-file-audio"><audio src="${view}" controls preload="metadata"></audio></div>`;
  }

  return `<div class="msg-file-card">
    <div class="msg-file-main">
      ${mediaHtml}
      <div class="msg-file-meta">
        <button type="button" class="file-name-trigger msg-file-name" data-file-info="${f.id}" title="${esc(f.name)}">${esc(f.name)}</button>
        <div class="msg-file-sub">${esc(f.kind||'file')} · ${size(f.size||0)}</div>
      </div>
    </div>
    <div class="msg-file-actions">
      <a href="${view}" target="_blank" rel="noopener" class="file-link-btn">查看</a>
      <a href="${down}" download class="file-link-btn">下载</a>
      ${f.kind==='text'?`<button type="button" data-text-file="${f.id}" class="file-link-btn text-edit">编辑文本</button>`:''}
    </div>
  </div>`;
}
function renderSingleMsg(m){
  const timeStr = m.created_at ? new Date(m.created_at).toLocaleString([], {year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}) : '未知时间';
  const isDeleted = !!m.deleted;
  const isWithdrawn = !!m.withdrawn;
  const cardCls = 'msg-admin-card' + (isDeleted ? ' is-deleted' : '') + (isWithdrawn ? ' is-withdrawn' : '');

  return `<div class="${cardCls}" data-row="${m.id}">
    <div class="msg-card-header">
      <div class="msg-card-user">
        <label class="msg-checkbox-label">
          <input type="checkbox" class="msgSelect" value="${m.id}">
          <span class="custom-checkbox"></span>
        </label>
        <span class="msg-author-name">${esc(m.user?.nickname || '未知用户')}</span>
        <div class="msg-status-group">${statusLabel(m)}</div>
      </div>
      <div class="msg-card-time">${esc(timeStr)}</div>
    </div>
    <div class="msg-card-body">
      ${m.content ? `<textarea class="msg-content-textarea" data-mtext="${m.id}" placeholder="消息内容">${esc(m.content)}</textarea>` : `<textarea class="msg-content-textarea empty" data-mtext="${m.id}" placeholder="（纯文件无文字，可输入内容后保存）"></textarea>`}
      ${fileHint(m)}
    </div>
    <div class="msg-card-footer">
      <div class="msg-id-tag">ID: <code>${m.id.slice(0,8)}</code></div>
      <div class="msg-action-btns">${actionButtons(m)}</div>
    </div>
  </div>`;
}
async function loadMsgs(page){
  page=page||pageState.msgs||1;
  pageState.msgs=page;
  let q=encodeURIComponent($('#msgQ')?.value||'');
  let t=encodeURIComponent($('#msgType')?.value||'');
  let d=await api(`/api/admin/messages?q=${q}&type=${t}&page=${page}&per_page=30`);
  const msgs = d.messages || [];
  const listHtml = msgs.length ? msgs.map(renderSingleMsg).join('') : '<div class="admin-empty-state">💬 暂无符合条件的消息</div>';
  $('#adminMessages').innerHTML = `<div class="admin-batch msg-batch-bar">
    <div class="batch-left">
      <label class="batch-select-all"><input id="selectAllMsgs" type="checkbox"> 全选本页</label>
      <span class="batch-count-tag" id="msgSelCount"></span>
    </div>
    <div class="batch-right">
      <button data-batch="withdraw" class="batch-btn ghost">批量撤回</button>
      <button data-batch="restore" class="batch-btn ghost">批量恢复</button>
      <button data-batch="delete" class="batch-btn danger">批量删除</button>
    </div>
  </div>` + listHtml + pagerHTML('msgs', d.total || 0, page, 30);
  updateMsgSelCount();
}
function updateMsgSelCount(){
  const n = selectedIds().length;
  const el = $('#msgSelCount');
  if(el) el.textContent = n ? `已选 ${n} 条` : '';
}
$('#loadMessages').onclick=()=>loadMsgs(1);
$('#msgType') && ($('#msgType').onchange=()=>loadMsgs(1));
$('#msgQ') && ($('#msgQ').oninput=()=>{clearTimeout(window.msgT);window.msgT=setTimeout(()=>loadMsgs(1),300)});
function selectedIds(){return [...document.querySelectorAll('.msgSelect:checked')].map(x=>x.value)}
$('#adminMessages').onclick=async e=>{
  if(e.target?.id==='selectAllMsgs'){
    document.querySelectorAll('.msgSelect').forEach(x=>{
      x.checked=e.target.checked;
      x.closest('.msg-admin-card')?.classList.toggle('msg-selected', e.target.checked);
    });
    updateMsgSelCount();
    return;
  }
  if(e.target?.classList?.contains('msgSelect')){
    e.target.closest('.msg-admin-card')?.classList.toggle('msg-selected', e.target.checked);
    updateMsgSelCount();
    return;
  }if(e.target?.id==='selectAllMsgs'){document.querySelectorAll('.msgSelect').forEach(x=>x.checked=e.target.checked);return} let b=e.target.closest('button'); if(!b)return; if(b.dataset.batch){let ids=selectedIds(); if(!ids.length){toast('先勾选消息');return} if(b.dataset.batch==='delete'&&!confirm(`确定删除选中的 ${ids.length} 条消息？`))return; await api('/api/admin/messages/batch',{method:'POST',body:JSON.stringify({ids,action:b.dataset.batch})}); toast('批量操作完成'); loadMsgs(pageState.msgs); return} let id=b.dataset.msave||b.dataset.mwithdraw||b.dataset.mrestore||b.dataset.mdel; if(b.dataset.msave){await api(`/api/admin/messages/${id}`,{method:'PATCH',body:JSON.stringify({content:document.querySelector(`[data-mtext="${id}"]`).value})}); toast('已保存')} if(b.dataset.mwithdraw){await api(`/api/admin/messages/${id}`,{method:'PATCH',body:JSON.stringify({withdrawn:1})}); toast('已撤回')} if(b.dataset.mrestore){await api(`/api/admin/messages/${id}`,{method:'PATCH',body:JSON.stringify({withdrawn:0,deleted:0})}); toast('已恢复显示')} if(b.dataset.mdel&&confirm('确定删除这条消息？删除后普通聊天不显示。')){await api(`/api/admin/messages/${id}`,{method:'PATCH',body:JSON.stringify({deleted:1})}); toast('已删除')} loadMsgs(pageState.msgs)}
$('#saveSettings').onclick=async()=>{await api('/api/admin/settings',{method:'PATCH',body:JSON.stringify({access_password:$('#newAccess').value,admin_password:$('#newAdmin').value,site_title:$('#newTitle').value,files_title:$('#newFilesTitle').value,admin_magic_code:$('#newMagic').value,upload_size_limit:$('#newUploadLimit').value,update_check_enabled:$('#newUpdateCheck').checked?'1':'0'})});toast('配置已保存，密码变更会让旧登录失效');loadConfig()}
$('#clearMessages').onclick=async()=>{if(confirm('确定清空聊天记录？')){await api('/api/admin/clear-messages',{method:'POST'});toast('已清空');loadMsgs(1)}}
init();

function fileIcon(k,n){return fiImg(n,k)}
function filePreview(f){const view=f.admin_view_url||f.public_view_url||f.view_url||f.url, poster=f.admin_preview_url||f.public_preview_url||f.preview_url||'';if(f.kind==='image')return `<button type="button" class="admin-media-preview preview-btn" data-img-open="${view}"><img src="${view}" loading="lazy"></button>`;if(f.kind==='video')return `<button type="button" class="admin-media-preview preview-btn video-thumb ${poster?'':'no-poster'}" data-video-open="${view}" data-poster="${poster}">${poster?`<img src="${poster}" alt="${esc(f.name)}" loading="lazy" onerror="this.style.display='none'">`:''}<span class="video-placeholder">${fiImg(f.name,f.kind)}</span><span class="play-badge">▶</span></button>`;if(f.kind==='audio')return `<div class="admin-media-preview audio"><audio src="${view}" controls preload="metadata"></audio></div>`;if(f.kind==='text')return `<div class="admin-media-preview text-preview">${fiImg(f.name,f.kind)}</div>`;return ''}


async function loadFiles(page){page=page||pageState.files||1;pageState.files=page;let q=encodeURIComponent($('#fileQ')?.value||''), kind=encodeURIComponent($('#fileKind')?.value||''), sort=encodeURIComponent($('#fileSort')?.value||'');let d=await api(`/api/admin/files?q=${q}&kind=${kind}&sort=${sort}&page=${page}&per_page=30`);(d.files||[]).forEach(f=>fileStore.set(f.id,f));$('#adminFiles').innerHTML=`<div class="admin-batch"><label><input id="selectAllFiles" type="checkbox"> 全选</label><span class="batch-count" id="fileSelCount"></span><button data-fbatch="delete" class="danger">批量删除</button></div>`+(d.files||[]).map(f=>`<div class="file-item admin-file-item"><label class="file-check"><input type="checkbox" class="fileSelect" value="${f.id}"> 选择</label>${filePreview(f)}<div class="file-card"><div class="file-icon">${fileIcon(f.kind,f.name)}</div><div class="file-info"><button type="button" class="fn file-name-trigger" data-file-info="${f.id}" title="${esc(f.name)}">${esc(f.name)}</button><div class="fs">状态：${f.private?'<span class="status priv-text">🔒私人</span>':'<span class="status grp-text">💬群聊</span>'}</div><div class="fs">类型：${esc(f.kind)} · ${f.size} B · 上传者：${esc(f.uploader||'未知')}</div><div class="fs">时间：${new Date(f.created_at).toLocaleString()}</div><div class="fs">MIME：${esc(f.mime||'')}</div></div></div><div class="actions"><a href="${f.admin_download_url||f.public_download_url||f.url}" download>下载</a><a href="${f.admin_view_url||f.page_url||f.view_url||f.url}" target="_blank" rel="noopener">打开</a>${f.kind==='text'?`<button type="button" data-text-file="${f.id}">在线查看/编辑</button>`:''}<select data-kind="${f.id}"><option value="">改类型</option><option value="text"${f.kind==='text'?' selected':''}>文本</option><option value="image"${f.kind==='image'?' selected':''}>图片</option><option value="video"${f.kind==='video'?' selected':''}>视频</option><option value="audio"${f.kind==='audio'?' selected':''}>音频</option><option value="file"${f.kind==='file'?' selected':''}>普通文件</option></select><button class="ghost" data-kind-save="${f.id}">保存类型</button><button class="danger" data-file-del="${f.id}">删除文件</button></div></div>`).join('')+pagerHTML('files',d.total||0,page,30)}
function selectedFileIds(){return [...document.querySelectorAll('.fileSelect:checked')].map(x=>x.value)}
function updateFileSelCount(){const n=selectedFileIds().length,el=$('#fileSelCount');if(el)el.textContent=n?`已选 ${n}`:''}
$('#adminFiles').onclick=async e=>{
  if(e.target?.id==='selectAllFiles'){document.querySelectorAll('.fileSelect').forEach(x=>{x.checked=e.target.checked;x.closest('.admin-file-item')?.classList.toggle('file-selected',e.target.checked)});updateFileSelCount();return}
  if(e.target?.classList?.contains('fileSelect')){e.target.closest('.admin-file-item')?.classList.toggle('file-selected',e.target.checked);updateFileSelCount();return}
  const fb=e.target.closest('[data-fbatch]');
  if(fb){const ids=selectedFileIds();if(!ids.length){toast('先勾选文件');return}const total=document.querySelectorAll('.fileSelect').length;const allSel=ids.length>=total&&total>0;const word=allSel?'全部删除':'删除';const ans=prompt(`即将删除 ${ids.length} 个文件及对应消息${allSel?'（已选中全部）':''}。\n此操作会隐藏这些文件（可在后台息复）。\n请输入“${word}”确认：`);if(ans!==word){toast('已取消');return}await api('/api/admin/files/batch-delete',{method:'POST',body:JSON.stringify({ids})});toast(`已删除 ${ids.length} 个文件`);loadFiles(pageState.files);loadMsgs(pageState.msgs);return}
  const ks=e.target.closest('[data-kind-save]');if(ks){const sel=document.querySelector(`[data-kind="${ks.dataset.kindSave}"]`);if(!sel||!sel.value){toast('先选择类型');return}await api(`/api/admin/files/${ks.dataset.kindSave}/kind`,{method:'PATCH',body:JSON.stringify({kind:sel.value})});toast('类型已保存');loadFiles(pageState.files);loadMsgs(pageState.msgs);return}
  const del=e.target.closest('[data-file-del]');if(del){if(!confirm('确定删除这个文件及对应消息？'))return;await api(`/api/admin/files/${del.dataset.fileDel}`,{method:'DELETE'});toast('文件已删除');loadFiles(pageState.files);loadMsgs(pageState.msgs);return}
}
$('#loadFiles') && ($('#loadFiles').onclick=()=>loadFiles(1));$('#fileQ') && ($('#fileQ').oninput=()=>clearTimeout(window.fileT)&&(window.fileT=setTimeout(()=>loadFiles(1),300)));$('#fileKind') && ($('#fileKind').onchange=()=>loadFiles(1));
$('#fileSort') && ($('#fileSort').onchange=()=>loadFiles(1));
document.addEventListener('click',async e=>{let fi=e.target.closest('[data-file-info]');if(fi){e.preventDefault();openFileInfo(fi.dataset.fileInfo);return}let img=e.target.closest('[data-img-open]');if(img){e.preventDefault();openLightboxFromImg(img, document);return}let vid=e.target.closest('[data-video-open]');if(vid){e.preventDefault();openVideoBox(vid.dataset.videoOpen,vid.dataset.poster||'');return}let tf=e.target.closest('[data-text-file]');if(tf){e.preventDefault();openTextFile(tf.dataset.textFile);return}});
bindTextFileDialog(()=>{loadFiles(pageState.files);loadMsgs(pageState.msgs)});

// Pin Action & Cleanup Tmp

document.addEventListener('click', async e => {
  let pb = e.target.closest('[data-mpin]');
  if(pb){
    const id = pb.dataset.mpin, isPinned = pb.dataset.pinned === '1';
    try{
      await api(`/api/admin/messages/${id}/pin`, {method:'PATCH', body:JSON.stringify({pinned: !isPinned})});
      toast(isPinned ? '已取消置顶' : '已置顶消息');
      loadMsgs(pageState.msgs);
    }catch(err){ toast('置顶操作失败'); }
    return;
  }
  if(e.target.id === 'cleanupTmpBtn'){
    if(!confirm('确定立即扫描并清理已过期的上传临时碎片？')) return;
    try{
      const res = await api('/api/admin/cleanup-tmp', {method:'POST'});
      toast(`已清理 ${res.count||0} 个碎片目录，释放 ${size(res.freed_bytes||0)}`);
    }catch(err){ toast('清理失败'); }
    return;
  }
});



$('#cleanupEmptyUsersBtn') && ($('#cleanupEmptyUsersBtn').onclick = async () => {
  const days = prompt('清理超过多少天未活跃的空账户？（0 消息 + 0 文件 + 未设密码，默认 30）', '30');
  if(days === null) return;
  const n = parseInt(days, 10) || 30;
  if(!confirm(`确定清理 ${n} 天未活跃的空账户吗？\n删除条件：从未发消息、从未传文件、未设密码。\n此操作不可恢复！`)) return;
  try{
    const res = await api('/api/admin/users/cleanup-empty', {method:'POST', body:JSON.stringify({days: n})});
    toast(`已清理 ${res.deleted || 0} 个空账户`);
    loadUsers(1);
  }catch(e){ toast('清理失败：' + (errText(e) || e.message || '')); }
});

// 后台版本页：手动检查更新（按钮由 /api/admin/info 动态注入，用事件委托）
document.addEventListener('click', async e => {
  const btn = e.target.closest('#checkUpdateBtn');
  if(!btn) return;
  const box = document.getElementById('updateResult');
  btn.disabled = true;
  if(box){ box.className = 'upd-result muted'; box.textContent = '正在检查…'; }
  try{
    const d = await api('/api/admin/check-update');
    if(!box) return;
    if(d.disabled){ box.className='upd-result muted'; box.textContent = d.message || '更新检查已关闭'; }
    else if(!d.ok){ box.className='upd-result err'; box.textContent = d.message || '检查失败'; }
    else if(d.has_update){
      box.className='upd-result new';
      const cmd = d.command || 'sudo bash update.sh';
      box.innerHTML = '发现新版本 ' + esc(d.latest) + '（当前 ' + esc(d.current) + '） · '
        + '<a href="' + esc(d.url) + '" target="_blank" rel="noopener">查看更新说明</a>'
        + '<div class="upd-cmd"><span>在宿主机任意目录执行：</span><code>' + esc(cmd) + '</code>'
        + '<button type="button" class="ghost" id="copyUpdateCmd" data-cmd="' + esc(cmd) + '">复制</button></div>';
    }
    else{ box.className='upd-result ok'; box.textContent = '已是最新版本（' + d.current + '）'; }
  }catch(err){
    if(box){ box.className='upd-result err'; box.textContent = '检查失败：' + ((err && err.message) ? err.message : '网络异常'); }
  }
  btn.disabled = false;
});

// 复制更新命令（http 下 navigator.clipboard 不可用，用 execCommand 兜底）
document.addEventListener('click', e => {
  const b = e.target.closest('#copyUpdateCmd');
  if(!b) return;
  const txt = b.dataset.cmd || 'sudo bash update.sh';
  const done = () => { const t = b.textContent; b.textContent = '已复制'; setTimeout(() => { b.textContent = t; }, 1200); };
  const fallback = () => {
    const ta = document.createElement('textarea');
    ta.value = txt; ta.style.position = 'fixed'; ta.style.left = '-9999px';
    document.body.appendChild(ta); ta.select();
    try{ document.execCommand('copy'); done(); }catch(err){ toast('复制失败，请手动选中复制'); }
    ta.remove();
  };
  if(navigator.clipboard && window.isSecureContext){
    navigator.clipboard.writeText(txt).then(done).catch(fallback);
  } else { fallback(); }
});
