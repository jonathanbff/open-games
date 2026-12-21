// Local convention: a shop faces +Z. All distances are metres. The walls
// stop at the reveals, so the recesses stay open from oblique street views.
import {PI, TAU, cos, sin, rng} from './model.js'

const sides=[-1,1], soot=0x271d19, oak=0x704831, beam=0x553522, bone=0xe1c9a2
const bronze=0xb79865, iron=0x37302b, brick=0xa24e35, chalk=0xf1dfbc
const jars=[0xab5739,0xcc9366,0x7e4031,0x995c40,0xdbab77]
const fabric=[0x8d322d,0x31525b,0xce9758,0xdad1b5,0x576953,0x6b3b44]
const timber=[0x735039,0x996341,0x642d1b,0x835035]
const plaster=[0xdcc6a9,0xd4ac80,0xb8916b,0xf2dfa8,0xb07d57,0xb9afa0]

// The outer brick course and the shadow under the arch share a spring line.
function brow(m,x,y,r,rise,z,c,thick=.13){
  const point=(u,v)=>[x+(r+thick*v)*cos(u*PI),y+(rise+thick*v)*sin(u*PI),z]
  m.surface(10,1,point,'roman',c)
  m.surface(10,1,(u,v)=>[x+r*cos(u*PI),y+rise*sin(u*PI)*v,z-.018],'plain',soot)
  for(const s of sides)m.panel(x+s*(r+.047),y,z+.017,.237,.116,'ashlar',bone)
}
















