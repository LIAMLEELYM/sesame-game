/* ============ 22. 預留 LLM 自由對話接口與本地對話選擇器 ============ */
async function generateNpcReply(npcId, playerText, context){
  const inst = npcInstances.find(o=>o.data.id===npcId);
  if(!inst) return '';
  const n = inst.data;
  const loc = npcLocale(n);
  const st = state.npcData[npcId];

  if(window.CUSTOM_LLM_ENDPOINT && playerText){
    try{
      const res = await fetch(window.CUSTOM_LLM_ENDPOINT, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({npcId, playerText, context})
      });
      if(res.ok){
        const d = await res.json();
        if(d && d.reply) return d.reply;
      }
    }catch(e){}
  }

  if(playerText && playerText.trim()){
    const q = playerText.trim().toLowerCase();
    if(q.includes('釣') || q.includes('魚') || q.includes('fish') || q.includes('koi')){
      return state.lang==='en'
        ? `${loc.name}: The river is full of life! Try fishing by the sandy bank—Golden Koi love the night sky!`
        : `${loc.name}：河裡有小鯽魚、銀鱸，到了晚上還有機會釣到閃閃發光的金鯉喔！`;
    }
    if(q.includes('煮') || q.includes('吃') || q.includes('食譜') || q.includes('cook') || q.includes('food') || q.includes('recipe')){
      return state.lang==='en'
        ? `${loc.name}: Head to the "🍳 Kitchen Pavilion" along the stone path! Combine Golden Koi and Glow Shroom for Moonlight Fish Soup!`
        : `${loc.name}：順著石頭小路去中央東側的「🍳 料理廚房亭」吧！用「金鯉 + 發光菇」可以煮出隱藏食譜「月光魚湯」喔！`;
    }
    if(q.includes('早') || q.includes('晚') || q.includes('好') || q.includes('hi') || q.includes('hello') || q.includes('meow') || q.includes('喵')){
      return state.lang==='en'
        ? `${loc.name}: Meow to you too! Hearing you chat always warms my heart on this cozy floating island~`
        : `${loc.name}：喵嗚～跟你聊天真的好開心！今天在浮島上過得還愉快嗎？`;
    }
  }

  const pool = [];
  if(context.periodIdx === 1 || context.periodIdx === 2) pool.push({id:'morning', text:loc.morning});
  if(context.periodIdx === 5) pool.push({id:'dusk', text:loc.dusk});
  if(context.periodIdx === 0 || context.periodIdx === 6) pool.push({id:'night', text:loc.night});
  if(st.affection >= 25) pool.push({id:'highAff', text:loc.highAff});
  if(!st.questDone) pool.push({id:'quest', text:loc.questAsk});
  loc.topics.forEach((txt, idx)=> pool.push({id:'t'+idx, text:txt}));

  const recent = st.lastTopics || [];
  let candidates = pool.filter(p => !recent.includes(p.id));
  if(candidates.length === 0) candidates = pool;
  const pick = candidates[Math.floor(Math.random()*candidates.length)];
  st.lastTopics.push(pick.id);
  if(st.lastTopics.length > 4) st.lastTopics.shift();
  save();
  return pick.text;
}
window.generateNpcReply = generateNpcReply;

function startTypewriter(text){
  clearInterval(twTimer);
  twFullText = text;
  const el = $('dlgText');
  el.textContent = '';
  let idx = 0;
  twTimer = setInterval(()=>{
    if(idx < twFullText.length){
      el.textContent += twFullText[idx];
      if(idx % 3 === 0) sfx.talk();
      idx++;
    } else {
      clearInterval(twTimer);
    }
  }, 24);
}

