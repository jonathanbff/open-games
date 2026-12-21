import {coins} from './coins.js'
export const plates=[
  [-650,'byzantion','The first quay','Seventh century BCE','The harbour and headland explain why settlers chose this shore. The timber landing, houses and boats are imagined.'],
  [203,'races','A day at the races','Later Roman Hippodrome','An imagined race after the stadium’s expansion. The Egyptian obelisk belongs to the later fourth century, long after work began on the track.'],
  [330,'capital','The imperial arrival','Constantinople · 330','Looking along the Mese into the forum. The imperial canopy, clothes, crowd and route are artistic choices. The column is the surviving point of reference.'],
  [373,'aqueduct','Across the valley','Late fourth century','The long arch bridge carried water between hills. The market and houses are imagined.'],
  [390,'harbour','The southern harbour','Byzantine waterfront','A busy working port in the centuries after its foundation. The excavated ships, ropes and cargoes offer clues to everyday trade.'],
  [413,'walls','Beyond the land walls','Medieval Constantinople','Looking along the towers from outside the city. This illustration imagines the walls after generations of repairs and additions.'],
  [533,'works','Above the scaffolds','Justinian’s building works','An imagined interval before the dome closed. We can study the brick piers and vaults, but the timbering and lifting gear are conjectural.'],
  [536,'cistern','The underground reservoir','Sixth century','An interpretation of the vaulted chamber before modern lighting and walkways. The early water level is uncertain.'],
  [1261,'queen','Across the Golden Horn','Late Byzantine city','The view from the north looks across a working harbour to a city of houses, sacred precincts and gardens. The arrangement of individual plots is conjectural.'],
  [1557,'ottoman','A skyline for Süleyman','Sixteenth century','The Süleymaniye complex dominates the hillside across the Golden Horn. The boats and timber houses are an interpretation.'],
  [1849,'bridge','A bridge to Galata','Mid-nineteenth century','This view imagines the early timber crossing during the years when the Fossati brothers were restoring Hagia Sophia.']
].map(([year,id,title,date,caption])=>({year,id,title,date,caption,image:'art/view-'+id+'.jpg'}))
export const photo=f=>window.dawnFiles?.[f]??'./'+f
export const picture=y=>plates.find(p=>p.year===y)
export const object=y=>coins.find(c=>c.year===y)
export const cutaway=(year,t,duration)=>{
  if(!picture(year))return 0
  const ramp=x=>Math.min(1,Math.max(0,x))
  const end=year===330?duration-.18:duration-.36
  const start=year===-650?.12:year===330?5.72:duration*.54
  return Math.min(ramp((t-start)/.58),ramp(((year===-650?3.62:end)-t)/.56))
}

