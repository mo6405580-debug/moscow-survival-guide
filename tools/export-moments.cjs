// Re-export the second batch from archived PNG sheets. Requires sharp.
// Pass a separate output directory to verify the exports without touching the game.
const fs=require('node:fs')
const path=require('node:path')
const sharp=require('sharp')
const src=path.resolve(__dirname,'../assets/originals')
const dest=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../assets')
const png=(name,group='moments')=>path.join(src,group,name+'.png')
const sheet=(name,left,top,width,height)=>sharp(png(name)).extract({left,top,width,height})
let count=0
async function write(image,key,options,group='moments'){
 const folder=path.join(dest,group)
 fs.mkdirSync(folder,{recursive:true})
 await image.webp(options).toFile(path.join(folder,key+'.webp'))
 count++
}
async function arrival(){
 for(const [image,a,b] of [['terminal','terminal-night','terminal-dawn'],['refuge','airport-aid','bus-depot']]){
  for(const [x,id] of [[3,a],[669,b]])await write(sheet(image,x,4,658,1174).resize(720,1280),id,{quality:86,effort:6},'scenes')
 }
 await write(sheet('refuge',216,76,345,345).resize(128,128),'guard',{quality:92,effort:6},'portraits')
 for(const [i,id] of ['meet-oleg','market-photo','empty-bench','key-photo','mat-cat','box-cat'].entries()){
  await write(sheet('saturday-photos',i%2*627+4,Math.floor(i/2)*418+4,618,410),id,{quality:90,effort:6})
 }
 await write(sharp(png('frost-fridge')).resize(900),'frost-fridge',{quality:90,effort:6})
 for(const [i,id] of ['milk','kefir','smetana','grechka','med','jam_word','orange','pepper','tvorog'].entries()){
  const tile=await sheet('grocery-packs',i%3*418+2,Math.floor(i/3)*418+2,414,413).png().toBuffer()
  await write(sharp(tile).trim({threshold:22}).resize(160,160,{fit:'contain',background:'#0000'}),'product-'+id,{quality:94,effort:6})
 }
}
async function friends(){
 for(const id of ['expo','room41','buffet'])await write(sharp(png(id,'scenes')).resize(720,1280),id,{quality:89},'scenes')
 const images={
  feeder:['feeder-test','feeder-box','book41','expo-guests'],
  tea:['tea-candles','tea-anna','kitten-cup','tea-cat'],
  sketch:['glass-female','glass-male','sketch-female','sketch-male'],
  hill:['hill-love','hill-shy','hill-partner','hill-leave'],
  ticket:['ticket-front','ticket-back','door-sax','ticket-cat']
 }
 for(const [name,ids] of Object.entries(images)){
  const {width,height}=await sharp(png(name)).metadata()
  const w=Math.floor(width/2),h=Math.floor(height/2)
  for(const [i,id] of ids.entries())await write(sheet(name,i%2*w+4,Math.floor(i/2)*h+3,w-8,h-6).resize(736,414),id,{quality:89})
 }
 await write(sharp(png('envelope')).resize(736,414),'expo-photo',{quality:89})
}
async function crossing(){
 for(const id of ['interchange','bedroom-dawn'])await write(sharp(png(id,'scenes')).resize(720,1280),id,{quality:90,effort:5},'scenes')
 const strips={
  transfer:['metro-violin','metro-blue','metro-loop','metro-exit'],
  film:['film-flea','film-market','film-courtyard','camera-collector'],
  paper:['postcard-cat','postcard-signed','scarf-message','scarf-finish'],
  stitch:['yarn-ticket','scarf-stitch','chopstick-pea','chopstick-bread'],
  pharmacy:['pack-vitamin','pack-stomach','pack-cold','pharmacy-bag'],
  phone:['pharmacy-landline','pharmacy-mobile','street-post','street-bakery'],
  receipt:['pharmacy-slip','pharmacy-paid','pharmacy-anna','pharmacy-oleg'],
  heat:['bedside-lemon','bedside-soup','heat-solo','heat-shared'],
  kitten:['kitten-quilt','kitten-scarf','kitten-tucked','kitten-sleeping'],
  service:['metro-arrive','camera-case','camera-offer','pharmacy-counter']
 }
 for(const [name,ids] of Object.entries(strips)){
  const source=name+'-strip'
  const {width,height}=await sharp(png(source)).metadata()
  for(const [i,id] of ids.entries()){
   // The upper two panels on the kitten sheet meet 24 pixels off center.
   const x=name==='kitten'&&i<2?792:width/2
   const image=sheet(source,(i%2?x:0)+6,(i>1?height/2:0)+6,(i%2?width-x:x)-12,height/2-12)
   await write(image.resize(720,480),id,{quality:85,effort:5})
  }
 }
}
async function meals(){
 const orders=['cafe-paper','cafe-run','cafe-phone','cafe-gloves','cafe-rain','cafe-cake']
 for(const [name,ids,cols,w,h] of [['cafe',orders,2,543,482],['supper',['chop-pea','chop-bread'],1,1254,627]]){
  for(const [i,id] of ids.entries()){
   const tile=sheet(name,i%cols*w+4,Math.floor(i/cols)*h+4,w-8,h-8)
   await write(tile.resize({width:840,withoutEnlargement:true}),id,{quality:89})
  }
 }
}
Promise.all([arrival(),friends(),crossing(),meals()]).then(()=>console.log(count+' WebP files written to '+dest))
