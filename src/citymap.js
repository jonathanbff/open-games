import './atlasMap.css'
import {cityPlaces} from './district.js'
import {coast, ws, c, s, portW, roads, itinerary, cityName, westEdge, aquaCenter, hipCenter, forumCenter} from './peninsula.js'
import {portEdge} from './port.js'

const route = [0,6,7,8]
const groups = [
  ['The walk', route],
  ['Across the city', [11,9,10]],
  ['Cathedral quarter', [1,2,3,4,5]]
]
const distance = itinerary.slice(1).reduce((n,[x,z],i)=>n+Math.hypot(x-itinerary[i][0],z-itinerary[i][1]),0)
const label = (i,year)=> (i===0?'Hagia Sophia':year===2026?({6:'Sultanahmet Square',7:'Çemberlitaş',8:'Yenikapı'})[i]:null)||cityPlaces[i][0]
const f = x => Math.round(x*10)/10
const path = pts => 'M'+pts.map(([x,y])=>f(x)+' '+f(y)).join('L')
const north = Math.atan2(c,-s)*180/Math.PI

// Survey coordinates keep geographic north up, even on the neighbourhood inset.
function project(view,p){
  const [west,south,k,bar] = [[2030,-417,.13,1000],[1090,420,.308,500],[...ws(p.x,p.z),2.52,50]][view]
  const px = (w,h)=>[480+(west-w)*k,360+(h-south)*k]
  const xy = (x,z)=>px(...ws(x,z))
  const line = road => path(road.map(([x,z])=>xy(x,z)))
  return {px,xy,line,k,bar}
}

function footprints(bounds,{xy,k},local){
  const shapes = [[],[]]
  for(const {x,z,w,d,c:cos,s:sin} of bounds||[]){
    if(!local&&w+d<3)continue
    const [X,Y] = xy(x,z), pad=(w+d)*k
    if(X< -pad||X>960+pad||Y< -pad||Y>720+pad)continue
    // Rotate the local X and Z axes of each collision box into chart space.
    const u = (c*sin-s*cos)*k, v = (c*cos+s*sin)*k
    const a = w*u, b = w*v, e = -d*v, g = d*u
    shapes[w+d>11?1:0].push('M'+f(X-a-e)+' '+f(Y-b-g)+'l'+f(2*a)+' '+f(2*b)+' '+f(2*e)+' '+f(2*g)+' '+f(-2*a)+' '+f(-2*b)+'Z')
  }
  return shapes.map((group,i)=>`<path d="${group.join('')}" fill="${i?'#927156':'#b39878'}" stroke="#6d5137" stroke-width="${local?.85:.28}" opacity="${local?.81:.59}"/>`).join('')
}

function shoreline(px,year){
  const top=coast.map(([w,h])=>px(w,h))
  const bottom=[]
  for(const [w,,h] of coast){
    if(w===1910){
      for(const dx of [264,168,-168,-264])bottom.push(px(portW-dx,h+portEdge(dx,year)))
    }
    bottom.push(px(w,h))
  }
  bottom.sort(([x],[X])=>x-X)
  // Extend the land west of the playable perimeter, beyond the Theodosian walls.
  const edge=px(westEdge,0)[0]
  return path([...top,[edge-1800,top.at(-1)[1]-780],[edge-1800,bottom[0][1]+780],...bottom])+'Z'
}

