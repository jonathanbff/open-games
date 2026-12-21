import {cityPlaces,limits} from './district.js'
// East (liturgical) up. Work from this era's actual collision footprints.
export function drawCity(plan,point,p,bounds,year,jump){
 const town=year===2026?'Istanbul':'Constantinople'
 const [x0,x1,z0,z1]=limits
 const X=x=>Math.round(430+2.18*x),Z=z=>Math.round(341+2.18*z)
 const lines=[]
 for(const {x,z,w,d,c,s} of bounds||[]){
   if(x<x0||x>x1||z<z0||z>z1||w+d<.8)continue
   lines.push('<rect transform="translate('+X(x)+' '+Z(z)+') rotate('+(-Math.atan2(s,c)*180/Math.PI)+')" x="'+(-2.18*w)+'" y="'+(-2.18*d)+'" width="'+(4.36*w)+'" height="'+(4.36*d)+'"/>')
 }
 plan.innerHTML='<svg viewBox="0 0 1330 866" xmlns="http://www.w3.org/2000/svg" aria-label="Walkable district in '+town+'">'+
   '<rect width="1330" height="866" fill="#f5efdf"/><rect x="70" y="62" width="808" height="748" fill="#ede4d0" stroke="#b4976a" stroke-width="2"/>'+
   '<clipPath id="range"><rect x="71" y="63" width="806" height="746"/></clipPath><g clip-path="url(#range)" fill="#a29580" stroke="#87775e" stroke-width="1">'+lines.join('')+'</g>'+
   '<g fill="#35281d" font-family="Georgia,serif"><text x="924" y="110" font-size="44">'+town+'</text><text x="924" y="154" fill="#845531" font-size="22">The district of Hagia Sophia</text>'+
   '<path d="M924 181h355M924 637h355" stroke="#b79767"/><text x="924" y="692" font-size="23">Walk through the west gate</text><text x="924" y="724" font-size="23">to reach the nave.</text>'+
   '<text x="924" y="794" font-size="19" fill="#845531">Interpretive plan  ·  East at top</text></g>'+
   '<path d="M430 606V382" stroke="#a3341f" stroke-width="4" stroke-dasharray="9 6" fill="none"/><path d="M430 375l-9 14h18Z" fill="#a3341f"/>'+
   '<g fill="none" stroke="#fdf6e8" stroke-width="3"><circle cx="430" cy="341" r="34"/><path d="M396 307h68v68h-68zM396 307a34 34 0 0 1 68 0M396 375a34 34 0 0 0 68 0"/></g></svg>'
 const svg=plan.querySelector('svg')
 const stops=cityPlaces.map(([name,x,,z],i)=>{
   const g=document.createElementNS(svg.namespaceURI,'g'),row=236+i*68
   g.setAttribute('class','destination')
   g.setAttribute('role','button');g.setAttribute('tabindex','0')
   g.setAttribute('aria-label','Visit '+name)
   const pin=document.createElementNS(svg.namespaceURI,'g')
   pin.setAttribute('class','destination')
   pin.setAttribute('aria-hidden','true')
   pin.setAttribute('transform','translate('+X(x)+' '+Z(z)+')')
   pin.innerHTML='<title>'+name+'</title><circle r="21"/><text text-anchor="middle" y=".35em" style="font-size:21px">'+(i+1)+'</text>'
   pin.onclick=()=>jump(cityPlaces[i])
   svg.appendChild(pin)
   g.innerHTML='<title>'+name+'</title><rect x="910" y="'+(row-33)+'" width="392" height="64" fill="transparent"/>'+
     [[947,row]].map(([a,b])=>'<g transform="translate('+a+' '+b+')"><circle r="21"/><text text-anchor="middle" y=".35em" style="font-size:21px">'+(i+1)+'</text></g>').join('')+
     '<text x="987" y="'+(row+8)+'" style="fill:#372d1e;font:26px Georgia,serif">'+name+'</text>'
   g.onclick=()=>jump(cityPlaces[i])
   g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();g.onclick()}}
   svg.appendChild(g);return g
 })
 point.setAttribute('transform','translate('+X(p.x)+' '+Z(p.z)+') rotate('+(-p.yaw*180/Math.PI)+')')
 svg.appendChild(point)
 return stops
}
