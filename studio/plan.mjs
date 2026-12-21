import {landmarks} from './library.mjs'
import {team,principles} from './roster.mjs'

export const examples=[
  ['Harbour at dawn','Add a field journal walk along the 1453 harbour at dawn. Use historical sources and spatial sound to guide visitors.'],
  ['Gold mosaics','Improve gold mosaic reflections inside the apse. Compare the same view in all three eras against the evidence.'],
  ['Prayer','Refine the candle gesture and the sound of footsteps near the icon in the imagined liturgy.'],
  ['City history','Make the construction timeline easier to explore on mobile. Synchronise the narration after every jump.']
]
export const fixed=id=>id==='qa'||id==='director'
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')


