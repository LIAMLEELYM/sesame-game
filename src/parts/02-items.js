/* ============ 2. 物品與食譜資料（擴充多款蘑菇、野菜、河魚、NPC 遠島特產與新食譜） ============ */
const ITEMS = {
  // 5 款野生蘑菇
  mush_red:     {icon:'🍄', bg:'#f6b0b0', tag:'mushroom', isIngredient:true,
                 zh:{name:'紅傘菇', desc:'傘面紅紅、帶著白斑點的母子野生蘑菇'},
                 en:{name:'Red Cap Mushroom', desc:'Plump red-capped wild mushroom pair with white spots'}},
  mush_brown:   {icon:'🍄', bg:'#e2c29a', tag:'mushroom', isIngredient:true,
                 zh:{name:'褐松茸', desc:'三株叢生、香氣濃郁的森林褐色松茸'},
                 en:{name:'Brown Porcini', desc:'Rich and earthy clustered forest brown mushrooms'}},
  mush_glow:    {icon:'✨', bg:'#aaf0e0', tag:'mushroom', isIngredient:true,
                 zh:{name:'發光菇', desc:'夜裡會發出藍綠微光與孢子星塵的半透明晶簇菇'},
                 en:{name:'Glow Shroom', desc:'Translucent bell mushroom that glows softly at night'}},
  mush_gold:    {icon:'🌼', bg:'#ffe394', tag:'mushroom', isIngredient:true,
                 zh:{name:'金冠雞油菌', desc:'傘緣呈波浪喇叭狀、帶有淡淡杏桃果香的黃金野菇'},
                 en:{name:'Golden Chanterelle', desc:'Trumpet-shaped golden mushroom with a fruity aroma'}},
  mush_purple:  {icon:'🔮', bg:'#dec2ff', tag:'mushroom', isIngredient:true,
                 zh:{name:'紫晶星傘菇', desc:'傘面如夜空紫水晶般閃耀星點的神秘森林傘菇'},
                 en:{name:'Amethyst Star-Cap', desc:'Deep violet mushroom speckled with starlight dots'}},

  // 3 款鮮嫩野菜＋香草與野花
  veg_wild:     {icon:'🥬', bg:'#c8ecb0', tag:'veg', isIngredient:true,
                 zh:{name:'翠玉野菜', desc:'雙層蓮座展開、掛著晨露水珠的脆嫩青江野菜'},
                 en:{name:'Crisp Wild Greens', desc:'Crisp layered rosette greens glistening with morning dew'}},
  veg_fiddle:   {icon:'🌱', bg:'#b5ebb8', tag:'veg', isIngredient:true,
                 zh:{name:'翡翠蕨菜', desc:'森林樹蔭下螺旋卷曲如小提琴頭的鮮嫩綠蕨菜'},
                 en:{name:'Fiddlehead Fern', desc:'Tender coiled emerald fern fronds from the shady grove'}},
  veg_radish:   {icon:'🥕', bg:'#ffc2c2', tag:'veg', isIngredient:true,
                 zh:{name:'櫻桃小蘿蔔', desc:'從泥土裡探出圓滾滾紅粉球根與翠綠羽葉的清甜水蘿蔔'},
                 en:{name:'Cherry Radish', desc:'Plump rosy-red root bulbs with crisp leafy tops'}},
  herb:         {icon:'🌿', bg:'#d8c8f4', tag:'herb', isIngredient:true,
                 zh:{name:'紫穗香草', desc:'帶著三層輪生薰衣草紫花的芬芳香草'},
                 en:{name:'Lavender Herb', desc:'Fragrant herb with tiered lavender blossoms'}},
  flower:       {icon:'🌸', bg:'#ffd1e0', tag:'flower', isIngredient:true,
                 zh:{name:'雙莖野花', desc:'高低錯落盛開、散發甜香的浮島多瓣野花'},
                 en:{name:'Meadow Wildflower', desc:'Sweet-smelling twin blossoms from the meadow'}},

  // 5 款河中游魚
  fish_crucian: {icon:'🐟', bg:'#b7dcf6', tag:'fish', isIngredient:true,
                 zh:{name:'銀鱗小鯽魚', desc:'在清澈溪水中成群擺尾游動的銀藍色小鯽魚'},
                 en:{name:'Silver Crucian', desc:'Lively silver-blue river fish'}},
  fish_perch:   {icon:'🐠', bg:'#b9ead8', tag:'fish', isIngredient:true,
                 zh:{name:'翠紋河鱸魚', desc:'背帶深綠條紋與橘色尾鰭、肉質細嫩的河鱸'},
                 en:{name:'Striped Perch', desc:'Tender river perch with olive stripes and orange fins'}},
  fish_koi:     {icon:'🎏', bg:'#ffe299', tag:'fish', isIngredient:true,
                 zh:{name:'紅白金鯉', desc:'鱗片閃耀紅白金紋的吉祥錦鯉，夜晚更易出沒'},
                 en:{name:'Golden Koi', desc:'Shimmering red-and-gold koi that loves the starlight'}},
  fish_sakura:  {icon:'🌸', bg:'#ffc8dc', tag:'fish', isIngredient:true,
                 zh:{name:'櫻花鉤吻鮭', desc:'體側帶有櫻花粉紅彩帶的珍貴溪流魚，常游近櫻花許願亭河段'},
                 en:{name:'Sakura Trout', desc:'Graceful stream fish with a cherry-blossom pink stripe'}},
  fish_moon:    {icon:'🌙', bg:'#c4d4ff', tag:'fish', isIngredient:true,
                 zh:{name:'星光蝶尾魚', desc:'擁有飄逸琉璃藍金雙尾鰭的夢幻小魚，宛如水中的流星'},
                 en:{name:'Moonlight Butterfly Fish', desc:'Dreamy sapphire-and-gold fish with flowing butterfly fins'}},

  // 6 款 NPC 專屬品種交換特產（小鳥遠島旅遊特產、松鼠堅果、兔子花房茶葉、青蛙溪谷珍寶）
  sp_skyberry:  {icon:'🍓', bg:'#ffb8d0', tag:'specialty', isIngredient:true,
                 zh:{name:'雲島星果', desc:'【小鳥啾啾遠島特產】啾啾飛往遠方雲端浮島帶回的星形紅莓，酸甜多汁'},
                 en:{name:'Sky-Isle Starberry', desc:'[Pip’s Distant-Isle Specialty] Juicy star-shaped berry from a distant cloud island'}},
  sp_nectar:    {icon:'🍯', bg:'#ffe699', tag:'specialty', isIngredient:true,
                 zh:{name:'遠島暖陽花蜜', desc:'【小鳥啾啾遠島特產】從高空向日葵浮島採集而來的琥珀色濃郁花蜜'},
                 en:{name:'Sun-Isle Golden Nectar', desc:'[Pip’s Distant-Isle Specialty] Rich amber floral nectar from a sunny sky isle'}},
  sp_chestnut:  {icon:'🌰', bg:'#deb887', tag:'specialty', isIngredient:true,
                 zh:{name:'蜜香甜栗', desc:'【松鼠果果＆主廚栗子私藏】樹冠高處熟透飽滿、帶有天然蜜香的森林板栗'},
                 en:{name:'Sweet Forest Chestnut', desc:'[Squirrel Specialty] Plump, naturally sweet chestnut from the high treetops'}},
  sp_pine:      {icon:'🌲', bg:'#d6c49e', tag:'specialty', isIngredient:true,
                 zh:{name:'琥珀松果仁', desc:'【松鼠果果私藏】從百年古松毬果中細心剝出的油脂飽滿松子仁'},
                 en:{name:'Amber Pine Nut', desc:'[Hazel’s Specialty] Rich, buttery pine nuts shelled from ancient pinecones'}},
  sp_tealeaf:   {icon:'🍵', bg:'#bde8c4', tag:'specialty', isIngredient:true,
                 zh:{name:'晨露花房茶葉', desc:'【長耳兔團團特調】在玻璃溫室中以清晨第一滴露水烘焙的翠綠嫩茶芽'},
                 en:{name:'Morning Dew Tea Leaf', desc:'[Clover’s Conservatory Specialty] Fragrant green tea buds roasted with morning dew'}},
  sp_clam:      {icon:'🐚', bg:'#c9eaf7', tag:'specialty', isIngredient:true,
                 zh:{name:'溪谷珍珠貝', desc:'【小青蛙呱呱潛水尋獲】瀑布深潭底閃耀著珍珠母貝光澤的鮮甜河貝'},
                 en:{name:'River Pearl Clam', desc:'[Puddle’s Deep-Pool Specialty] Sweet river clam with a pearlescent shell'}},

  // 9 道精緻料理菜品
  dish_mush_fish:     {icon:'🍲', bg:'#ffd6a5', tag:'dish', isDish:true,
                       zh:{name:'鮮菇燉魚湯', desc:'鮮魚與野菇慢火熬煮的奶白濃湯，暖胃又療癒'},
                       en:{name:'Mushroom Fish Bisque', desc:'Creamy, comforting soup simmered with fresh fish and mushrooms'}},
  dish_mush_veg:      {icon:'🥗', bg:'#d8f3dc', tag:'dish', isDish:true,
                       zh:{name:'野菇炒時蔬', desc:'爽脆野菜搭配多汁森林野菇大火快炒，香氣四溢'},
                       en:{name:'Sautéed Forest Greens', desc:'Crisp meadow greens stir-fried with fragrant wild mushrooms'}},
  dish_fish_veg:      {icon:'🍱', bg:'#cdeac0', tag:'dish', isDish:true,
                       zh:{name:'清蒸鮮魚佐野菜', desc:'以鮮嫩野菜鋪底清蒸而成的溪流鮮魚，保留最純粹的甘甜'},
                       en:{name:'Steamed Fish on Greens', desc:'Delicate steamed river fish served over tender wild greens'}},
  dish_moon_soup:     {icon:'🥣', bg:'#b8e0ff', tag:'dish', isDish:true,
                       zh:{name:'月光金鯉濃湯', desc:'【隱藏傳說料理】金鯉或星光魚與發光菇交織出如星空般閃耀的夢幻湯品'},
                       en:{name:'Moonlight Koi Consommé', desc:'[Secret Recipe] A luminous starlight soup made with Koi and Glow Shrooms'}},
  dish_berry_tart:    {icon:'🥧', bg:'#ffc9de', tag:'dish', isDish:true,
                       zh:{name:'雲島星果花蜜塔', desc:'【遠島特產料理】以小鳥啾啾帶回的雲島星果與暖陽花蜜烘焙的寶石水果塔'},
                       en:{name:'Sky-Berry Nectar Tart', desc:'[Specialty Dish] Jewel-like fruit tart glazed with Pip’s Sky-Isle Starberries and nectar'}},
  dish_chestnut_stew: {icon:'🥘', bg:'#f5cba7', tag:'dish', isDish:true,
                       zh:{name:'栗香松果煨野菇', desc:'【森林堅果料理】松鼠私藏的甜栗與松果仁慢煨野菇，濃郁堅果香氣撲鼻'},
                       en:{name:'Chestnut & Pine Nut Ragout', desc:'[Specialty Dish] Forest mushrooms braised with sweet chestnuts and toasted pine nuts'}},
  dish_sakura_tea:    {icon:'🍵', bg:'#d4f5e2', tag:'dish', isDish:true,
                       zh:{name:'晨露櫻花鮮魚茶泡飯', desc:'【花房河鮮料理】溫室晨露茶湯澆在炙燒櫻花鮭與珍珠貝上，清雅回甘'},
                       en:{name:'Sakura Fish & Clam Ochazuke', desc:'[Specialty Dish] Seared fish and pearl clam steeped in fragrant Morning Dew green tea'}},
  dish_rainbow_feast: {icon:'🍛', bg:'#ffe8a3', tag:'dish', isDish:true,
                       zh:{name:'浮島百味豐收盛典', desc:'【豪華特產拼盤】匯聚夥伴特產、鮮魚與山野時蔬的最高級浮島宴席料理'},
                       en:{name:'Floating Island Harvest Feast', desc:'[Grand Specialty] A lavish platter uniting island specialties, fresh fish, and wild harvest'}},
  dish_stew:          {icon:'🍛', bg:'#f7d9c4', tag:'dish', isDish:true,
                       zh:{name:'浮島田園雜燴鍋', desc:'將大自然的饋贈自由燉煮一鍋，充滿家常溫暖的驚喜滋味'},
                       en:{name:'Cozy Island Country Stew', desc:'A hearty, comforting medley of island ingredients simmered together'}}
};
const ITEM_IDS = Object.keys(ITEMS);

