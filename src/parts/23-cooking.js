/* ============ 23. 烹飪系統與食譜圖鑑 ============ */
let cookSlots = [null, null, null];
let isCookingAnim = false;

function openCookPanel(){
  closePanels();
  cookSlots = [null, null, null];
  renderCookPanel();
  $('cookPanel').style.display = 'block';
}

function renderCookPanel(){
  for(let i=0;i<3;i++){
    const el = $('cookSlot'+i);
    const id = cookSlots[i];
    if(id){
      el.innerHTML = `<div style="width:36px;height:36px">${itemBadgeHTML(id)}</div><div class="slot-nm">${itemName(id)}</div>`;
    } else {
      el.innerHTML = `<span style="opacity:.4">+</span>`;
    }
  }
  const activeIngs = cookSlots.filter(Boolean);
  const hintEl = $('cookHint');
  if(activeIngs.length < 2){
    hintEl.textContent = tStr('cookSelectHint');
  } else {
    const outId = matchRecipe(activeIngs);
    hintEl.textContent = `${tStr('cookPreview')}${ITEMS[outId].icon} ${itemName(outId)}`;
  }

  const used = {};
  activeIngs.forEach(id => used[id] = (used[id]||0)+1);

  const ingIds = ITEM_IDS.filter(id => ITEMS[id].isIngredient);
  $('cookPicker').innerHTML = ingIds.map(id=>{
    const it = ITEMS[id];
    const remain = Math.max(0, inv[id] - (used[id]||0));
    return `<div class="cell ${remain>0?'clickable':'empty'}" data-ing="${id}">
      <div class="ico" style="background:${it.bg};width:38px;height:38px;padding:3px">${itemBadgeHTML(id)}</div>
      <div class="nm">${itemName(id)}</div>
      <div class="ct">×${remain}</div>
    </div>`;
  }).join('');

  $('cookPicker').querySelectorAll('[data-ing]').forEach(cell=>{
    cell.addEventListener('click', ()=>{
      if(isCookingAnim) return;
      const id = cell.getAttribute('data-ing');
      const usedCount = cookSlots.filter(x=>x===id).length;
      if(inv[id] - usedCount <= 0) return;
      const emptyIdx = cookSlots.findIndex(x=>x===null);
      if(emptyIdx === -1) return;
      cookSlots[emptyIdx] = id;
      sfx.pick();
      renderCookPanel();
    });
  });
}

[0,1,2].forEach(i=>{
  $('cookSlot'+i).addEventListener('click', ()=>{
    if(isCookingAnim || !cookSlots[i]) return;
    cookSlots[i] = null;
    sfx.pick();
    renderCookPanel();
  });
});

$('btnClearCook').addEventListener('click', ()=>{
  if(isCookingAnim) return;
  cookSlots = [null, null, null];
  renderCookPanel();
});

$('btnStartCook').addEventListener('click', ()=>{
  if(isCookingAnim) return;
  const activeIngs = cookSlots.filter(Boolean);
  if(activeIngs.length < 2){
    toast(tStr('cookNeedMore'));
    return;
  }
  activeIngs.forEach(id => { inv[id] = Math.max(0, inv[id]-1); });
  const resultId = matchRecipe(activeIngs);

  isCookingAnim = true;
  $('potVisual').classList.add('boiling');
  $('cookHint').textContent = tStr('cookCooking');
  sfx.boil();
  setTimeout(()=>sfx.boil(), 450);
  setTimeout(()=>sfx.boil(), 900);

  stoveObj.steam.forEach((s, idx)=>{
    s.active = true;
    s.t = idx / stoveObj.steam.length;
    s.m.visible = true;
  });

  setTimeout(()=>{
    isCookingAnim = false;
    $('potVisual').classList.remove('boiling');
    cookSlots = [null, null, null];

    const isNew = !state.unlockedRecipes.includes(resultId);
    if(isNew) state.unlockedRecipes.push(resultId);

    const wp = player.pos.clone(); wp.y += 1.9;
    addItem(resultId, 1, wp);
    if(typeof spawnCookedDish3D === 'function') spawnCookedDish3D(resultId);
    sfx.ding();
    happyFaceTimer = 2.6;
    if(player.grounded){ player.vy = 5.6; player.grounded = false; }

    let msg = tStr('cookSuccess', `${ITEMS[resultId].icon} ${itemName(resultId)}`);
    if(isNew) msg += ' ' + tStr('cookNewRecipe');
    toast(msg);
    renderCookPanel();
    renderRecipes();
  }, 1650);
});

function updateStoveAnim(dt, t){
  if(!stoveObj.lid) return;
  if(isCookingAnim){
    stoveObj.lid.position.y = 1.78 + Math.abs(Math.sin(t*22))*0.15;
    stoveObj.lid.rotation.z = Math.sin(t*26)*0.18;
  } else {
    stoveObj.lid.position.y = 1.78;
    stoveObj.lid.rotation.z = 0;
  }
  const maxSteam = state.quality==='low' ? 4 : 8;
  stoveObj.steam.forEach((s, idx)=>{
    if(idx >= maxSteam){ s.m.visible = false; return; }
    if(!isCookingAnim && !s.active){ s.m.visible = false; return; }
    s.t += dt * (isCookingAnim ? 1.1 : 0.45);
    if(s.t >= 1){
      if(isCookingAnim){ s.t = 0; }
      else { s.active = false; s.m.visible = false; return; }
    }
    s.m.visible = true;
    const u = s.t;
    s.m.position.set(Math.sin(u*6+idx)*0.22, 1.85 + u*1.8, Math.cos(u*5+idx)*0.22);
    s.m.scale.setScalar(0.11 + u*0.26);
    s.m.material.opacity = (1-u)*0.68;
  });
}

function renderRecipes(){
  const unlockedCount = state.unlockedRecipes.length;
  $('recipeProgress').textContent = `${unlockedCount} / ${RECIPES.length}`;
  $('recipeGrid').innerHTML = RECIPES.map(r=>{
    const unlocked = state.unlockedRecipes.includes(r.id);
    const it = ITEMS[r.id];
    const formula = state.lang==='en' ? r.enFormula : r.zhFormula;
    const bonusTxt = state.lang==='en' ? '🎁 Gift Affection +20 · Displayed in 3D at Kitchen Pavilion' : '🎁 贈禮好感 +20 · 已於料理亭餐桌 3D 擺盤展示';
    if(unlocked){
      return `<div class="recipe-card">
        <div class="ico" style="background:${it.bg};padding:4px">${itemBadgeHTML(r.id)}</div>
        <div class="recipe-info">
          <div class="recipe-title">${itemName(r.id)} ${r.secret?`<span class="badge">${tStr('secretTag')}</span>`:''}</div>
          <div class="recipe-ing">🍲 ${formula}</div>
          <div class="recipe-desc">${itemDesc(r.id)}</div>
          <div style="font-size:11px;color:#b86b35;margin-top:3px;font-weight:600">${bonusTxt}</div>
        </div>
      </div>`;
    } else {
      return `<div class="recipe-card locked">
        <div class="ico" style="padding:4px">${itemBadgeHTML(r.id)}</div>
        <div class="recipe-info">
          <div class="recipe-title">${tStr('lockedRecipeName')} ${r.secret?`<span class="badge">${tStr('secretTag')}</span>`:''}</div>
          <div class="recipe-ing">❔ ${formula}</div>
          <div class="recipe-desc">${tStr('lockedRecipeDesc')}</div>
        </div>
      </div>`;
    }
  }).join('');
}

