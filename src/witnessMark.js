// An ornamental printer’s mark for the title and colophon, independent of
// the visitor's illustrations. All dimensions are local to this vignette.
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const windows=(x,y,n,dx,h,w)=>repeat(n,i=>
  '<path d="M'+(x+i*dx)+' '+y+'v-'+h+'a'+w+' '+w+' 0 0 1 '+(2*w)+' 0v'+h+'z"/>')
const domes=repeat(2,i=>`<g transform="translate(225) scale(${i?-1:1} 1)">
 <path d="M48 68Q98 62 110 100l6 1v4H65 M67 71Q90 74 99 100M78 74q11 4 13 26M64 100h47v19H68"/>
 <g fill="#9b6835">${windows(68,115,6,7,7,1.5)}</g>
 <path d="M64 119h58l13 9H68m9 0v29m46-28v28M66 77l3-14V49l-8-5-8 5v10l3 3v94h12V77m-13-24h13M52 67h13m-11 31h14m-9-30v28m5 7v51"/>
 <path d="M61 49v-9m-4 4h8m14 88h44m-46 15h46M73 151h53m6-19v24h-4v-25"/>
 <g fill="#83562e">${windows(80,144,6,7,5,1.5)}${windows(82,156,5,8,2,1.7)}</g>
 <path d="M133 142h32l12 8h-43m35 0v5m-30-5v6m6-6v6m6-6v6m6-6v6 M8 62Q10 39 0 23Q28 35 27 61M43 60Q37 33 0 23 M52 60Q50 35 0 23"/>
</g>`)
export const witnessMark=`<svg class="ws-mark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 178" aria-hidden="true" fill="none" stroke="#764421" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
 <path stroke="#9e3823" stroke-width="2.7" d="M225 22V3m-6 6h12"/>
 <path d="M170 63Q175 27 225 22Q275 26 280 63zm-4 2h118m-117 13h115m-113 3h112m-111 75V80h110v76"/>
 ${domes}
 <g fill="#87502b">${windows(171,75,18,6.15,5,1.45)}${windows(187,121,7,12,10,3.1)}${windows(200,103,5,11.5,6,2.35)}</g>
 <path d="M175 154v-31c0-57 100-57 100 0v31m-95 1v-31c0-53 90-53 90 0v31m-89-30h88m-87 5h87m-86 11h86m-85-36h81"/>
 <g fill="#976233">${windows(183,139,10,8.6,3,2.2)}${windows(183,155,10,8.6,6.4,2.2)}</g>
 <path stroke-width="2" d="M25 157h402M97 161h249"/>
 <path opacity=".67" d="M45 151h11m-47 8h8m18 4h51m49 3h181m-146 4h125m55-7h52m-34-3h42M103 53h55M74 60h72M80 48h32m-28 64h49m176-30h71m-58-6h71m-96-30h27m-1 69h50m-28 4h37"/>
 <path d="M88 86q6-2 12 3q1-5 8-7m16-14q4-1 7 2q2-4 6-4m199-28q6-2 11 3q4-6 10-6m-8 23q3-2 7 2q1-3 5-4"/>
</svg>`
