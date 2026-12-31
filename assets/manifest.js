// Both the local gallery and the game use these IDs. Keep filenames identical to IDs.
const MoscowArt = {
  scenes: {
    interchange:'剧院站换乘通道','bedroom-dawn':'42 室的闹钟',
    'terminal-night':'候车厅 · 夜班灯','terminal-dawn':'候车厅 · 首班车','airport-aid':'机场急救站','bus-depot':'公交总站调度室',
    airport:'谢列梅捷沃机场', store:'机场便利店', bus:'17 路末班车',
    'bus-empty':'17 路车厢 · 空座','bus-stop':'雪夜下车站',
    courtyard:'公寓院子', hall:'41 与 42 室', entry:'42 室玄关',
    kitchen:'42 室的清晨', grocery:'楼下的超市', market:'露天市场',
    metro:'地铁售票厅', dinner:'合租晚餐','dinner-sweet':'焦糖风味罗宋汤','dinner-perfect':'罗宋汤与薄饼', porridge:'荞麦粥与茶', bakery:'要开面包店吗',
    cafe:'周日的咖啡馆', blackout:'暴雪停电', flea:'跳蚤市场', pharmacy:'雪夜药店',street:'街角三家店', sparrow:'麻雀山之夜', jazz:'地下酒吧',
    room41:'41 室 · 奥列格和小橘的家',buffet:'会展中心的自助餐台',expo:'会展中心',
    press:'博物馆街印刷店',bedroom:'42 室的床头灯',stall:'插画咖啡摊','stall-last':'最后一张明信片','stall-sold':'售罄后的纸杯塔',cellar:'地下室的铜牌',windowseat:'厨房窗边的手记'
  },
  portraits: {
    guard:'机场巡逻保安',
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
    'female-idle':'女主立绘','male-idle':'男主立绘',female:'女主行走',male:'男主行走',suitcase:'拉杆箱',cat:'小橘',
    'zoya-seated':'佐娅 · 乘车','zoya-point':'佐娅 · 提醒到站','bus-rail':'车厢前景 · 座椅与扶杆'
  },
  endings: {
    '01':'零下二十度的冰雕','02':'莫斯科环城夜游','03':'便利店夜班洗碗工','04':'还是祖国好',
    '05':'莫斯科的冬天不太冷','06':'博物馆街的拐角','07':'二号铲屎官','08':'俄语奇迹',
    '09':'莫斯科小财神','10':'第二故乡','11':'莫斯科地下的秘密','12':'短暂的冬日旅人',
    'night-01':'第一晚，住在机场','night-02':'连猫带箱，打包回家','night-03':'比室友先认识了邻居',
    'night-04':'门只开了十厘米','night-08':'小橘的任命书',editor:'今晚的头版'
  },
  moments: {
    // 首夜与周六
    'key-photo':'行李箱旁的钥匙','mat-cat':'门垫上的小橘','box-cat':'纸箱里冒出两只耳朵',
    'meet-oleg':'奥列格带路','market-photo':'热气腾腾的茶炊摊','empty-bench':'给你留的座位',
    'frost-fridge':'结霜的冷柜','product-milk':'牛奶','product-kefir':'开菲尔酸乳酒','product-smetana':'酸奶油',
    'product-grechka':'荞麦米','product-med':'椴树蜂蜜','product-jam_word':'商店果酱','product-orange':'橘子',
    'product-pepper':'黑胡椒','product-tvorog':'农家奶渣',
    // 周一与周二
    'yarn-ticket':'写着 Зоя 的旧车票','metro-violin':'背琴盒的姑娘','metro-blue':'蓝线开走了一站',
    'metro-loop':'又见面啦','metro-exit':'站外的雪','metro-arrive':'红线到站',
    'postcard-cat':'第一张明信片','postcard-signed':'两个人的签名和一枚爪印',
    'camera-case':'旧皮套里的泽尼特','camera-offer':'收藏家的出价','camera-collector':'收藏家按下快门',
    'film-flea':'泽尼特 · 旧货摊','film-market':'泽尼特 · 雪后早市','film-courtyard':'泽尼特 · 公寓的窗',
    'scarf-stitch':'围巾的最后一针','scarf-message':'发往中国的语音','scarf-finish':'佐娅多织的围巾',
    'chopstick-pea':'小橘接住的豌豆','chopstick-bread':'第一块夹起来的面包',
    'street-post':'邮局的寄件单','street-bakery':'面包房的香气','pharmacy-counter':'玻璃后的药剂师',
    'pack-vitamin':'Витамины','pack-stomach':'От желудка','pack-cold':'От простуды',
    'pharmacy-landline':'药房借来的座机','pharmacy-mobile':'脱下手套拨电话','pharmacy-bag':'柜台的纸袋',
    'pharmacy-slip':'药房取货单','pharmacy-paid':'付清的药房小票','pharmacy-anna':'安娜垫付的 240 ₽','pharmacy-oleg':'奥列格垫付的 240 ₽',
    'bedside-lemon':'安娜的蜂蜜柠檬水','bedside-soup':'奥列格的鸡汤','heat-solo':'暖气热了，汤碗空了','heat-shared':'暖气旁的两只碗',
    'kitten-quilt':'被子上多了一只猫','kitten-scarf':'最喜欢这条红围巾','kitten-tucked':'给小橘掖好被角','kitten-sleeping':'等它先睡着',
    // 41 室与周三
    'feeder-test':'小橘的试吃时间','feeder-box':'喂猫器附送的猫窝',
    'tea-candles':'停电的厨房','tea-anna':'一人一半的毯子','kitten-cup':'一只茶杯就装得下','tea-cat':'膝盖上多了一团暖气',
    'glass-female':'窗上的三人一猫','glass-male':'窗上的三人一猫',
    'sketch-female':'安娜的速写 · 第一张合照','sketch-male':'安娜的速写 · 第一张合照',
    'book41':'佐娅画的回家路线','expo-guests':'会展中心的客人','expo-photo':'代表团的签名照',
    'hill-love':'她伸出了另一只手','hill-shy':'先从明天开始','hill-partner':'碰杯，最佳拍档','hill-leave':'配方发给你',
    'ticket-cat':'小橘叼来的旧票','ticket-front':'卷了边的入场券','ticket-back':'旧票背后的字','door-sax':'门上的萨克斯铜牌',
    // 咖啡馆与周四
    'cafe-paper':'早报还没看完','cafe-run':'带着雪花的晨跑者','cafe-phone':'门外有车在等',
    'cafe-gloves':'靠窗的位置','cafe-rain':'老熟客的伞','cafe-cake':'收工后的蜂蜜蛋糕',
    'chop-pea':'安娜的第一粒豌豆','chop-bread':'先从面包练起',
  },
  items: {
    key:'门禁扣与钥匙',card:'入住卡','bus-ticket':'纸车票',troika:'三套车卡',water:'矿泉水',
    bread:'热面包',tea:'热红茶',gingerbread:'蜂蜜姜饼',list:'购物单',milk:'牛奶',
    apples:'苹果',salt:'盐',sugar:'糖','salt-pack':'食盐纸袋','sugar-pack':'白糖纸袋',jam:'草莓果酱','jam-open':'草莓果酱 · 已开盖',borscht:'罗宋汤',pancakes:'薄饼',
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
const artTypes = {endings:'webp',moments:'webp',scenes:'webp',portraits:'webp',sprites:'png',items:'png',badges:'png',audio:'mp3'}
const artFile = (type,id) => type+'/'+id+'.'+artTypes[type]