async function openNpcDialogue(inst){
  closePanels(false);
  activeNpc = inst;
  const n = inst.data;
  const loc = npcLocale(n);
  const st = state.npcData[n.id];

  $('dlgAvatar').textContent = n.icon;
  $('dlgName').textContent = loc.name;
  $('dlgRole').textContent = loc.role;
  $('dlgAff').textContent = `❤️ ${st.affection}`;
  $('dlgGiftRow').style.display = 'none';
  $('dlgTradeRow').style.display = 'none';
  $('dlgAskRow').style.display = 'none';
  $('dialogueBox').style.display = 'block';

  // 與 NPC 對話時，若尚未接取該 NPC 的心願委託，自動接取並列入畫面左側的 Online 遊戲風格任務追蹤欄！
  if(!st.questAccepted && !st.questDone){
    st.questAccepted = true;
    save();
    renderQuestTracker();
    toast(tStr('questAcceptedToast', loc.name));
  }
  updateQuestButton();
  renderQuestTracker();

  const reply = await generateNpcReply(n.id, '', {
    h: state.h,
    periodIdx: periodIndex(state.h),
    affection: st.affection,
    gifted: st.gifted
  });
  startTypewriter(reply);
}

let qtCollapsed = false;
function renderQuestTracker(){
  const listEl = $('qtList');
  const titleEl = $('qtTitle');
  if(!listEl || !titleEl) return;

  const activeQuests = [];
  // 1. 若尚未背起小書包，第一項顯示新手引導心願：「🎒 背起門口的小書包」
  if(!state.hasBackpack){
    activeQuests.push({
      id: 'starter_pack',
      icon: '🎒',
      title: state.lang==='en' ? 'Put On Backpack' : '背起門口的小書包',
      progText: '0/1',
      ready: false,
      desc: state.lang==='en' ? 'Press E or B by your door' : '在家門口按 E 或 B 背上書包吧',
      rwText: state.lang==='en' ? '✨ Carry up to 20 items' : '✨ 小書包能裝 20 樣東西喔',
      onClick: ()=>toggleBackpackState()
    });
  }

  // 2. 列出所有已接取的夥伴心願（單行整齊排版，即時進度 0/1 -> 1/1）
  NPCS.forEach(n=>{
    const st = state.npcData[n.id];
    if(!st || st.questDone || !st.questAccepted) return;
    const loc = npcLocale(n);
    const wantId = n.quest.want;
    const haveCount = Math.min(1, inv[wantId] || 0);
    const isReady = haveCount >= 1;
    const rwId = n.quest.reward;
    activeQuests.push({
      id: 'q_' + n.id,
      icon: n.icon,
      title: state.lang==='en' ? `${loc.name}'s Wish` : `${loc.name}的小心願`,
      progText: `${haveCount}/1`,
      ready: isReady,
      desc: state.lang==='en'
        ? (isReady ? `✨ Found it! Bring ${ITEMS[wantId].icon} ${itemName(wantId)} to ${loc.name}` : `Find: ${ITEMS[wantId].icon} ${itemName(wantId)} ×1`)
        : (isReady ? `✨ 找齊囉！拿去給【${loc.name}】吧` : `幫忙找：${ITEMS[wantId].icon} ${itemName(wantId)} ×1`),
      rwText: state.lang==='en' ? `🎁 Gift: ${ITEMS[rwId].icon} ${itemName(rwId)} ×${n.quest.rewardCount}` : `🎁 回禮：${ITEMS[rwId].icon} ${itemName(rwId)} ×${n.quest.rewardCount}`,
      onClick: ()=>{
        const inst = npcInstances.find(o=>o.data.id===n.id);
        if(inst){
          toast(state.lang==='en' ? `📍 ${loc.name} is strolling nearby!` : `📍 【${loc.name}】正在島上散步，快去找 TA 聊聊吧～`);
        }
      }
    });
  });

  // 3. 若所有心願都已完成，顯示夥伴私房好物交換提示
  if(activeQuests.length === 0){
    NPCS.slice(0, 2).forEach(n=>{
      const loc = npcLocale(n);
      const tr = (n.trades || [])[0];
      if(!tr) return;
      const outIt = ITEMS[tr.receive];
      activeQuests.push({
        id: 'tr_' + n.id,
        icon: n.icon,
        title: state.lang==='en' ? `${loc.name}'s Goodies` : `${loc.name}的私房好物`,
        progText: '🎁',
        ready: false,
        desc: state.lang==='en' ? tr.give.enLabel : tr.give.zhLabel,
        rwText: state.lang==='en' ? `➔ Get ${outIt.icon} ${itemName(tr.receive)} ×${tr.count}` : `➔ 換 ${outIt.icon} ${itemName(tr.receive)} ×${tr.count}`,
        onClick: ()=>{}
      });
    });
  }

  titleEl.textContent = tStr('qtHeaderTitle', activeQuests.length);
  listEl.innerHTML = activeQuests.map((q, idx)=>`
    <div class="qt-item ${q.ready?'ready':''}" data-qt-idx="${idx}">
      <div class="qt-title">
        <span class="qt-title-txt">${q.icon} ${q.title}</span>
        <span class="qt-prog">${q.progText}</span>
      </div>
      <div class="qt-desc">${q.desc}</div>
      <div class="qt-rw">${q.rwText}</div>
    </div>
  `).join('');

  listEl.querySelectorAll('[data-qt-idx]').forEach(el=>{
    el.addEventListener('click', ()=>{
      const idx = parseInt(el.getAttribute('data-qt-idx'), 10);
      if(activeQuests[idx] && activeQuests[idx].onClick) activeQuests[idx].onClick();
    });
  });
}