function monuments(map,year){
  const {px,xy,k}=map
  const [wx,wy]=px(westEdge-13,-2770),height=k*4788
  const [ax,ay]=xy(...aquaCenter)
  const at=pt=>'translate('+xy(...pt)+') rotate('+north+') scale('+k+')'
  return `<g fill="none" stroke="#705239">
    <path d="M${wx} ${wy}v${height}" stroke-width="6" stroke-dasharray="4 5"/>
    <path d="M${wx} ${wy}v${height}" stroke-width="3"/>
    <path d="M${ax-360*k} ${ay}h${720*k}" stroke-width="3.5" stroke-dasharray="5 2"/>
    <g transform="${at([0,0])}" fill="#fff4d7" stroke-width="5">
      <path d="M-35 -33h70v77h-70Z"/><circle r="19"/>
      <path d="M0 -32v64M-33 0h66"/>
    </g>
    <g transform="${at(hipCenter)}" stroke-width="6">
      <path d="M-208 -54H165a54 54 0 0 1 0 108H-208Z" fill="#f9edcf" ${year===537?'':'stroke-dasharray="14 8"'}/>
      <path d="M-134 0H116"/>
    </g>
    <g transform="${at(forumCenter)}" stroke-width="6">
      ${year===2026?'':`<circle r="70" fill="#fff0cc" ${year===1453?'stroke-dasharray="19 15"':''}/>`}
      <circle r="14" fill="#654431"/>
    </g>
  </g>`
}

function compass(k,bar){
  const w=k*bar
  return `<g fill="#3c392f" text-anchor="middle" font-size="21" font-family="Georgia,serif">
    <g transform="translate(887 92)">
      <text y="-45">N</text><circle r="30" fill="#fdf6df" stroke="#745638" stroke-width="1.6"/>
      ${[0,90,180,270].map(a=>`<g transform="rotate(${a})"><path d="M-7 -6 0 -42 7 -6 0 0Z" fill="#f1dcab" stroke="#4f3929"/><path d="M0 -42V0L-7 -6Z"/></g>`).join('')}
      <circle r="4" fill="#ab4722"/>
    </g>
    <g transform="translate(${910-w} 673)">
      <rect x="-22" y="-36" width="${w+44}" height="54" rx="2" fill="#fcf3db" opacity=".84"/>
      <text x="${w/2}" y="-11">${bar===1000?'1 km':bar+' m'}</text>
      <path d="M0 5V0h${w}v5Z" fill="#fff6db" stroke="#312a21" stroke-width="1.5"/><path d="M0 0h${w/4}v5H0ZM${w/2} 0h${w/4}v5h-${w/4}Z"/>
    </g>
  </g>`
}

const paper = `<defs>
  <linearGradient id="atSea" x2=".15" y2="1"><stop stop-color="#aec5be"/><stop offset="1" stop-color="#6f9a9c"/></linearGradient>
  <radialGradient id="atLand" r=".76"><stop stop-color="#f9f0d9"/><stop offset=".75" stop-color="#e6d4ae"/><stop offset="1" stop-color="#dabe8c"/></radialGradient>
  <pattern id="atWaves" width="56" height="14" patternUnits="userSpaceOnUse">
    <path d="M3 3h27m6 7h15m-47 0h8" fill="none" stroke="#faffea" stroke-width=".8" opacity=".29"/>
  </pattern>
  <pattern id="atGrid" width="120" height="120" patternUnits="userSpaceOnUse">
    <path d="M120 0H0V120" fill="none" stroke="#795529" stroke-width="1.4" opacity=".32"/>
    <path d="M0 8V0h8M112 0h8v8M0 112v8h8M112 120h8v-8" fill="none" stroke="#604e2e" opacity=".34"/>
  </pattern>
</defs>
<rect width="960" height="720" fill="url(#atSea)"/><rect width="960" height="720" fill="url(#atWaves)"/>`

function waters(view){
  if(view===2)return ''
  const sea=(name,x,y,r=0)=>`<text transform="translate(${x} ${y}) rotate(${r})">${name}</text>`
  return `<g fill="#193d42" opacity=".85" font-family="Georgia,serif" font-style="italic" font-size="26" letter-spacing="5" text-anchor="middle">${view===0?
    sea('Golden Horn',510,143,21)+sea('Bosporus',892,337,-77)+sea('Sea of Marmara',590,666):
    sea('Sea of Marmara',559,570)}</g>`
}

