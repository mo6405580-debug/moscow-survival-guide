// Run with Node.js and sharp installed. Source coordinates are inclusive.
const sharp = require('sharp');
const path = require('node:path');
const dest = path.resolve(__dirname, '../../sprites');
const source = id => path.join(__dirname, id + '.png');
const output = id => path.join(dest, id + '.png');
const transparent = {r: 0, g: 0, b: 0, alpha: 0};
function blank(width, height) {
  return sharp({create: {width, height, channels: 4, background: transparent}});
}
// Each row is a walk strip. Left-to-right columns are still, left step and right step.
// Each 5-tuple is a tight crop + the horizontal alignment axis (head over planted feet).
const strips = {
  female: [
    [[131,35,296,428,213], [475,35,646,436,560], [820,35,990,434,908]],
    [[138,493,285,875,212], [468,493,646,879,557], [816,493,999,879,906]],
    [[129,937,294,1343,212], [470,937,642,1355,558], [819,937,994,1351,906]],
  ],
  male: [
    [[113,31,304,444,209], [442,31,634,449,541], [780,31,974,449,874]],
    [[107,514,278,915,198], [437,515,638,915,535], [772,517,1000,915,878]],
    [[116,992,301,1408,210], [768,992,973,1413,873], [441,992,638,1413,542]],
  ]
};
async function traveler(id) {
  const layers = [];
  for (let row = 0; row < 3; row++) {
    const strip = strips[id][row];
    const scale = 153 / Math.max(...strip.map(([,y0,,y1]) => y1 - y0 + 1));
    for (let col = 0; col < 3; col++) {
      const [x0,y0,x1,y1,axis] = strip[col];
      const region = {left: x0-3, top: y0-3, width: x1-x0+7, height: y1-y0+6};
      const sheet = id === 'female' && row === 2 ? 'female-back' : id;
      const art = sharp(source(sheet)).extract(region);
      const height = Math.round(region.height * scale);
      const input = await art.clone().resize({height, kernel: 'lanczos3'}).png().toBuffer();
      const left = col*128 + 64 - Math.round((axis-region.left)*scale);
      const top = row*160 + 158 - height;
      layers.push({input, left, top});
      if (row === 0 && col === 0) {
        const input = await art.clone().resize({height:306}).png().toBuffer();
        const left = 128 - Math.round((axis-region.left)*306/region.height);
        await blank(256,320).composite([{input, left, top:10}]).png().toFile(output(id+'-idle'));
      }
    }
  }
  await blank(384,480).composite(layers).png().toFile(output(id));
}
async function main() {
  await Promise.all(Object.keys(strips).map(traveler));
  const luggage = sharp(source('suitcase')).extract({left:196, top:175, width:568, height:1296});
  await luggage.resize({height:144}).png().toFile(output('suitcase'));
}
main().catch(err => { console.error(err); process.exitCode = 1; });