// 高精細手繪感 SVG 圖示（涵蓋所有新款蘑菇、野菜、小魚、NPC 特產與 9 道菜品！）
const ITEM_SVG = {
  mush_red: `<svg viewBox="0 0 64 64" width="100%" height="100%">
    <ellipse cx="32" cy="56" rx="18" ry="4" fill="rgba(90,60,40,0.2)"/>
    <path d="M24 34 Q22 48 26 54 L36 54 Q40 48 36 34 Z" fill="#f6e7c8" stroke="#8a5c3a" stroke-width="2"/>
    <path d="M22 36 Q30 40 38 36 L40 39 Q30 43 20 39 Z" fill="#fff8eb" stroke="#b89668" stroke-width="1.5"/>
    <path d="M10 34 C10 14, 52 14, 52 34 C42 37, 20 37, 10 34 Z" fill="#e6484d" stroke="#7a2024" stroke-width="2.2"/>
    <circle cx="22" cy="24" r="4.5" fill="#fffdf7"/><circle cx="35" cy="20" r="5" fill="#fffdf7"/>
    <circle cx="43" cy="28" r="3.5" fill="#fffdf7"/><circle cx="28" cy="30" r="3" fill="#fffdf7"/>
    <path d="M44 42 Q43 51 46 54 L51 54 Q53 50 50 42 Z" fill="#f6e7c8" stroke="#8a5c3a" stroke-width="1.6"/>
    <path d="M39 43 C39 33, 57 33, 57 43 Z" fill="#ee5a5f" stroke="#7a2024" stroke-width="1.8"/>
    <circle cx="48" cy="38" r="2.2" fill="#fffdf7"/>
  </svg>`,
  mush_brown: `<svg viewBox="0 0 64 64" width="100%" height="100%">
    <ellipse cx="32" cy="56" rx="20" ry="4.5" fill="rgba(80,55,35,0.22)"/>
    <path d="M16 38 Q14 49 18 54 L24 54 Q25 48 22 38 Z" fill="#eedbc0" stroke="#785234" stroke-width="1.8"/>
    <path d="M9 39 C9 26, 29 26, 29 39 Z" fill="#a87042" stroke="#5c381c" stroke-width="2"/>
    <path d="M27 32 Q25 47 29 55 L37 55 Q41 47 37 32 Z" fill="#f5e6cc" stroke="#785234" stroke-width="2"/>
    <path d="M17 33 C17 15, 47 15, 47 33 C37 36, 27 36, 17 33 Z" fill="#b87e4c" stroke="#5c381c" stroke-width="2.2"/>
    <ellipse cx="29" cy="23" rx="8" ry="3.5" fill="#cf9968" opacity="0.6"/>
    <path d="M41 40 Q40 49 43 54 L49 54 Q51 49 47 40 Z" fill="#eedbc0" stroke="#785234" stroke-width="1.8"/>
    <path d="M35 41 C35 29, 55 29, 55 41 Z" fill="#9c663b" stroke="#5c381c" stroke-width="2"/>
  </svg>`,
  mush_glow: `<svg viewBox="0 0 64 64" width="100%" height="100%">
    <circle cx="32" cy="30" r="24" fill="#4fffe0" opacity="0.22"/>
    <path d="M28 32 Q26 46 30 55 L35 55 Q37 46 35 32 Z" fill="#d4fff7" stroke="#289c8e" stroke-width="1.8"/>
    <path d="M14 34 C16 12, 48 12, 50 34 Q41 30 32 35 Q23 30 14 34 Z" fill="#64f5dc" stroke="#188074" stroke-width="2.2"/>
    <ellipse cx="32" cy="24" rx="10" ry="6" fill="#c8fff6" opacity="0.75"/>
    <circle cx="16" cy="18" r="2.5" fill="#fff9b0"/><circle cx="48" cy="16" r="2" fill="#a8fff0"/>
  </svg>`,
  mush_gold: `<svg viewBox="0 0 64 64" width="100%" height="100%">
    <path d="M25 32 Q27 46 28 54 L38 54 Q39 45 41 32 Z" fill="#ffd15c" stroke="#9e6714" stroke-width="2"/>
    <path d="M10 24 Q20 16 32 22 Q44 16 54 24 Q45 35 39 36 L25 36 Q19 35 10 24 Z" fill="#ffb72b" stroke="#9e6714" stroke-width="2.2"/>
    <path d="M26 35 L22 25 M32 36 L32 24 M38 35 L42 25" stroke="#d48817" stroke-width="1.6"/>
  </svg>`,
  mush_purple: `<svg viewBox="0 0 64 64" width="100%" height="100%">
    <path d="M28 32 Q26 46 29 55 L35 55 Q37 46 35 32 Z" fill="#e8dcff" stroke="#53348a" stroke-width="1.8"/>
    <path d="M12 34 C14 11, 50 11, 52 34 C40 37, 24 37, 12 34 Z" fill="#9b66e8" stroke="#46227a" stroke-width="2.2"/>
    <circle cx="24" cy="23" r="3" fill="#fff59e"/><circle cx="37" cy="20" r="2.5" fill="#ffd6ff"/><circle cx="42" cy="28" r="2.8" fill="#fff59e"/>
  </svg>`,
  veg_wild: `<svg viewBox="0 0 64 64" width="100%" height="100%">
    <path d="M22 52 C10 42, 8 22, 20 16 C28 12, 32 28, 30 48 Z" fill="#58b846" stroke="#2c6e22" stroke-width="2"/>
    <path d="M42 52 C54 42, 56 22, 44 16 C36 12, 32 28, 34 48 Z" fill="#68c954" stroke="#2c6e22" stroke-width="2"/>
    <path d="M32 54 C20 38, 20 12, 32 10 C44 12, 44 38, 32 54 Z" fill="#88df68" stroke="#2c6e22" stroke-width="2.2"/>
    <path d="M32 53 L32 18 M32 34 L26 26 M32 28 L38 21" stroke="#e8fadc" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`,
  veg_fiddle: `<svg viewBox="0 0 64 64" width="100%" height="100%">
    <path d="M26 55 Q24 35 28 22 C31 12, 44 13, 44 23 C44 31, 33 32, 33 25 C33 21, 38 20, 38 24" fill="none" stroke="#3ea848" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M38 55 Q42 40 46 30 C49 23, 56 24, 55 31 C54 36, 48 35, 49 31" fill="none" stroke="#62c958" stroke-width="4.5" stroke-linecap="round"/>
  </svg>`,
  veg_radish: `<svg viewBox="0 0 64 64" width="100%" height="100%">
    <path d="M26 24 C18 12, 24 8, 30 22 M32 23 C32 8, 38 8, 35 23 M37 24 C45 12, 50 16, 39 26" stroke="#52b043" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <circle cx="32" cy="37" r="14" fill="#ff5470" stroke="#8f1d32" stroke-width="2.2"/>
    <ellipse cx="27" cy="33" rx="4" ry="6" fill="#ff99aa" opacity="0.6"/>
    <path d="M32 51 L32 59" stroke="#ff5470" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`,
  herb: `<svg viewBox="0 0 64 64" width="100%" height="100%">
    <path d="M32 55 L20 20 M32 55 L32 14 M32 55 L44 20" stroke="#4d993e" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="32" cy="14" r="4.5" fill="#b48cf2" stroke="#5b3b9c" stroke-width="1.5"/>
    <circle cx="29" cy="21" r="4" fill="#c8a6ff" stroke="#5b3b9c" stroke-width="1.5"/>
    <circle cx="20" cy="20" r="4" fill="#b48cf2" stroke="#5b3b9c" stroke-width="1.5"/>
    <circle cx="44" cy="20" r="4" fill="#b48cf2" stroke="#5b3b9c" stroke-width="1.5"/>
  </svg>`,
  flower: `<svg viewBox="0 0 64 64" width="100%" height="100%">
    <path d="M32 34 Q30 46 33 56" stroke="#54a342" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="32" cy="16" r="8" fill="#ff9ebb" stroke="#b84b6d" stroke-width="1.8"/>
    <circle cx="44" cy="24" r="8" fill="#ffb3ca" stroke="#b84b6d" stroke-width="1.8"/>
    <circle cx="40" cy="37" r="8" fill="#ff9ebb" stroke="#b84b6d" stroke-width="1.8"/>
    <circle cx="24" cy="37" r="8" fill="#ffb3ca" stroke="#b84b6d" stroke-width="1.8"/>
    <circle cx="20" cy="24" r="8" fill="#ff9ebb" stroke="#b84b6d" stroke-width="1.8"/>
    <circle cx="32" cy="27" r="7" fill="#ffd84d" stroke="#b58318" stroke-width="2"/>
  </svg>`,
  fish_crucian: `<svg viewBox="0 0 64 64" width="100%" height="100%">
    <path d="M46 32 L58 21 L55 32 L58 43 Z" fill="#7fa6c4" stroke="#39566e" stroke-width="2"/>
    <ellipse cx="29" cy="32" rx="19" ry="11.5" fill="#b8d4ea" stroke="#39566e" stroke-width="2.2"/>
    <circle cx="17" cy="29" r="2.6" fill="#22303c"/>
  </svg>`,
  fish_perch: `<svg viewBox="0 0 64 64" width="100%" height="100%">
    <path d="M46 32 L59 20 L55 32 L59 44 Z" fill="#e07a42" stroke="#523c28" stroke-width="2"/>
    <ellipse cx="29" cy="32" rx="19.5" ry="12" fill="#8cd17e" stroke="#2f5c2b" stroke-width="2.2"/>
    <path d="M24 21 L23 39 M31 20 L30 41 M38 22 L37 39" stroke="#3d7538" stroke-width="3" stroke-linecap="round"/>
    <circle cx="17" cy="29" r="2.6" fill="#223026"/>
  </svg>`,
  fish_koi: `<svg viewBox="0 0 64 64" width="100%" height="100%">
    <path d="M45 32 L60 18 L55 32 L60 46 Z" fill="#ff7b3d" stroke="#8a3014" stroke-width="2"/>
    <ellipse cx="29" cy="32" rx="19.5" ry="12" fill="#fff8eb" stroke="#8a3014" stroke-width="2.2"/>
    <path d="M18 23 C25 20, 32 26, 28 34 C23 38, 16 31, 18 23 Z" fill="#ff5938"/>
    <circle cx="16.5" cy="29" r="2.6" fill="#2b1810"/>
  </svg>`,
  fish_sakura: `<svg viewBox="0 0 64 64" width="100%" height="100%">
    <path d="M45 32 L59 20 L54 32 L59 44 Z" fill="#ff8da8" stroke="#8a334c" stroke-width="2"/>
    <ellipse cx="29" cy="32" rx="19.5" ry="11" fill="#ffe6ee" stroke="#8a334c" stroke-width="2.2"/>
    <path d="M12 32 Q29 29 46 32" stroke="#ff6b96" stroke-width="4" fill="none"/>
    <circle cx="17" cy="29" r="2.5" fill="#2b1820"/>
  </svg>`,
  fish_moon: `<svg viewBox="0 0 64 64" width="100%" height="100%">
    <path d="M42 32 C54 14, 62 16, 56 32 C62 48, 54 50, 42 32 Z" fill="#70d6ff" stroke="#284b8c" stroke-width="2"/>
    <ellipse cx="27" cy="32" rx="17" ry="11" fill="#88aaff" stroke="#284b8c" stroke-width="2.2"/>
    <circle cx="28" cy="31" r="4" fill="#ffe878"/>
    <circle cx="16" cy="29" r="2.5" fill="#182040"/>
  </svg>`
};
function itemBadgeHTML(id){
  return ITEM_SVG[id] || `<span style="font-size:22px;line-height:1">${ITEMS[id]?.icon || '✨'}</span>`;
}

