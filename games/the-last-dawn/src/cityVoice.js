// Seconds at clean, silent chapter boundaries, including the final tail.
const starts=[0,8.054,17.294,27.545,37.03,45.536,54.133,64.042,73.091,82.012,92.252,101.421,109.754,119.495,127.973,137.41,145.839,153.807,163.406,174.549,185.074,195.814,204.344,213.655,223.644,233.808,244.363,254.57]
const phrases=[5.069,4.453,5.467,5.185,4.839,5.154,5.492,4.508,3.798,5.943,4.003,2.807,4.533,5.077,4.012,3.581,4.191,4.868,4.418,6.403,6.289,5.818,5.777,6.09,3.613,4.633,4.709]
// Three single sentences use a comma pause, the rest break at the full stop.
export function cityLines(i,text){
  const cut=[0,11,15].includes(i)?text.indexOf(i===0?', where':', '):text.indexOf('. ')
  const start=phrases[i]/(starts[i+1]-starts[i])
  if(cut<0)return [{text,start:0}]
  return [{start:0,text:text.slice(0,cut+1)},{start,text:text.slice(cut+2)}]
}
import {narration} from './narration.js'
export function createCityVoice(){
  const audio=narration('constantinople.mp3',starts.at(-1))
  return {
    ...audio,
    duration:i=>starts[i+1]-starts[i],
    play:(i,offset=0)=>audio.play(starts[i]+offset)
  }
}
