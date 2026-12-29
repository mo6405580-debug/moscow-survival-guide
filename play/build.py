from pathlib import Path as P
import json,base64,hashlib
def read(p):return P(p).read_text(encoding='utf-8-sig')
def encode(b):return base64.b64encode(b).decode()
lines=json.loads(read('../data/首夜20句.json'))
for l in lines:
 b=P('../data',l['file']).read_bytes()
 assert l['sha256']==hashlib.sha256(b).hexdigest()
 l['src']='data:audio/wav;base64,'+encode(b)
arts=['data:image/png;base64,'+encode(P(str(i)+'.png').read_bytes()) for i in range(4)]
out=read('game.html').replace('/*style*/',read('game.css')).replace('/*source*/','const lines='+json.dumps([None]+lines,ensure_ascii=False)+',arts='+json.dumps(arts)+';\n'+read('../tools/night.js')+read('map.js')+'\n'+read('play.js'))
P('../莫斯科第一夜-双击试玩.html').write_text(out,encoding='utf-8')
print(len(out))