const RECIPES = [
  { id: 'dish_mush_fish',     secret: false, zhFormula: '任意蘑菇 + 任意魚（可加香草）',       enFormula: 'Any Mushroom + Any Fish (+ Herb)' },
  { id: 'dish_mush_veg',      secret: false, zhFormula: '任意野菜 + 任意蘑菇（可加香草）',     enFormula: 'Any Greens/Radish + Any Mushroom' },
  { id: 'dish_fish_veg',      secret: false, zhFormula: '任意魚 + 任意野菜（可加香草）',       enFormula: 'Any Fish + Any Greens/Radish' },
  { id: 'dish_berry_tart',    secret: false, zhFormula: '雲島星果/花蜜 + 野花/香草/野菜',      enFormula: 'Sky-Berry/Nectar + Flower/Herb/Greens' },
  { id: 'dish_chestnut_stew', secret: false, zhFormula: '蜜香甜栗/松果仁 + 任意蘑菇',          enFormula: 'Chestnut/Pine Nut + Any Mushroom' },
  { id: 'dish_sakura_tea',    secret: false, zhFormula: '晨露茶葉/珍珠貝 + 任意魚',            enFormula: 'Morning Tea/Pearl Clam + Any Fish' },
  { id: 'dish_rainbow_feast', secret: true,  zhFormula: '任意夥伴特產 + 任意魚 + 任意蘑菇/野菜', enFormula: 'Any Specialty + Fish + Mushroom/Greens' },
  { id: 'dish_moon_soup',     secret: true,  zhFormula: '金鯉/星光魚 + 發光菇/紫晶菇（隱藏食譜）', enFormula: 'Koi/Moon Fish + Glow/Purple Shroom' },
  { id: 'dish_stew',          secret: false, zhFormula: '其他任意 2～3 件食材組合',            enFormula: 'Any other combination of 2–3 ingredients' }
];

