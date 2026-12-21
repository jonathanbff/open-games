import {defineConfig} from 'vite'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {writeFile,mkdtemp} from 'node:fs/promises'

export default defineConfig({
  server:{host:'127.0.0.1',watch:{ignored:['**/stills/**','**/checks/tmp*','**/The-Last-Dawn-Sophia.html']}},
  plugins:[{
    name:'local-webgl-survey',
    apply:'serve',
    configureServer(server){
      let spool
      server.middlewares.use('/__prayer_mix',async(req,res)=>{
        if(req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host||
          !req.headers.referer?.includes('/checks/film.html?survey')||
          req.headers['content-type']!=='audio/wav'||![2304044,4032044].includes(Number(req.headers['content-length']))){
          res.writeHead(403).end();return
        }
        const chunks=[]
        for await(const chunk of req)chunks.push(chunk)
        const data=Buffer.concat(chunks)
        if(![2304044,4032044].includes(data.length)||data.toString('ascii',0,4)!=='RIFF'){res.writeHead(400).end();return}
        spool??=mkdtemp(join(tmpdir(),'dawn-edit-'))
        await writeFile(join(await spool,'prayer.wav'),data)
        res.end(await spool)
      })
      server.middlewares.use('/__frame',async(req,res)=>{
        const name=req.headers['x-frame']||''
        if(req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host||
          !req.headers.referer?.includes('/checks/film.html?survey')||req.headers['content-type']!=='image/jpeg'||
          !(Number(req.headers['content-length'])<5_000_000)||!/^(reel|wide)-[0-9]{4}$/.test(name)){
          res.writeHead(403).end();return
        }
        spool??=mkdtemp(join(tmpdir(),'dawn-edit-'))
        const chunks=[]
        for await(const chunk of req)chunks.push(chunk)
        const data=Buffer.concat(chunks)
        if(data.length<100||data.readUInt16BE()!==0xffd8){res.writeHead(400).end();return}
        const folder=await spool
        await writeFile(join(folder,name+'.jpg'),data)
        res.end(folder)
      })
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
        if(!/^(537|1453|today)-(west|plaza|square|market|east|north|court|gate|portal|park|vista|arch|nave|gallery|detail|dome|crossing|floor|choir|entry|screen|arcade)$/.test(label)&&!['offer','offer-portrait','offering','devotion','devotion-portrait','devotion-timing','three-eras','gallery-compare','entry','nave','dome','apse','gallery','aisle','ramp','south','donors','pavement','sanctuary','icons','service','fabric','clergy','interior','mother','sunlight','lunette',...Array.from({length:8},(_,i)=>'stage'+i)].includes(label)){res.writeHead(400).end();return}
        await writeFile('stills/'+label+'.jpg',bytes)
        res.writeHead(204).end()
      })
    }
  }]
})
