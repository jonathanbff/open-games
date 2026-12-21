// Original unaccompanied vocal study. Harmonic/formant synthesis, dry mono.
// Each vowel cross-fades independently of the fundamental during the melisma.
import {canticles,duration} from '../src/canticles.js'
import {execFileSync} from 'node:child_process'
import {rng} from '../src/model.js'
const sr=24000,pi=Math.PI,rnd=rng(31258)
const vowels={
 i:[277,2130,2870],e:[430,1830,2490],a:[700,1240,2510],
 o:[430,843,2640],u:[302,731,2160],m:[244,1030,2180],n:[250,1580,2600],l:[360,1320,2650]
}
const clip=n=>Math.max(0,Math.min(1,n))
// Each group sings in unison. The other group answers from across the nave.
// Not a transcription. Notes give scale degrees with flexible syllable lengths.
const north=new Float32Array(sr*duration),south=new Float32Array(sr*duration),prayer=new Float32Array(sr*22)
const scale=[-3.7,-1.6,0,1.98,3.66,5,7.02,8.66,10.03,12]
const [kyrie,hymn,praise,doxa]=canticles.map(t=>t.start)
const mercy='k/0/.09 i/0/.83 i/1/.21 i/2/.58 e/3/1.37 e/2/.32 l/2/.12 e/1/.69 e/2/.34 i/0/.92 s/0/.18 o/1/.54 o/0/1.48 n/0/.57/.57'
const reply='k/2/.09 i/2/.62 i/3/.52 i/4/1.1 e/5/.74 e/4/1.23 e/3/.21 l/2/.16 e/2/.59 i/1/1.18 i/2/.51 s/1/.13 o/0/1.77 n/0/.62/.54'
verse(kyrie,1,138.6,1,mercy,1)
verse(kyrie+8.8,0,138.6,1.04,reply,4)
verse(kyrie+20.1,1,138.6,1.33,mercy,3)
const holy='a/0/1.12 i/1/.33 i/2/.49 o/3/1.04 s/3/.14'
verse(hymn,0,130.8,1.03,holy+' o/2/.51 h/2/.12 e/3/.47 o/4/1.29 o/3/.41 o/2/1.49 s/2/.29',2)
verse(hymn+9.5,1,130.8,1.07,holy+' i/4/.68 s/4/.22 h/4/.14 i/5/1.17 i/4/.48 o/3/.86 o/2/1.23 s/2/.24',4)
verse(hymn+20.7,0,130.8,1.09,holy+' a/4/.47 h/4/.12 a/5/.66 a/6/.26 a/5/.65 a/4/1.22 o/3/.8 s/3/.14',2)
verse(hymn+31.3,1,130.8,1.13,'e/3/.98 l/3/.14 e/2/1.27 i/1/.84 s/1/.17 o/2/.73 n/2/.22/.4 i/1/.96 m/1/.29/.42 a/0/2.3 s/0/.3',4)
const alleluia='a/0/1.28 l/0/.18 i/2/.82 l/2/.17 u/3/.68 u/4/.24 u/3/.67 u/2/1.31 i/1/.74 a/2/.96 a/1/.48 a/0/1.89'
verse(praise,1,146.83,1,alleluia,2)
verse(praise+11,0,146.83,1.04,'a/2/1.07 l/2/.14 i/3/.87 l/3/.14 u/4/1.19 u/5/1.3 u/4/.74 u/3/.51 i/4/.48 a/2/1.67 a/1/.61 a/0/1.36',3)
verse(praise+23.3,1,146.83,1.315,alleluia,4)
verse(doxa,0,123.47,1.05,'o/0/.96 k/0/.05 s/0/.13 a/1/.71 a/2/.38 a/3/1.43 a/3/.71 i/4/.89 i/3/.68 i/2/1.24',1)
verse(doxa+8.73,1,123.47,1.09,'k/2/.09 e/2/.78 i/3/.48 o/4/1.25 o/5/.39 o/4/.63 k/3/.11 e/3/.74 a/2/.62 i/1/.47 o/2/1.52',2)
verse(doxa+18.9,0,123.47,1.01,'n/2/.24/.4 e/3/.81 e/4/.72 e/5/.51 e/6/1.38 e/5/.69 u/4/1.11 m/4/.24/.4 a/3/.98 i/2/2.1',4)
verse(doxa+30.7,1,123.47,1.11,'a/3/1.05 a/4/.54 a/3/1.15 a/2/.45 a/1/1.17 m/1/.33/.5 i/2/.72 i/1/.48 i/0/2.28 n/0/.56/.5',3)
for(let i=0;i<6;i++){
 let t=rnd()*2
 while(t<20){
   const phrase=Array.from({length:6+Math.floor(rnd()*6)},()=>[.108+rnd()*.211,rnd()*4-3,'aieounm'[Math.floor(rnd()*7)],.3+.55*rnd()])
   sing(prayer,t,phrase,98+i*17,.124,i,.238);t+=2.7+rnd()*3
 }
}
for(const [file,track] of [['chant',north],['response',south],['prayer',prayer]]){
 const max=track.reduce((a,b)=>Math.max(a,Math.abs(b)),0)
 for(let i=0;i<track.length;i++)track[i]*=.87/max*clip((track.length-i)/9600)*clip(i/2304)
 execFileSync('ffmpeg',['-v','error','-y','-f','f32le','-ar',String(sr),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','80k','public/'+file+'.mp3'],{input:Buffer.from(track.buffer)})
}

