import * as T from 'three'

// Material masks for a flush, reflective opus sectile pavement. White marks
// light stone, red porphyry, green serpentine, blue the central granite.
export function pavement(){
  const c=document.createElement('canvas'),size=1536
  c.width=c.height=size
  const ctx=c.getContext('2d')
  ctx.translate(size/2,size/2);ctx.scale(size/5.65,size/5.65)
  const ivory='#f8f7ef',red='#e30908',jade='#04d109',dark='#161314',gold='#efb707'
  const fill=(path,color)=>{ctx.fillStyle=color;ctx.fill(path)}
  const square=(r,color)=>{ctx.fillStyle=color;ctx.fillRect(-r,-r,2*r,2*r)}
  function circle(r,color){
    const p=new Path2D();p.arc(0,0,r,0,2*Math.PI);fill(p,color)
  }
  function roundel(x,y,r,stone){
    ctx.save();ctx.translate(x,y)
    const w=Math.min(.205,r*.33)
    circle(r,dark);circle(r-w*.08,ivory);circle(r-w*.31,dark)
    const n=Math.round(2*Math.PI*(r-w*.5)/(.71*w))
    for(let i=0;i<n;i++){
      const p=new Path2D(),angle=Math.PI/n
      p.moveTo((r-w*.35)*Math.cos(angle),-(r-w*.35)*Math.sin(angle))
      p.lineTo(r-w*.79,0)
      p.lineTo((r-w*.35)*Math.cos(angle),(r-w*.35)*Math.sin(angle))
      p.closePath();fill(p,[jade,ivory,red,gold][i%4])
      ctx.rotate(2*angle)
    }
    circle(r-w*.8,ivory);circle(r-w*.97,dark);circle(r-w,stone)
    ctx.restore()
  }
  square(2.825,dark);square(2.79,ivory);square(2.735,jade);square(2.625,ivory)
  // Diagonally cut lozenges fill the interstices.
  ctx.save();ctx.beginPath();ctx.rect(-2.57,-2.57,5.14,5.14);ctx.clip()
  ctx.rotate(Math.PI/4)
  for(let x=-34;x<=34;x++)for(let y=-34;y<=34;y++){
    ctx.fillStyle=[red,ivory,jade,gold][(x+2*y+120)%4];ctx.fillRect(.11*x,.11*y,.106,.106)
  }
  ctx.restore()
  roundel(0,0,1.59,'#0507f4')
  for(let i=0;i<4;i++){
    roundel(2,2,.59,[red,jade,gold,red][i])
    roundel(0,2.09,.495,i%2?red:jade)
    for(const s of [-1,1]){
      roundel(s*.969,2.088,.464,i%2?jade:red)
      roundel(s*1.44,1.285,.31,(i+s===1)?gold:jade)
      if(i===0||i===2||s===1)roundel(s*1.417,2.433,.167,red)
    }
    ctx.rotate(Math.PI/2)
  }
  const map=new T.CanvasTexture(c);map.flipY=false;map.anisotropy=8
  return map
}
