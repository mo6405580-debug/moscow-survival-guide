const sharp=require('sharp')
const source=sharp('assets/originals/items/badges.png')
const names='ice lie pure bat12 rich kind catfan baker walker scholar loop master'.split(' ')
source.metadata().then(async ({width,height})=>{
  const w=Math.floor(width/4), h=Math.floor(height/3)
  for(const [i,id] of names.entries()){
    const cell={left:(i%4)*w, top:Math.floor(i/4)*h,width:w,height:h}
    await source.clone().extract(cell).resize(96,96).png().toFile('assets/badges/'+id+'.png')
  }
})
