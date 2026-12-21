// Link production tasks to the game's actual journal coordinates and bibliography.
// Short aliases cover alternate spellings and common requests in Portuguese.
import {stops} from '../src/journalData.js'
import {sources} from '../src/history.js'

const aliases={
  gold:'nave crosses portrait tesserae tesselas',firstdome:'dome crown cupula domo',
  ambo:'ambo pulpit ambão ambon',sanctuary:'sanctuary altar sanctuary screen santuario templon',
  light:'lamp lamps pendants clerestory janela janelas lamparinas',
  door:'emperor door doorway lunette porta imperador',refuge:'refuge shelter refugees refugiados abrigo',
  icons:'icon icons prayer candle candles offering oração icone velas rezar vela',
  stone:'omphalion omphalos paving pavement piso',apse:'apse virgin theotokos mary abside virgem',
  gallery:'ramp staircase spiral subida rampa',deesis:'deesis gallery mosaic mosaico galeria',donors:'donors zoe portraits portrait komnenos doadores',
  rider:'rider horseback horse equestrian cavalo statue justiniano',market:'market stalls bazaar mercado lojas',
  'arena-walk':'hippodrome arena obelisk hipodromo obelisco', 'forum-walk':'forum foro column coluna constantino',
  shipwrecks:'harbour harbor port yenikapi ship ships harbourfront sailing sailboat porto cais barcos navios',
  'across-horn':'horn galata chifre', 'water-road':'water aqueduct valens aqueduto', 'outer-gate':'walls towers battlements muralhas torres',
  roundels:'roundels calligraphy arabic caligrafia',mosque:'mosque carpet marble mesquita tapete',legacy:'mihrab direction qibla'
}
export const landmarks=stops.map(s=>{
  const [name,x,y,z,pitch,yaw]=s.place
  const source=sources[s.extraSource||s.note.sources[0]]
  return {id:s.id,year:s.year,name,pose:[x,y,z,pitch,yaw].map(n=>+n.toFixed(3)),
    title:s.title,evidence:s.evidence,terms:aliases[s.note.id],source:source.title,url:source.url}
})

