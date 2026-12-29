// Both the local gallery and the game use these IDs. Keep filenames identical to IDs.
const MoscowArt = {
  scenes: {
    airport:'谢列梅捷沃机场', store:'机场便利店', bus:'17 路末班车',
    courtyard:'公寓院子', hall:'41 与 42 室', entry:'42 室玄关',
    kitchen:'42 室的清晨', grocery:'楼下的超市', market:'露天市场',
    metro:'地铁售票厅', dinner:'合租晚餐', porridge:'荞麦粥与茶', bakery:'要开面包店吗',
    cafe:'周日的咖啡馆', blackout:'暴雪停电', flea:'跳蚤市场', pharmacy:'雪夜药店', sparrow:'麻雀山之夜', jazz:'地下酒吧',
    press:'博物馆街印刷店',bedroom:'42 室的床头灯',stall:'插画咖啡摊',cellar:'地下室的铜牌',windowseat:'厨房窗边的手记'
  },
  portraits: {
    'female-cold':'女主 · 冻僵','female-focus':'女主 · 专注','female-happy':'女主 · 释然',
    'male-cold':'男主 · 冻僵','male-focus':'男主 · 专注','male-happy':'男主 · 释然',
    'anna-smile':'安娜 · 微笑','anna-sleep':'安娜 · 困倦','anna-laugh':'安娜 · 大笑',
    'anna-worry':'安娜 · 担心','anna-blush':'安娜 · 脸红',
    'cat-stare':'小橘 · 凝视','cat-purr':'小橘 · 呼噜','cat-box':'小橘 · 纸箱','cat-coin':'小橘 · 献宝',
    'oleg-smile':'奥列格 · 微笑','oleg-worry':'奥列格 · 担心','oleg-confused':'奥列格 · 疑惑',
    'zoya-smile':'佐娅 · 微笑','zoya-alert':'佐娅 · 提醒',
    'ivan-stern':'伊万 · 严肃','ivan-smile':'伊万 · 微笑',
    viktor:'维克托',clerk:'便利店员',driver:'公交司机'
  },
  sprites: {
    'female-idle':'女主立绘','male-idle':'男主立绘',female:'女主行走',male:'男主行走',suitcase:'拉杆箱',cat:'小橘'
  },
  items: {
    key:'门禁扣与钥匙',card:'入住卡','bus-ticket':'纸车票',troika:'三套车卡',water:'矿泉水',
    bread:'热面包',tea:'热红茶',gingerbread:'蜂蜜姜饼',list:'购物单',milk:'牛奶',
    apples:'苹果',salt:'盐',sugar:'糖',jam:'草莓果酱',borscht:'罗宋汤',pancakes:'薄饼',
    candle:'蜡烛',feeder:'自动喂猫器',scarf:'羊毛围巾',medicine:'药盒',
    postcard:'明信片',coin:'纪念币',yarn:'毛线球',camera:'胶片相机',ticket:'爵士酒吧门票',box:'搬家纸箱'
  },
  badges: {
    ice:'冰雕体验卡',lie:'嘴硬的代价',pure:'纯血俄语人',bat12:'电量精算师',
    rich:'莫斯科铁公鸡',kind:'好心有好报',catfan:'猫猫磁铁',baker:'面包店股东',
    walker:'暴雪行者',scholar:'查词狂魔',loop:'终点站常客',master:'首夜全通大师'
  },
  audio: {snow:'雪夜街头',metro:'地铁回声',home:'屋内暖气'}
}
const artTypes = {scenes:'webp',portraits:'webp',sprites:'png',items:'png',badges:'png',audio:'mp3'}
const artFile = (type,id) => type+'/'+id+'.'+artTypes[type]
