// The Last Witness · draw the visitor's own view, in ink and ochre.
// Work at the scale of the paper, independent of device pixel ratio.
const W=960,H=600
const {abs,min,max,floor,sin}=Math
const clamp=x=>x<0?0:x>1?1:x
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}

// Two running sums give a local tone estimate in constant time per pixel.
// Reflect neither the bright sky nor black borders back into the drawing.
function inkWash(values,w,h,r,scratch){
  const out=new Float32Array(w*h),n=1/(2*r+1)
  for(let y=0;y<h;y++){
    const row=w*y
    let sum=values[row]*(r+1)
    for(let j=1;j<=r;j++)sum+=values[row+min(j,w-1)]
    for(let x=0;x<w;x++){
      scratch[row+x]=sum*n
      sum+=values[row+min(x+r+1,w-1)]-values[row+max(0,x-r)]
    }
  }
  for(let x=0;x<w;x++){
    let sum=scratch[x]*(r+1)
    for(let j=1;j<=r;j++)sum+=scratch[x+w*min(j,h-1)]
    for(let y=0;y<h;y++){
      out[x+y*w]=sum*n
      sum+=scratch[x+w*min(y+r+1,h-1)]-scratch[x+w*max(0,y-r)]
    }
  }
  return out
}

function hatch(phase,pressure){
  const d=abs(phase-floor(phase)-.5)
  return clamp((pressure-d)*5+.4)
}


// Draw the feather once and rotate its shaft around the pen point.
function sheet(w=W,h=H){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  return el.getContext('2d')
}


