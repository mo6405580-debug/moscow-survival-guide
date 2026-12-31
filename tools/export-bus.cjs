// node tools/export-bus.cjs (sharp). Export the approved bus plates and register
// both frames to the same boot baseline. All mask coordinates are in source pixels.
const sharp = require('sharp')
process.chdir(require('path').resolve(__dirname,'..','assets'))
async function exportLayers(){
  for(const [name,source] of [['bus','bus-reframed'],['bus-empty','bus-empty'],['bus-stop','bus-stop']]){
    await sharp('originals/night/'+source+'.png').resize(720,1280).webp({quality:91}).toFile('scenes/'+name+'.webp')
  }
  // Match the foreground seats, bells and poles to the decoded, compressed plate.
  // An opaque copy of the same pixels avoids seams around the front seat backs.
  const mask=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 941 1672">
    <path d="M0 633 L91 623 L122 629 V230 H145 V615 Q245 599 244 668 L255 828 L253 938 L219 1042 L190 1150 L141 1294 L125 1515 L56 1672 H0 Z
    M941 630 L835 652 L820 662 V215 H799 V653 L757 653 Q721 653 715 696 L705 846 L706 930 L741 1034 L774 1151 L805 1294 L819 1516 L884 1672 H941 Z" fill="white"/>
    </svg>`)
  await sharp('scenes/bus-empty.webp').ensureAlpha().composite([{input:mask,blend:'dest-in'}])
    .png({palette:true,colours:256}).toFile('sprites/bus-rail.png')
  for(const [name,left] of [['zoya-seated',73],['zoya-point',960]]){
    await sharp('originals/sprites/zoya-bus.png').extract({left,top:0,width:800,height:887})
      .resize(252,280,{fit:'fill'}).png().toFile('sprites/'+name+'.png')
  }
}
exportLayers().catch(e=>{console.error(e);process.exitCode=1})
