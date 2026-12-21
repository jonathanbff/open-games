// Inputs are sampled by the same fixed 60 Hz clock as interactive play.
export const shots=[
  [255,'Quick · Three-cut chain',false],
  [225,'Quick · Block and return',true],
  [240,'Directional · Feint and thrust',false],
  [240,'Directional · Counterstrike',true]
]
export function inputs(shot,i){
 if(shot===0)return {line:'auto',attack:i===4||i===147,repeatStrike:i>4&&i<93,block:i>=193}
 if(shot===1)return {line:'auto',block:i>=91&&i<106,attack:i===110,repeatStrike:i>110&&i<199}
 if(shot===2)return {line:i<39?'right':i<100?'thrust':i<175?'left':'high',z:i>=80&&i<106?1:0,attack:i===47||i===132||i===179,charge:i>=15&&i<47,block:i>=109&&i<131}
 return {line:i<130?'right':i<174?'left':'thrust',attack:i===94||i===132||i===216}
}
