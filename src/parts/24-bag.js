/* ============ 24. 背包渲染（含容量限制）與貓咪小屋 1:1 實體儲物櫃系統 ============ */
function renderBag(){
  syncBackpackVisuals();
  if(typeof renderQuestTracker === 'function') renderQuestTracker();
  const capTxt = state.hasBackpack
    ? (state.lang==='en' ? `Backpack Capacity: ${getBagTotal()} / ${getMaxBagCap()} (Press B to set pack down, or store items at Cat Cottage)` : `小書包容量：${getBagTotal()} / ${getMaxBagCap()} 格（按 B 可暫時放下書包，滿了可回「🏠 貓咪收納小屋」放進木櫃）`)
    : (state.lang==='en' ? `Paw Pockets (Backpack on ground): ${getBagTotal()} / ${getMaxBagCap()} — Press B or E near pack to wear it!` : `目前未背書包（隨身僅能拿 ${getMaxBagCap()} 件）：${getBagTotal()} / ${getMaxBagCap()} — 按 B 或靠近小書包按 E 即可背起！`);
  if($('bagSub')) $('bagSub').textContent = capTxt;

  $('bagGrid').innerHTML = ITEM_IDS.map(id=>{
    const it = ITEMS[id], n = inv[id] || 0;
    const badge = it.isDish ? `<div class="tag-pill">${state.lang==='en'?'Dish':'料理'}</div>` : (it.tag==='specialty' ? `<div class="tag-pill" style="background:#ffe299">特產</div>` : '');
    return `<div class="cell ${n?'':'empty'}" title="${itemDesc(id)}">
      <div class="ico" style="background:${it.bg};padding:4px">${itemBadgeHTML(id)}</div>
      <div class="nm">${itemName(id)}</div>
      <div class="ct">×${n}</div>
      ${badge}
    </div>`;
  }).join('');
}

function openStoragePanel(){
  closePanels();
  renderStoragePanel();
  $('storagePanel').style.display = 'block';
}

function renderStoragePanel(){
  syncBackpackVisuals();
  $('storageGrid').innerHTML = ITEM_IDS.map(id=>{
    const it = ITEMS[id];
    const inBag = inv[id] || 0;
    const inCab = state.homeStorage[id] || 0;
    return `<div class="card" style="padding:8px 10px;display:flex;flex-direction:column;gap:6px;background:${(inBag||inCab)?'rgba(255,252,245,0.92)':'rgba(245,240,232,0.55)'}">
      <div style="display:flex;align-items:center;gap:8px">
        <div style="width:36px;height:36px;border-radius:10px;background:${it.bg};padding:3px;flex-shrink:0">${itemBadgeHTML(id)}</div>
        <div style="min-width:0;flex:1">
          <div style="font-weight:700;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${itemName(id)}</div>
          <div style="font-size:11px;color:var(--brown-muted)">${state.lang==='en' ? `🎒 Bag: <b>${inBag}</b> ｜ 📦 Basket: <b style="color:#b85d28">${inCab}</b>` : `🎒 書包: <b>${inBag}</b> ｜ 📦 藤籃: <b style="color:#b85d28">${inCab}</b>`}</div>
        </div>
      </div>
      <div style="display:flex;gap:4px">
        <button class="btn btn-sm" data-store-add="${id}" style="flex:1;padding:3px 6px;font-size:11px" ${inBag>0?'':'disabled'}>${state.lang==='en' ? '📥 Store' : '📥 放入藤籃'}</button>
        <button class="btn btn-sm" data-store-take="${id}" style="flex:1;padding:3px 6px;font-size:11px" ${inCab>0?'':'disabled'}>${state.lang==='en' ? '📤 Take' : '📤 拿回書包'}</button>
      </div>
    </div>`;
  }).join('');

  $('storageGrid').querySelectorAll('[data-store-add]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = btn.getAttribute('data-store-add');
      if((inv[id]||0) <= 0) return;
      inv[id]--;
      state.homeStorage[id] = (state.homeStorage[id] || 0) + 1;
      sfx.pick();
      syncCabinet3DModels();
      renderStoragePanel();
      renderBag();
      save();
    });
  });

  $('storageGrid').querySelectorAll('[data-store-take]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = btn.getAttribute('data-store-take');
      if((state.homeStorage[id]||0) <= 0) return;
      if(getBagTotal() >= getMaxBagCap()){
        sfx.miss();
        toast(tStr('bagFullToast', getBagTotal(), getMaxBagCap()));
        return;
      }
      state.homeStorage[id]--;
      inv[id] = (inv[id] || 0) + 1;
      sfx.pick();
      syncCabinet3DModels();
      renderStoragePanel();
      renderBag();
      save();
    });
  });
}

function popup(text, worldPos){
  const v = worldPos.clone().project(camera);
  if(v.z>1) return;
  const d = document.createElement('div'); d.className='pop'; d.textContent=text;
  d.style.left = ((v.x*0.5+0.5)*innerWidth)+'px'; d.style.top = ((-v.y*0.5+0.5)*innerHeight)+'px';
  document.body.appendChild(d); setTimeout(()=>d.remove(),1450);
}
function addItem(id, n, worldPos, bypassCap=false){
  if(!bypassCap && getBagTotal() + n > getMaxBagCap()){
    // 若書包已滿，自動將多出的採集物寄放進貓咪小屋儲物櫃，不浪費任何收穫！
    state.homeStorage[id] = (state.homeStorage[id] || 0) + n;
    syncCabinet3DModels();
    toast(tStr('bagFullToast', getBagTotal(), getMaxBagCap()));
    save();
    return;
  }
  inv[id] = (inv[id]||0) + n;
  renderBag();
  save();
  if(worldPos) popup(`+${n} ${ITEMS[id].icon} ${itemName(id)}`, worldPos);
}

