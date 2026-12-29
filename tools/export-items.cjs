// Run from project root with sharp installed. Extract art without baking the UI into it.
const sharp = require("sharp")
const sheets = [
  ['inventory', [0,316,631,934,1254], [0,328,640,924,1254],
   'troika bread salt jam scarf medicine coin yarn camera ticket gingerbread key sugar milk apples card'],
  ['household', [0,422,836,1254], [0,420,830,1254],
   'postcard water bus-ticket list borscht pancakes tea feeder candle']
]
async function exportItems(){
 for(const [file, xs, ys, names] of sheets){
  const source = sharp('assets/originals/items/'+file+'.png')
  const {width,height,hasAlpha} = await source.metadata()
  if(!hasAlpha || width!==xs.at(-1) || height!==ys.at(-1))throw Error('Unexpected input '+file)
  let i=0
  for(let row=0;row<ys.length-1;row++){
   for(let col=0;col<xs.length-1;col++){
    const crop={left:xs[col], top:ys[row], width:xs[col+1]-xs[col], height:ys[row+1]-ys[row]}
    const tile=await source.clone().extract(crop).toBuffer()
    const item=await sharp(tile).trim({threshold:18}).toBuffer()
    await sharp(item).resize(60,60,{fit:'contain',background:'#0000'}).extend({top:2,left:2,right:2,bottom:2,background:'#0000'}).png().toFile('assets/items/'+names.split(' ')[i++]+'.png')
   }
  }
 }
}
exportItems().catch(error=>{console.error(error);process.exitCode=1})
// The full-size cardboard prop has a separate foreground lip in the canvas renderer.
sharp('assets/originals/items/box.png').trim({threshold:18}).resize(192,100,{fit:'fill'}).png().toFile('assets/items/box.png')