if($('qtHeader')){
  $('qtHeader').addEventListener('click', ()=>{
    qtCollapsed = !qtCollapsed;
    if($('qtList')) $('qtList').style.display = qtCollapsed ? 'none' : 'flex';
    if($('qtToggleIcon')) $('qtToggleIcon').textContent = qtCollapsed ? '▶' : '▼';
  });
}

function updateQuestButton(){
  if(!activeNpc) return;
  const n = activeNpc.data;
  const st = state.npcData[n.id];
  const btnQ = $('btnDlgQuest');
  if(!st.questDone && inv[n.quest.want] > 0){
    btnQ.style.display = 'inline-flex';
    btnQ.textContent = tStr('dlgQuest', `${ITEMS[n.quest.want].icon} ${itemName(n.quest.want)}`);
  } else {
    btnQ.style.display = 'none';
  }
}

function renderGiftList(){
  if(!activeNpc) return;
  const list = $('dlgGiftList');
  const available = ITEM_IDS.filter(id => inv[id] > 0);
  if(available.length === 0){
    list.innerHTML = `<div style="font-size:12px;color:var(--brown-muted)">${tStr('noGiftItems')}</div>`;
    return;
  }
  list.innerHTML = available.map(id=>{
    const it = ITEMS[id];
    return `<button class="btn btn-sm" data-gift="${id}">${it.icon} ${itemName(id)} ×${inv[id]}</button>`;
  }).join('');
  list.querySelectorAll('[data-gift]').forEach(btn=>{
    btn.addEventListener('click', ()=> giveGiftToNpc(btn.getAttribute('data-gift')));
  });
}

function giveGiftToNpc(itemId){
  if(!activeNpc || inv[itemId] <= 0) return;
  inv[itemId]--;
  const n = activeNpc.data;
  const loc = npcLocale(n);
  const st = state.npcData[n.id];
  const it = ITEMS[itemId];

  let gain = 8;
  let msg = loc.giftLike;
  if(itemId === n.favItem || (it.isDish && itemId === 'dish_moon_soup')){
    gain = 22;
    msg = loc.giftLove;
  } else if(it.isDish || n.favTags.includes(it.tag)){
    gain = 15;
    msg = loc.giftLove;
  }

  st.affection += gain;
  st.gifted = true;
  $('dlgAff').textContent = `❤️ ${st.affection}`;
  $('dlgGiftRow').style.display = 'none';
  sfx.gift();
  happyFaceTimer = 2.2;
  const wp = activeNpc.pos.clone(); wp.y += 1.6;
  popup(`❤️ +${gain}`, wp);
  if(player.grounded){ player.vy = 4.5; player.grounded = false; }
  updateQuestButton();
  renderBag();
  save();
  startTypewriter(msg);
}

