/* ============ 3. NPC 與對話資料（含無穿模室內點 indoorSpot 與動物品種專屬特產交換 trades） ============ */
const NPCS = [
  {
    id: 'bird',
    icon: '🐦',
    species: 'bird',
    home: {x:-3.5, z:2.5},
    indoorSpot: {x:-14.0, z:15.2}, // 玻璃花房茶屋前側寬敞地毯區（避開吧台與茶桌）
    roamRadius: 6.5,
    sleepSpot: {x:-14.0, z:15.2},
    favTags: ['flower','herb','dish','specialty'],
    favItem: 'dish_berry_tart',
    quest: {want:'flower', reward:'sp_skyberry', rewardCount:2},
    trades: [
      { give:{tag:'mushroom', count:2, zhLabel:'任意蘑菇 ×2', enLabel:'Any Mushroom ×2'}, receive:'sp_skyberry', count:1 },
      { give:{id:'flower', count:2, zhLabel:'雙莖野花 ×2', enLabel:'Wildflower ×2'}, receive:'sp_nectar', count:1 }
    ],
    colors: {main:0x66b2ff, sub:0xffe27a, beak:0xff944d},
    zh: {
      name: '啾啾',
      role: '跨島飛行旅人 · 小藍鳥',
      topics: [
        '啾啾～我有翅膀可以飛到雲海彼端的「雲莓浮島」和「向日葵高空島」去旅遊喔！',
        '我在其他小島收集了好多這座島沒有的野生特產，像是「🍓 雲島星果」和「🍯 遠島暖陽花蜜」，點「🔄 特產交換」就能用蘑菇或野花跟我換！',
        '你看你新蓋好的「🏠 貓咪收納小屋」就在中央廣場西側，把採集到的東西放進小屋櫃子裡，櫃子會 1:1 擺出實物呢！',
        '背上你的小書包（按 B 可隨時放下或背起），裝滿 20 格食材後記得回貓咪小屋放進木櫃裡喔～',
        '用我帶回來的「🍓 雲島星果」加上野花或香草去料理亭烘焙，就能做出寶石般的「🥧 雲島星果花蜜塔」！'
      ],
      morning: '早安呀小藍貓！我剛從遠方的雲端群島飛回來，翅膀上還帶著晨霧與星果的香氣呢～',
      dusk: '夕陽把整片雲海染成橘粉色了，從空中俯瞰你的貓咪小屋和風車真的像童話一樣！',
      night: '夜深囉，我們一起進玻璃茶屋或你的貓咪小屋裡坐坐，聽我講其他浮島的旅行故事吧！',
      highAff: '飛過這麼多座浮島，只有你這隻圓滾滾的小藍貓是我最想每天見到的摯友♪',
      giftLove: '哇！這正是我最喜歡的美味，謝謝你！我要飛上樹梢為你唱一首專屬的遠島民謠！',
      giftLike: '啾啾～謝謝你的禮物！我會好好珍藏在我的跨島旅行郵差包裡！',
      questAsk: '我正準備回信給遠島的朋友，能幫我摘一朵「🌸 雙莖野花」做乾燥押花嗎？我會送你 2 顆雲島星果！'
    },
    en: {
      name: 'Pip',
      role: 'Sky-Island Traveler · Bluebird',
      topics: [
        'Chirp~ Since I can fly across the cloud sea, I often travel to distant floating islands!',
        'I brought back rare off-island specialties like "🍓 Sky-Isle Starberries" and "🍯 Golden Nectar"! Click "🔄 Trade Specialties" to trade mushrooms or flowers with me!',
        'Your new "🏠 Cat Storage Cottage" is right by the plaza—any items you store appear 1:1 on the wooden cubby shelves!',
        'Press B anytime to set your cute backpack down or pick it back up!'
      ],
      morning: 'Good morning! I just flew back from Cloud-Berry Isle with fresh starberries!',
      dusk: 'Flying over the sunset windmill and your cozy Cat Cottage is the best view in the sky!',
      night: 'The stars are out! Let’s relax indoors and trade stories of distant islands!',
      highAff: 'Out of all the floating islands I have visited, this one is my favorite because of you♪',
      giftLove: 'Chirpy-chirp! My absolute favorite! Thank you so much!',
      giftLike: 'Thank you! I will tuck this safely into my travel mailbag!',
      questAsk: 'Could you bring me 1 "🌸 Meadow Wildflower"? I’ll trade you 2 Sky-Isle Starberries!'
    }
  },
  {
    id: 'rabbit',
    icon: '🐰',
    species: 'rabbit',
    home: {x:-12.5, z:9.5},
    indoorSpot: {x:-15.0, z:15.2},
    roamRadius: 5.5,
    sleepSpot: {x:-15.0, z:15.2},
    favTags: ['veg','mushroom','dish','specialty'],
    favItem: 'dish_mush_veg',
    quest: {want:'mush_red', reward:'sp_tealeaf', rewardCount:2},
    trades: [
      { give:{id:'mush_glow', count:1, zhLabel:'發光菇 ×1', enLabel:'Glow Shroom ×1'}, receive:'sp_tealeaf', count:1 },
      { give:{tag:'veg', count:2, zhLabel:'任意野菜/蘿蔔/蕨菜 ×2', enLabel:'Any Greens/Radish ×2'}, receive:'sp_tealeaf', count:1 }
    ],
    colors: {main:0xfff5e8, sub:0xffb8d0, ear:0xff9ebb},
    zh: {
      name: '團團',
      role: '溫室茶藝與菜園園丁 · 長耳兔',
      topics: [
        '歡迎光臨玻璃花房茶屋！我每天清晨都會採摘沾滿露水的「🍵 晨露花房茶葉」，你可以拿野菜或發光菇跟我交換喔！',
        '現在島上除了翠玉野菜，還長出了卷曲的「🌱 翡翠蕨菜」和圓滾滾的「🥕 櫻桃小蘿蔔」，採集起來超有成就感！',
        '你的「🏠 貓咪收納小屋」太溫馨了，把 5 朵紅傘菇放進小木櫃裡，格子裡真的會整整齊齊出現 5 朵紅傘菇呢！',
        '用我的晨露茶葉搭配河裡的櫻花鮭一起料理，可以做出清香回甘的「🍵 晨露櫻花鮮魚茶泡飯」喔！'
      ],
      morning: '早安！我剛在溫室裡烘焙好新鮮的「🍵 晨露花房茶葉」，快來跟我交換吧！',
      dusk: '暮色降臨了，溫室與你的貓咪小屋都亮起了溫暖的燈光！',
      night: '晚上在溫室裡聞著茶香與花香，所有的疲憊都融化了呢。',
      highAff: '我們已經是最要好的朋友啦！我最珍貴的晨露嫩茶永遠為你留一份！',
      giftLove: '天呀！這個香味太迷人了，我的長耳朵都開心地立起來了！謝謝你！',
      giftLike: '好貼心的禮物！謝謝你總是想到我，摸摸頭～',
      questAsk: '我正在研究紅傘菇與茶葉的伴生土壤，能幫我找一朵「🍄 紅傘菇」嗎？我會送你 2 份晨露茶葉！'
    },
    en: {
      name: 'Clover',
      role: 'Conservatory Tea Master · Bunny',
      topics: [
        'I roast "🍵 Morning Dew Tea Leaves" inside the Glass Tea House! Trade wild greens or glow shrooms with me!',
        'Have you seen the new Spiral Fiddlehead Ferns and plump Cherry Radishes growing across the island?',
        'Your Cat Storage Cottage shelves display every single mushroom and vegetable you store 1:1!'
      ],
      morning: 'Good morning! Fresh Morning Dew Tea Leaves are ready for trading!',
      dusk: 'The conservatory and your Cat Cottage look so warm in the sunset glow!',
      night: 'Relaxing indoors at night with floral tea is pure bliss.',
      highAff: 'You are my dearest friend on the island!',
      giftLove: 'Oh my! My long ears perked right up—thank you!!',
      giftLike: 'Such a thoughtful gift, thank you!',
      questAsk: 'Could you bring me 1 "🍄 Red Cap Mushroom"? I will give you 2 Morning Dew Tea Leaves!'
    }
  },
  {
    id: 'squirrel',
    icon: '🐿️',
    species: 'squirrel',
    home: {x:-3.0, z:-11.5},
    indoorSpot: {x:-2.0, z:-15.0}, // 星光圖書交誼廳前側地毯中央（避開書桌與沙發）
    roamRadius: 5.5,
    sleepSpot: {x:-2.0, z:-15.0},
    favTags: ['mushroom','herb','dish','specialty'],
    favItem: 'dish_chestnut_stew',
    quest: {want:'herb', reward:'sp_chestnut', rewardCount:2},
    trades: [
      { give:{tag:'mushroom', count:2, zhLabel:'任意蘑菇 ×2', enLabel:'Any Mushroom ×2'}, receive:'sp_chestnut', count:1 },
      { give:{tag:'veg', count:2, zhLabel:'任意野菜/蘿蔔/蕨菜 ×2', enLabel:'Any Greens/Radish ×2'}, receive:'sp_pine', count:1 }
    ],
    colors: {main:0xd98245, sub:0xffe4b8, tail:0xb8622a},
    zh: {
      name: '果果',
      role: '樹冠堅果收藏家 · 紅松鼠',
      topics: [
        '吱吱！我最擅長爬到全島最高的大花樹與古松樹頂端，那裡藏著飽滿的「🌰 蜜香甜栗」和「🌲 琥珀松果仁」！',
        '因為你沒辦法爬那麼高，只要拿地上採到的蘑菇或野菜跟我交換（點「🔄 特產交換」），我就把私藏的甜栗與松果仁分給你！',
        '把甜栗或松果仁跟野菇一起放進料理鍋，就能燉出香氣濃郁的「🥘 栗香松果煨野菇」喔！',
        '西北森林現在還長出了金黃色的「🌼 金冠雞油菌」和閃耀星點的「🔮 紫晶星傘菇」，快去採回你的貓咪小屋收藏吧！'
      ],
      morning: '早安！我今天一大早就爬上樹頂摘了好多蜜香甜栗，快來跟我交換吧！',
      dusk: '黃昏的光線最適合在星光圖書館裡看書，累了就嚼兩顆松果仁～',
      night: '到了晚上，古樹遺跡那邊的發光菇和紫晶星傘菇看起來就像地上的銀河！',
      highAff: '我最機密的樹洞堅果寶庫都願意跟你分享，因為你是最棒的貓貓夥伴！',
      giftLove: '吱吱吱！！太好吃啦！我的大尾巴開心得像降落傘一樣蓬起來了！',
      giftLike: '謝謝你！我要把這份禮物記在我的圖書館筆記本裡！',
      questAsk: '我想在書房裡放一株「🌿 紫穗香草」提神，能幫我採一株嗎？我送你 2 顆蜜香甜栗！'
    },
    en: {
      name: 'Hazel',
      role: 'Treetop Nut Collector · Squirrel',
      topics: [
        'Squeak! I climb to the highest treetops to gather "🌰 Sweet Chestnuts" and "🌲 Amber Pine Nuts"!',
        'Click "🔄 Trade Specialties" to trade your mushrooms or wild greens for my chestnuts and pine nuts!',
        'Braise chestnuts or pine nuts with mushrooms to cook "🥘 Chestnut & Pine Nut Ragout"!'
      ],
      morning: 'Morning! Freshly gathered Sweet Chestnuts and Pine Nuts are ready to trade!',
      dusk: 'Reading in the Starlight Library at dusk is so cozy~',
      night: 'The Glow Shrooms and Amethyst Star-Caps look like a galaxy at night!',
      highAff: 'I’ll share my secret treetop nut stash with you anytime!',
      giftLove: 'Squeak-squeak!! My fluffy tail poofed right up with joy!',
      giftLike: 'Thank you so much!',
      questAsk: 'Could you bring me 1 "🌿 Lavender Herb"? I’ll give you 2 Sweet Chestnuts!'
    }
  },
  {
    id: 'hedgehog',
    icon: '🦔',
    species: 'hedgehog',
    home: {x:1.6, z:-4.2},
    indoorSpot: {x:-1.5, z:-15.2},
    roamRadius: 3.2,
    sleepSpot: {x:-1.5, z:-15.2},
    favTags: ['mushroom','fish','dish','specialty'],
    favItem: 'dish_rainbow_feast',
    quest: {want:'mush_brown', reward:'sp_chestnut', rewardCount:2},
    trades: [
      { give:{id:'mush_brown', count:2, zhLabel:'褐松茸 ×2', enLabel:'Brown Porcini ×2'}, receive:'sp_chestnut', count:1 },
      { give:{id:'mush_gold', count:1, zhLabel:'金冠雞油菌 ×1', enLabel:'Golden Chanterelle ×1'}, receive:'sp_pine', count:1 }
    ],
    colors: {main:0xf2d1a8, sub:0x785238, nose:0x3d2820},
    zh: {
      name: '栗子',
      role: '浮島料理主廚 · 小刺蝟',
      topics: [
        '哼哼～我的名字叫栗子，當然最懂怎麼用「🌰 蜜香甜栗」和「🌼 金冠雞油菌」做出頂級料理啦！',
        '現在食譜圖鑑擴充到 9 道料理囉！把小鳥的星果、松鼠的甜栗、兔子的晨露茶葉或青蛙的珍珠貝拿來下鍋，都能煮出全新大菜！',
        '要是你能同時湊齊「任意夥伴特產 + 任意魚 + 任意蘑菇或野菜」三樣下鍋，就能解鎖傳說中的「🍛 浮島百味豐收盛典」！',
        '小書包如果裝滿了，先走回中央廣場西側的「🏠 貓咪收納小屋」放進木櫃裡，想煮飯時再拿出來用吧！'
      ],
      morning: '早安！料理亭的大灶台已經生好火囉，今天想挑戰哪一道新食譜呢？',
      dusk: '黃昏時炊煙裊裊升起，正是煮一鍋「栗香松果煨野菇」或「鮮菇燉魚湯」的好時機！',
      night: '夜裡要是有釣到金鯉或星光蝶尾魚，一定要試試加發光菇或紫晶菇煮「月光金鯉濃湯」！',
      highAff: '你已經是這座浮島最出色的二廚兼美食家了，我的主廚秘方全部傳授給你！',
      giftLove: '天啊！這道料理的火候與層次簡直是藝術品！太感動了！',
      giftLike: '喔喔！很棒的食材呢，我的料理靈感又湧出來了！',
      questAsk: '我正缺一朵香氣濃郁的「🍄 褐松茸」熬高湯，能幫我採一朵嗎？我送你 2 顆主廚特選甜栗！'
    },
    en: {
      name: 'Chestnut',
      role: 'Island Head Chef · Hedgehog',
      topics: [
        'Huff-huff~ With my name being Chestnut, I know all the secrets of cooking with Sweet Chestnuts and Golden Chanterelles!',
        'Our Recipe Book now has 9 dishes! Combine any Specialty + Fish + Mushroom/Greens for the "🍛 Island Harvest Feast"!',
        'When your backpack gets full, store your extra ingredients in your "🏠 Cat Storage Cottage" shelves!'
      ],
      morning: 'Morning! The hearth fire is warm and ready for cooking!',
      dusk: 'Dinner time! The aroma from the Kitchen Pavilion drifts across the whole meadow.',
      night: 'Try cooking Koi or Moonlight Butterfly Fish with Glow Shrooms at night!',
      highAff: 'You are officially my co-chef on this island!',
      giftLove: 'Magnificent flavor! My quills are tingling with happiness!',
      giftLike: 'Wonderful ingredient! Thank you!',
      questAsk: 'Could you bring me 1 "🍄 Brown Porcini"? I’ll trade you 2 Sweet Chestnuts!'
    }
  },
  {
    id: 'frog',
    icon: '🐸',
    species: 'frog',
    home: {x:13.5, z:3.5},
    indoorSpot: {x:-13.2, z:15.2},
    roamRadius: 4.5,
    sleepSpot: {x:9, z:14},
    favTags: ['fish','mushroom','dish','specialty'],
    favItem: 'dish_sakura_tea',
    quest: {want:'fish_crucian', reward:'sp_clam', rewardCount:2},
    trades: [
      { give:{tag:'fish', count:2, zhLabel:'任意河魚 ×2', enLabel:'Any Fish ×2'}, receive:'sp_clam', count:1 }
    ],
    colors: {main:0x76c96e, sub:0xe8f7b0, cheek:0xff9494},
    zh: {
      name: '呱呱',
      role: '瀑布深潭尋寶客 · 小青蛙',
      topics: [
        '呱呱～我最喜歡潛到溪流與瀑布深潭底下，那裡的鵝卵石縫裡藏著鮮甜的「🐚 溪谷珍珠貝」，拿 2 條魚就能跟我交換喔！',
        '你看河裡現在有 5 種小魚游來游去！除了鯽魚、河鱸和金鯉，還有粉紅色的「🌸 櫻花鉤吻鮭」與藍金雙尾的「🌙 星光蝶尾魚」！',
        '拋竿的時候盯著水面看，河裡的 3D 小魚真的會擺著尾巴游向你的浮標咬鉤喔，呱呱！'
      ],
      morning: '早安呱！清晨的溪水最清澈了，連水底的櫻花鮭和珍珠貝都看得一清二楚！',
      dusk: '夕陽照在河面波光粼粼，快去東南邊的木拱橋或瀑布木棧道釣魚吧！',
      night: '月光灑在河面上囉！夜晚特別容易釣到發光的金鯉和星光蝶尾魚喔！',
      highAff: '能坐在河岸邊陪你一起看小魚游動、聽瀑布水聲，是我最幸福的事，呱呱！',
      giftLove: '呱嗚！！這鮮美的味道太讚啦！謝謝你，我最棒的釣魚夥伴！',
      giftLike: '呱呱～謝謝你的禮物！祝你下一竿釣到大魚！',
      questAsk: '你能釣一條「🐟 銀鱗小鯽魚」給我看嗎？我用 2 顆閃亮的「🐚 溪谷珍珠貝」跟你換！'
    },
    en: {
      name: 'Puddle',
      role: 'Deep-Pool Diver · Frog',
      topics: [
        'Ribbit~ I dive to the bottom of the river pool to find "🐚 River Pearl Clams"! Trade 2 fish with me to get one!',
        'Look into the clear river—5 species of fish now swim inside, including pink Sakura Trout and Moonlight Butterfly Fish!'
      ],
      morning: 'Morning, ribbit! The river water is crystal clear today!',
      dusk: 'Sunset sparkles on the river—great time to fish by the bridge or pier!',
      night: 'Moonlight is shimmering on the water! Look out for Golden Koi and Moonlight Butterfly Fish!',
      highAff: 'Sitting by the riverbank with you is the happiest part of my day, ribbit!',
      giftLove: 'Ribbit-wow!! Fresh and delicious! Thank you!',
      giftLike: 'Ribbit~ Thanks for the gift!',
      questAsk: 'Could you catch 1 "🐟 Silver Crucian"? I’ll trade you 2 River Pearl Clams!'
    }
  }
];
