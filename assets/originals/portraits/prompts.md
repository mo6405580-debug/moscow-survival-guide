# 对话头像原图及生成提示词

两张图集均由内置 ImageGen 生成，原图尺寸均为 1254 × 1254 像素。首张按 4 × 4 排列，第二张以首张为角色与画风参考，按 3 × 3 排列。下表从左到右、从上到下列出 [游戏用头像](../../portraits/) 的文件名，扩展名统一为 `.webp`。

每格从左上向格内取整，到右下向格内取整，四边各再收 1 像素去除邻格边缘。以 Lanczos3 采样至 128 × 128，WebP 输出质量 95，启用 smart subsampling。

## [cast.png](./cast.png)

| 行 | 第 1 列 | 第 2 列 | 第 3 列 | 第 4 列 |
| --- | --- | --- | --- | --- |
| 1 | `anna-smile` | `anna-sleep` | `anna-laugh` | `anna-worry` |
| 2 | `cat-stare` | `cat-purr` | `cat-box` | `cat-coin` |
| 3 | `oleg-smile` | `oleg-worry` | `oleg-confused` | `viktor` |
| 4 | `zoya-smile` | `zoya-alert` | `ivan-stern` | `ivan-smile` |

```text
Create one production-ready square 1:1 RPG dialogue avatar SPRITE ATLAS, precisely FOUR columns by FOUR rows, sixteen equal square tiles, no grid lines. Character pixel art for an original indie narrative game set in snowy Moscow. Authentic, beautifully crafted, expressive 32-bit pixel art with bold deliberate color clusters like 64x64 portraits enlarged nearest-neighbor. Warm peach highlights from upper left, subtly cool periwinkle rim on the right, rich wine-dark outlines, beautifully designed faces, readable eyebrows and glints in the eyes. Consistent scale, stylized lively natural proportions, cozy, cinematic, memorable. Clear flat pixel clusters, NO gradients, NO smooth vector or glossy 3D rendering.

Layout is critical. Each tile is an individual isolated head-and-shoulders portrait on the SAME perfectly flat solid dark navy #1d354f background. Invisible square cells, no frames, no gutters, no dividers, no text, letters, labels or numbers. The centers of the four columns and four rows must each fall at 12.5%, 37.5%, 62.5% and 87.5% of the total canvas. The complete hair, hat or ears MUST fit inside each cell. Each bust fills the frame with a tiny solid navy margin above hair and below shoulders. No overlapping tiles. All faces large. For repeated characters, preserve exact outlines and facial identity across emotion changes.

From left to right:
ROW 1 = same ANNA in all four cells. Young adult 25-year-old Russian woman with green eyes, tousled warm chestnut shoulder-length wavy hair, side fringe, teal ribbed turtleneck. (1) gentle approachable smile, (2) half-asleep tired drooping eyes, cradling a white mug of tea, (3) joyous open-mouthed laugh eyes squeezed shut, (4) worried caring look with furrowed eyebrows.
ROW 2 = same ROUND FAT GINGER TABBY cat in all four cells. Orange and cream striped cat with round amber eyes, a white muzzle and chest, teal collar with little golden bell. (1) haughty direct stare, (2) contented purring with closed crescent eyes, (3) peeking playfully over rim of a cardboard box with paws up, (4) proudly holding a single shiny brass coin in its teeth.
ROW 3 = first three faces are OLEG, same 28-year-old Russian neighbor, short tousled brown hair, light stubble and olive knit sweater. (1) big friendly grin, (2) anxious eyes, eyebrows raised, looking for his lost cat, (3) confused, scratching the back of his head with one hand while reading a paper manual. (4) DIFFERENT man VIKTOR the 45-year-old jovial taxi driver smiling heartily, dark flat cap and brown leather coat with shearling collar.
ROW 4 = (1) kindly elderly grandmother ZOYA age 68 in traditional red floral headscarf tied under chin and a winter coat, silver hair peeking out, warm smile, (2) SAME Zoya, surprised wide eyes, one raised index finger giving advice. (3) stern frowning landlord IVAN age 62, broad face, thick bushy gray moustache, heavy eyebrows, dark warm brown ushanka hat, blue wool sweater, (4) SAME Ivan with a reluctant gentle smile.
Remember to fill the entire picture with one precise 4 x 4 atlas. No other content.
```

## [travellers.png](./travellers.png)

| 行 | 第 1 列 | 第 2 列 | 第 3 列 |
| --- | --- | --- | --- |
| 1 | `female-cold` | `female-focus` | `female-happy` |
| 2 | `male-cold` | `male-focus` | `male-happy` |
| 3 | `anna-blush` | `clerk` | `driver` |

```text
Use the provided cast atlas as the exact style reference and character reference for ANNA, top left tile. Generate its companion square 1:1 pixel art RPG dialogue portrait sprite atlas with a NEW LAYOUT of just THREE columns by THREE rows, exactly NINE equal square tiles, no grid lines. Depict more residents and travellers from the same original indie narrative game set in snowy Moscow. Maintain the reference's warm amber edge light, purplish shadow pixels, rich outlines, beautifully crafted expressive features, freckles, glossy eyes, warm skin shading, stylized lively natural proportions and distinctive crisp chunky stepped pixel clusters. No airbrush or soft illustration. Clean flat navy blue backdrop, same as reference.

The TILE COUNT CHANGES. Create ONE 3 x 3 sheet. Each portrait is a tightly framed centered head-and-shoulders bust, consistent size, all hair and hats inside their cells. Each bust is its own square, shoulders end exactly at the bottom of its own square, no parts cross cell boundaries. Flat solid navy background throughout, no gutters, no dividers, no frames, stickers, no text, letters, labels or numbers. Exact horizontal and vertical grid divisions at 1/3 and 2/3 of canvas. The nine portraits fill the whole sheet. Preserve exact character identity across expressions.

From left to right:
ROW 1: SAME 23-year-old Chinese female traveller, dark expressive eyes, short straight jet-black chin-length bob with piecey bangs, a deep wine-red ribbed knit winter beanie with matching wine-red pompom, bright red winter scarf and cream puffer jacket. (1) Freezing cold, round startled eyes, shivering open mouth with small puff of frosty breath, cold pink cheeks. (2) Focused thinking, determined furrowed brows, one gloved hand on chin. (3) Cheerful open-mouthed relieved smile, eyes crinkled joyfully.
ROW 2: SAME 24-year-old Chinese male traveller, handsome young adult, short neat parted black hair, NO hat, dark navy parka with fluffy cream fur around collar, mustard-yellow knit scarf. (1) Freezing cold, wide dazed eyes, cheeks red from cold, teeth chattering with a puff of frosty breath. (2) Concentrating in thought, determined furrowed eyebrows and gloved hand near chin. (3) Bright relieved smile.
ROW 3: Three different people. (1) ANNA exactly the chestnut-haired green-eyed freckled young Russian woman in the upper left of the reference, same hair shape, same face and teal ribbed turtleneck, affectionate shy smile with blush on cheeks, a few tiny snowflakes in her hair. (2) Friendly middle-aged female convenience shop cashier, silver wire round glasses and copper hair up in a tight bun, green apron over cream sweater. (3) Calm professional 38-year-old Moscow bus driver with angular jaw and clean shaven face, short sandy blond hair, navy transport officer peaked cap with small brass badge and navy work jacket with blue shirt underneath.
Exactly three by three square tiles, nine busts, no other content.
```