function completeNpcQuest(){
  if(!activeNpc) return;
  const n = activeNpc.data;
  const loc = npcLocale(n);
  const st = state.npcData[n.id];
  if(st.questDone || inv[n.quest.want] <= 0) return;

  inv[n.quest.want]--;
  st.questDone = true;
  st.affection += 20;
  $('dlgAff').textContent = `❤️ ${st.affection}`;
  const rwId = n.quest.reward, rwCt = n.quest.rewardCount;
  const wp = activeNpc.pos.clone(); wp.y += 1.6;
  addItem(rwId, rwCt, wp);
  sfx.gift();
  happyFaceTimer = 2.5;
  updateQuestButton();
  renderQuestTracker();
  startTypewriter(loc.giftLove);
  toast(tStr('questDoneToast', loc.name, `${ITEMS[rwId].icon} ${itemName(rwId)}`, rwCt));
}

function renderTradeList(){
  if(!activeNpc) return;
  const n = activeNpc.data;
  const trades = n.trades || [];
  const list = $('dlgTradeList');
  list.innerHTML = trades.map((tr, idx)=>{
    const reqLabel = state.lang==='en' ? tr.give.enLabel : tr.give.zhLabel;
    const outItem = ITEMS[tr.receive];
    return `<button class="btn btn-sm" data-trade-idx="${idx}" style="display:inline-flex;align-items:center;gap:5px">
      <span>${reqLabel}</span> ➔ <b>${outItem.icon} ${itemName(tr.receive)} ×${tr.count}</b>
    </button>`;
  }).join('');
  list.querySelectorAll('[data-trade-idx]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      executeNpcTrade(parseInt(btn.getAttribute('data-trade-idx'), 10));
    });
  });
}

function executeNpcTrade(idx){
  if(!activeNpc) return;
  const n = activeNpc.data;
  const loc = npcLocale(n);
  const tr = (n.trades || [])[idx];
  if(!tr) return;

  // 檢查玩家背包是否有足夠的指定物品或指定類別物品
  const giveSpec = tr.give;
  let availableCount = 0;
  const candidateIds = [];
  if(giveSpec.id){
    availableCount = inv[giveSpec.id] || 0;
    if(availableCount > 0) candidateIds.push(giveSpec.id);
  } else if(giveSpec.tag){
    ITEM_IDS.forEach(k=>{
      if(ITEMS[k]?.tag === giveSpec.tag && (inv[k]||0) > 0){
        availableCount += inv[k];
        candidateIds.push(k);
      }
    });
  }

  if(availableCount < giveSpec.count){
    sfx.miss();
    toast(tStr('tradeNeedToast', state.lang==='en' ? giveSpec.enLabel : giveSpec.zhLabel));
    return;
  }

  // 扣除交換所需材料
  let rem = giveSpec.count;
  for(const cid of candidateIds){
    while(inv[cid] > 0 && rem > 0){
      inv[cid]--;
      rem--;
    }
    if(rem <= 0) break;
  }

  // 給予 NPC 專屬特產並提升好感
  const st = state.npcData[n.id];
  st.affection += 12;
  $('dlgAff').textContent = `❤️ ${st.affection}`;
  const wp = activeNpc.pos.clone(); wp.y += 1.6;
  addItem(tr.receive, tr.count, wp, true);
  sfx.gift();
  happyFaceTimer = 2.5;
  renderTradeList();
  renderBag();
  save();
  const outLabel = `${ITEMS[tr.receive].icon} ${itemName(tr.receive)}`;
  startTypewriter(loc.giftLove);
  toast(tStr('tradeSuccessToast', outLabel));
}

