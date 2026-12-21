// The Last Witness · draw the visitor's own view, in ink and ochre.
// Work at the scale of the paper, independent of device pixel ratio.
const W=960,H=600
const {abs,min,max,floor,sin}=Math
const clamp=x=>x<0?0:x>1?1:x
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}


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


