// The same four lines apply to keyboard, mouse, touch and controller.
// Quick attacks start on press. Directional attacks can be held to draw.
// Pressing guard cancels an armed stroke, including its eventual key-up.
export const lines=['left','high','right','thrust']
export const opposite={left:'right',right:'left',high:'thrust',thrust:'high'}
export const keyLine={
  Digit1:'left',Digit2:'high',Digit3:'right',Digit4:'thrust',
  ArrowLeft:'left',ArrowUp:'high',ArrowRight:'right',ArrowDown:'thrust'
}
export function axisLine(x,y){
  return Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'high':'thrust'
}
export function weaponInput(){
  let held=false,queue=false,elapsed=0,line='right',cancelled=false,quick=false
  let dx=0,dy=0
  const pick=direction=>{if(!quick)line=direction;dx=dy=0}
  function deflect(x,y){
    dx+=x;dy+=y
    if(Math.max(Math.abs(dx),Math.abs(dy))>=23)pick(axisLine(dx,dy))
  }
  return {
    pick,deflect,
    get line(){return quick?'auto':line},
    get quick(){return quick},
    setQuick(on){
      quick=!!on
      this.clear('right')
    },
    get held(){return held},
    press(instant=false){
      if(held)return
      held=true;elapsed=0;cancelled=instant;dx=dy=0
      if(quick){queue=true;return}
      if(instant)queue=true
    },
    release(){
      if(held&&!cancelled&&!quick)queue=true
      held=false;elapsed=dx=dy=0
    },
    clear(next=line){
      pick(next);held=queue=cancelled=false;elapsed=0
    },
    read(dt,i){
      if(i.block||i.dodge){cancelled=true;queue=false}
      if(quick){
        if(queue)i.attack=true
        else if(held&&!cancelled)i.repeatStrike=true
        i.line='auto'
        queue=false
        return
      }
      if(held&&!cancelled){
        elapsed+=dt
        if(elapsed>=.105)i.charge=true
      }
      if(queue)i.attack=true
      i.line=line
      queue=false
    }
  }
}
