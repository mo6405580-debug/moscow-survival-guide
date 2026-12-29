// Normalize six complete frames. Keep a common scale and paw anchor per animation.
const sharp = require('sharp')
async function exportCat(){
 const frames=[]
 const source=sharp('assets/originals/sprites/cat.png')
 for(let row=0;row<2;row++) for(let column=0;column<3;column++){
  const size=row?480:440, center=(row?[271,767,1264]:[279,775,1271])[column]
  const input=await source.clone().extract({left:center-size/2,top:row?530:58,width:size,height:size})
    .resize(128,128).png().toBuffer()
  frames.push({input,left:column*128,top:row*128})
 }
 await sharp({create:{width:384,height:256,channels:4,background:'#0000'}}).composite(frames).png().toFile('assets/sprites/cat.png')
}
exportCat().catch(e=>{console.error(e);process.exitCode=1})