// Leader lines separate neighbouring destinations without moving their anchors.
// The cathedral's five smaller entrances and streets open on the close-up map.
function destinations(view,map,year,p){
  const labels=view===0?{
    0:[688,337,232],6:[year===2026?619:676,496,year===2026?314:232],
    7:[294,405,year===2026?270:334],8:[204,573,year===2026?250:345],
    9:[642,207,226],10:[33,466,203],11:[201,253,301]
  }:{
    0:[661,106,260],6:[572,358,year===2026?350:254],
    7:[227,151,year===2026?275:371],8:[48,601,year===2026?240:388]
  }
  const [X,Y]=map.xy(p.x,p.z)
  return cityPlaces.map(([name,x,,z],i)=>{
    let [u,v]=map.xy(x,z)
    const start=`<g class="atPin" data-visit="${i}"><title>${name}</title>`
    if(view===2){
      if(u<16||u>944||v<16||v>704)return ''
      const offset=Math.hypot(X-u,Y-v)<42
      return `${start}<g transform="translate(${u} ${v})">
        ${offset?'<path d="M-10 9l-32 28" stroke="#533824" stroke-width="2"/>':''}
        <g transform="translate(${offset?'-41 36':'0 0'})">
          <circle class="atDisc" r="23"/><text class="atDigit" y="9">${i+1}</text>
        </g></g></g>`
    }
    if(!labels[i])return ''
    const [left,top,width]=labels[i]
    const height=view?60:53
    const tx=Math.max(left+22,Math.min(left+width-22,u))
    const ty=top+height/2
    return `${start}
      <path d="M${u} ${v}L${tx} ${ty}" stroke="#fff5d6" stroke-width="5"/>
      <path d="M${u} ${v}L${tx} ${ty}" stroke="#63442c" stroke-width="2"/>
      <circle cx="${u}" cy="${v}" r="${view?9:7}" fill="#754522" stroke="#fff6d6" stroke-width="3"/>
      <g transform="translate(${left} ${ty})">
        <rect x="1" y="${3-height/2}" width="${width}" height="${height}" rx="4" fill="#59391d" opacity=".25"/>
        <rect class="atName" y="${-height/2}" width="${width}" height="${height}" rx="4"/>
        <circle class="atDisc" cx="30" r="${view?21:19}"/>
        <text class="atDigit" x="30" y="8">${i+1}</text>
        <text x="59" y="${view?10:9}" font-size="${view?30:26}" fill="#31241a" font-family="Georgia,serif">${label(i,year)}</text>
      </g>
    </g>`
  }).join('')
}