function matchRecipe(ingIds){
  const sortedIds = [...ingIds].sort();
  if((sortedIds.includes('fish_koi') || sortedIds.includes('fish_moon')) &&
     (sortedIds.includes('mush_glow') || sortedIds.includes('mush_purple'))){
    return 'dish_moon_soup';
  }
  const tags = sortedIds.map(id => ITEMS[id]?.tag || '');
  const hasMush = tags.includes('mushroom');
  const hasFish = tags.includes('fish');
  const hasVeg  = tags.includes('veg');
  const hasSpec = tags.includes('specialty');

  if(hasSpec){
    if(hasFish && (hasMush || hasVeg) && ingIds.length >= 3) return 'dish_rainbow_feast';
    if(sortedIds.includes('sp_skyberry') || sortedIds.includes('sp_nectar')) return 'dish_berry_tart';
    if((sortedIds.includes('sp_chestnut') || sortedIds.includes('sp_pine')) && hasMush) return 'dish_chestnut_stew';
    if((sortedIds.includes('sp_tealeaf') || sortedIds.includes('sp_clam')) && hasFish) return 'dish_sakura_tea';
    if(hasMush) return 'dish_chestnut_stew';
    if(hasFish) return 'dish_sakura_tea';
    return 'dish_berry_tart';
  }
  if(!tags.includes('flower')){
    if(hasMush && hasFish && !hasVeg) return 'dish_mush_fish';
    if(hasMush && hasVeg && !hasFish) return 'dish_mush_veg';
    if(hasFish && hasVeg && !hasMush) return 'dish_fish_veg';
  }
  return 'dish_stew';
}
