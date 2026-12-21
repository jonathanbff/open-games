// The high studies use optical lifts above a walkable street position.
// Taking a step leaves the study and restores normal eye height.
function view(id,title,location,aliases,x,z,X,Y,Z,lens,lift=0){
 const yaw=Math.atan2(x-X,z-Z),pitch=Math.atan2(Y-1.65-lift,Math.hypot(x-X,z-Z))
 return [title,x,0,z,pitch,yaw,aliases,{id,location,lens,lift}]
}
export const details=[
 view('rider','Justinian on horseback','Augustaion','statue bronze emperor horse sculpture rider column',68,35,92,46.49,41,21,39.2),
 view('stalls','Market stalls','Cathedral quarter','merchants bread pottery textiles awnings market street',35.6,147.5,29.6,1.42,144.55,44),
 view('court','Obelisk reliefs','Hippodrome','Theodosius obelisk marble pedestal reliefs',420,199,420,3.59,205,55),
 view('serpents','Serpent Column','Hippodrome','bronze snakes Delphi tripod heads',458.7,210.6,456.25,6.52,205,34),
 view('homes','Houses of the quarter','North lane','windows homes dwellings residential street',-73,11,-82.85,4.67,18.8,54),
 view('porphyry','Column of Constantine','Forum of Constantine','forum monument porphyry stone cross capital',468,551,493,17.9,576,59),
 view('manuel','Manuel’s inscription','Forum of Constantine','lead Greek inscription capital marble repair Manuel epigram',487,570,493,32.65,576,31,30.69),
 view('offering','The granite summit','Hippodrome','pyramidion granite pharaoh relief offering Amun',420,194,420,23.47,205,31,21.86),
 view('arrival','At the western doors','Hagia Sophia','people residents families church entrance west doors',-.1,110.4,-.74,1.55,105.8,51)
]
export function framing(stop,aspect){
 const lens=stop?.[7]?.lens
 if(!lens)return 73
 return Math.min(87,Math.atan(Math.tan(lens*Math.PI/360)*Math.max(1,1/aspect))*360/Math.PI)
}
export function detailPage(plan,visit){
 const grid=document.createElement('div')
 grid.className='detailsGrid'
 const buttons=details.map((item,i)=>{
   const [title,,,,,,,{id,location}]=item
   const button=document.createElement('button'),img=new Image()
   const file='art/detail-'+id+'.jpg'
   img.src=window.dawnFiles?.[file]??'./'+file;img.alt=''
   button.innerHTML='<span><small>'+location+'</small><strong>'+title+'</strong></span><kbd>'+(i+1)+'</kbd>'
   button.prepend(img)
   button.onclick=()=>visit(item)
   grid.appendChild(button)
   return button
 })
 plan.replaceChildren(grid)
 return buttons
}

