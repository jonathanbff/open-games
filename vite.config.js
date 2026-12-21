import {defineConfig} from 'vite'
import {writeFile} from 'node:fs/promises'

export default defineConfig({
  server:{host:'127.0.0.1',watch:{ignored:['**/stills/**','**/checks/tmp*','**/The-Last-Dawn-Sophia.html']}},
  plugins:[{
    name:'local-webgl-survey',
    apply:'serve',
    configureServer(server){
      server.middlewares.use('/__capture',async function save(req,res){
        if(req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host||
          !req.headers.referer?.includes('?survey')||req.headers['content-type']!=='image/jpeg'||
          !(Number(req.headers['content-length'])<4_000_000)){
          res.writeHead(403).end();return
        }
        const chunks=[]
        for await(const chunk of req)chunks.push(chunk)
        const bytes=Buffer.concat(chunks)
        if(bytes.readUInt16BE()!==0xffd8){res.writeHead(400).end();return}
        const label=req.headers['x-view']
        if(!['entry','nave','dome','apse','gallery','aisle','ramp','south','donors','pavement','sanctuary','icons','service','fabric','clergy','interior','mother','sunlight','lunette',...Array.from({length:8},(_,i)=>'stage'+i)].includes(label)){res.writeHead(400).end();return}
        await writeFile('stills/'+label+'.jpg',bytes)
        res.writeHead(204).end()
      })
    }
  }]
})
