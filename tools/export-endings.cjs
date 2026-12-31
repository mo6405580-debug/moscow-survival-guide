// Export the 2:1 first-night and season illustrations. Requires sharp.
// Optional argument is the output directory itself, not its parent.
const fs=require('node:fs')
const path=require('node:path')
const sharp=require('sharp')
const source=path.resolve(__dirname,'../assets/originals/endings')
const output=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../assets/endings')

// Upper and lower frames, in reading order. The first two sheets need a
// smaller top inset to retain the driver's cap and the clerk's hair.
const regular=[4,631].map(top=>({left:8,top,width:1238,height:619}))
const tall=[0,629].map(top=>({left:3,top,width:1248,height:624}))
const sheets=[
 ['01-02',['01','02'],tall],
 ['03-04',['03','04'],tall],
 ['05',['05']],
 ['06',['06']],
 ['07',['07']],
 ['08-09',['08','09'],regular],
 ['10',['10']],
 ['11-12',['11','12'],regular],
 ['neighbor',['night-02','night-03'],regular],
 ['threshold',['night-04','night-08'],regular],
 ['windows',['night-01','editor'],regular]
]

async function main(){
 fs.mkdirSync(output,{recursive:true})
 let count=0
 for(const [name,ids,crops] of sheets){
  const file=path.join(source,name+'.png')
  const {width,height}=await sharp(file).metadata()
  if(crops ? width!==1254||height!==1254 : width!==2*height){
   throw Error('Unexpected original size '+width+'x'+height+' for '+file)
  }
  for(const [i,id] of ids.entries()){
   const image=sharp(file)
   if(crops)image.extract(crops[i])
   await image.resize(1200,600).webp({quality:90}).toFile(path.join(output,id+'.webp'))
   count++
  }
 }
 console.log(count+' WebP files written to '+output)
}
main().catch(error=>{console.error(error);process.exitCode=1})
