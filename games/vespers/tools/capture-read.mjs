// Read the Acclaim skeleton and local joint channels used in the CMU Graphics
// Lab recordings. XYZ in the file means extrinsic rotations about fixed axes.
import {Vector3 as V, Quaternion as Q, Euler} from 'three'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const deg=Math.PI/180
const xyz=channels=>new Q().setFromEuler(new Euler(...channels.map(x=>x*deg),'ZYX'))
const data=file=>readFileSync('dist/mocap/'+file)
export const checksum=file=>createHash('sha256').update(data(file)).digest('hex')
export function take(id){
  const subject=id.split('_')[0]
  const asf=data(subject+'.asf').toString(),cm=.0254/Number(asf.match(/length\s+([.\d]+)/)[1])
  const spec={}
  const [info,tree]=asf.split(':hierarchy')
  for(const text of info.split(':bonedata')[1].split(/\bbegin\b/).slice(1)){
    const rows=Object.fromEntries(text.trim().split(/\r?\n/).map(x=>x.trim().split(/\s+/)).map(([k,...v])=>[k,v]))
    const q=xyz(rows.axis.slice(0,3).map(Number))
    if(rows.axis[3]!=='XYZ')throw new Error('Unknown skeleton axis order')
    spec[rows.name]={dir:new V(...rows.direction.map(Number)).multiplyScalar(cm*+rows.length[0]),q,iq:q.clone().invert(),
      dof:(rows.dof||[]).map(k=>['rx','ry','rz'].indexOf(k))}
  }
  const kids={}
  for(const line of tree.split(/\r?\n/)){
    const [a,...child]=line.trim().split(/\s+/)
    if(child.length)kids[a]=child
  }
  function forward(f,channels,name){
    for(const child of kids[name]||[]){
      const b=spec[child],r=[0,0,0]
      b.dof.forEach((axis,i)=>r[axis]=channels[child][i])
      const q=f.q[name].clone().multiply(b.q).multiply(xyz(r)).multiply(b.iq)
      f.q[child]=q
      f[child]=b.dir.clone().applyQuaternion(q).add(f[name])
      forward(f,channels,child)
    }
  }
  const frames=[]
  for(const section of data(id+'.amc').toString().trim().split(/\r?\n(?=\d+\s*\r?\n)/).slice(1)){
    const [n,...lines]=section.trim().split(/\r?\n/)
    const rows=Object.fromEntries(lines.map(l=>l.trim().split(/\s+/)).map(([name,...v])=>[name,v.map(Number)]))
    const f={frame:+n,root:new V(...rows.root.slice(0,3)).multiplyScalar(cm),q:{root:xyz(rows.root.slice(3))}}
    forward(f,rows,'root')
    frames.push(f)
  }
  return frames
}
export function inspect(frame,heading=0){
 const {root,q}=frame
 const orient=new Q().setFromAxisAngle(new V(0,1,0),Math.PI-heading)
 const v=k=>frame[k].clone().sub(root).applyQuaternion(orient)
 const e=k=>new Euler().setFromQuaternion(orient.clone().multiply(q[k]).multiply(new Q().setFromAxisAngle(new V(0,1,0),Math.PI)),'YXZ')
 const shoulder=v('rclavicle'),grip=v('rhand'),shield=v('lhand')
 return {v,e,grip,shield,shoulder,root}
}