function chart(view,point,p,bounds,year,target){
  const map=project(view,p)
  const {xy,px,line,k,bar}=map
  const [u,v]=xy(p.x,p.z)
  const silhouette=shoreline(px,year)
  const streets=roads.map(line).join('')
  const trail=line(itinerary)
  const roadWidth=[2.8,5,18][view], trailWidth=[4.6,7,8][view]
  const local=view===2
  const town=year===2026?'Istanbul':'Constantinople'
  target.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 720" aria-label="${town} · ${['Peninsula','Walking route','Nearby streets'][view]}, north up">
    ${paper}
    <defs><path id="atContour" d="${silhouette}"/><clipPath id="atShore"><use href="#atContour"/></clipPath></defs>
    <g fill="none" stroke="#e3f2de">
      <use href="#atContour" stroke-width="53" opacity=".13"/>
      <use href="#atContour" stroke-width="32" opacity=".19"/>
      <use href="#atContour" stroke-width="14" opacity=".4"/>
    </g>
    <use href="#atContour" fill="url(#atLand)" stroke="#516255" stroke-width="2.4"/>
    <rect width="960" height="720" fill="url(#atGrid)"/>
    <g clip-path="url(#atShore)" stroke-linecap="round" stroke-linejoin="round">
      <use href="#atContour" fill="none" stroke="#ab8253" stroke-width="12" stroke-dasharray="1 4" opacity=".55"/>
      <path d="${streets}" fill="none" stroke="#ab8a63" stroke-width="${roadWidth+2}" opacity=".64"/>
      <path d="${streets}" fill="none" stroke="#fff9de" stroke-width="${roadWidth}"/>
      ${footprints(bounds,map,local)}
      ${local?'':monuments(map,year)}
    </g>
    ${waters(view)}
    <g stroke-linejoin="round" fill="none" stroke-linecap="round">
      <path d="${trail}" stroke="#fff7d6" stroke-width="${trailWidth+5}"/>
      <path d="${trail}" stroke="#a7431c" stroke-width="${trailWidth}" stroke-dasharray="${local?'17 12':'8 5'}"/>
    </g>
    <rect x="12" y="12" width="936" height="696" fill="none" stroke="#513e28" stroke-width="1.5" opacity=".65"/>
    <rect x="17" y="17" width="926" height="686" fill="none" stroke="#513e28" opacity=".44"/>
    ${compass(k,bar)}
    ${destinations(view,map,year,p)}
    ${local?`<circle cx="480" cy="360" r="35" fill="none" stroke="#ad371e" opacity=".46" stroke-width="2"/>`:''}
  </svg>`
  point.setAttribute('transform',`translate(${u} ${v}) rotate(${north-(p.yaw||0)*180/Math.PI}) scale(${local?1.35:1})`)
  target.querySelector('svg').appendChild(point)
  return u>18&&u<942&&v>18&&v<702
}

export function drawCity(plan,point,p,bounds,year,jump){
  const town=year===2026?'Istanbul':'Constantinople'
  const where=cityName(p.x,p.z,year)||town
  plan.innerHTML=`<div class="atlasMap">
    <div class="atMain">
      <div class="atModes" role="group" aria-label="Map scale">
        <button type="button">Peninsula</button><button type="button">Walking route</button><button type="button">Nearby</button>
      </div>
      <div class="atPaper"></div>
      <div class="atLegend">
        <button type="button" class="atHere" title="Show my location"></button>
        <span>${(distance/1000).toFixed(1)} km walk</span>
      </div>
    </div>
    <div class="atIndex">
      <div class="atTown">${town}</div>
      <button class="atFollow" type="button" title="Walk automatically from Hagia Sophia to the harbour. Use WASD to take over.">Follow route <span aria-hidden="true">→</span></button>
      <div class="atStops"></div>
    </div>
  </div>`
  const stops=cityPlaces.map(([name],i)=>{
    const button=document.createElement('button')
    button.type='button'
    button.setAttribute('aria-label','Visit '+name)
    button.title=(i===0?'Hagia Sophia · ':year===2026&&label(i,year)!==name?label(i,year)+' · ':'')+name
    button.innerHTML=`<span>${i+1}</span>${label(i,year)}`
    button.onclick=()=>jump(cityPlaces[i])
    return button
  })
  const index=plan.querySelector('.atStops')
  for(const [name,ids] of groups){
    const group=document.createElement('div')
    group.className='atGroup'
    group.innerHTML='<div>'+name+'</div>'
    for(const i of ids)group.appendChild(stops[i])
    index.appendChild(group)
  }
  plan.querySelector('.atFollow').onclick=()=>jump(cityPlaces[0],true)
  const paper=plan.querySelector('.atPaper'),here=plan.querySelector('.atHere')
  const modes=plan.querySelectorAll('.atModes button')
  paper.onclick=e=>{
    const marker=e.target.closest('[data-visit]')
    if(marker)stops[Number(marker.dataset.visit)].click()
  }
  function show(i){
    modes.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)))
    const visible=chart(i,point,p,bounds,year,paper)
    here.textContent=visible?'You · '+where:'Locate me · '+where
  }
  modes.forEach((b,n)=>b.onclick=()=>show(n))
  here.onclick=()=>show(2)
  show(1)
  return stops
}
