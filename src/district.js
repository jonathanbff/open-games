import {Model,PI,TAU,rng,sin,cos} from './model.js'
import {shell} from './shell.js'
import {streets} from './streets.js'
import {square} from './square.js'
export const limits=[-164,205,-128,215]
export const outdoor=p=>p.angle==null&&(p.z>44.73||p.z< -34.3||p.x>32.5||p.x< -44.39||(p.x< -32.46&&(p.z<30.24||p.z>40.86)))
export const cityPlaces=[
 ['West approach',0,0,112,.306,0,'west entrance church exterior'],
 ['Forecourt',0,0,68,.31,0,'atrium fountain'],
 ['Southern square',82,0,73,.239, .84,'Augustaion Augustaeum Sultanahmet palace'],
 ['East apse',-65,0,-70,.27,-2.395,'east end'],
 ['Market',37,0,148,.09,1.72,'shopping street market shops'],
 ['North lane',-74,0,-13,.31,-1.74,'north flank']
]
export function precinct(m,year){
  // Solid core, ramp and western passage. Interior collisions are handled
  // separately on the other side of the outer threshold.
  m.obstacle(0,3.6,67.2,79.2)
  for(const s of [-1,1])m.obstacle(s*17.825,43.95,31.55,1.56)
  m.obstacle(-39,35.55,10.78,10.63)
  shell(m,year)
  square(m,year)
  streets(m,year)
}
