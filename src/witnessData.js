import { sources } from './history.js'

// The diary is fiction. Each companion text is a modern, independently
// attributed reading. Stage numbers open the architectural model. Event
// IDs open a related moment in the city timeline, often centuries earlier.
export const leaves = [
  {
    id: '1453-icons',
    title: 'The first line',
    clue: 'Face the painted Virgin on the left as you enter the nave.',
    entry: 'The blow from outside shook a drop of ink onto my thumb. I begin with the Virgin’s hand. Even in this half-light I can see where she points.',
    document: 'The guiding hand',
    extract: 'The Virgin gestures towards Christ in an image type called the Hodegetria. An icon at the Hodegon Monastery inspired many copies. The panel you see here is imagined.',
    source: 'The Met · Icons and Iconoclasm',
    url: sources.iconType.url,
    stage: null, event: 'apse'
  },
  {
    id: '1453-refuge',
    title: 'Room for one more',
    clue: 'Stand between the first icons. Look up the nave towards the dome.',
    entry: 'A woman makes room for a stranger beside her. I had meant to draw the four great piers. I put the two women in first, to give the church its measure.',
    document: 'A crowd on two levels',
    extract: 'The historian Doukas describes people filling the church, galleries and courtyard after news of a breach. He was outside the city. His account cannot establish the details of a dawn service.',
    source: 'Doukas 39.18 · Philippides, pp. 723–24',
    url: sources.fall.url,
    stage: 1, event: 'conquest'
  },
  {
    id: '1453-stone',
    title: 'A circle of thread',
    clue: 'Cross to the right of the nave. Look down at the coloured disks.',
    entry: 'I pull a thread from my cuff and wind one end around the pen. With the other pinned beneath my nail, I can draw the great circle true.',
    document: 'A study of the pavement',
    extract: 'Silvia Pedone measures this square of inlaid stone at about 5.65 metres across. The smaller disks fit around a large central one. The inlay differs from the broad slabs of Justinian’s floor.',
    source: 'Silvia Pedone · The Marble Omphalos',
    url: sources.floors.url,
    stage: 0, event: null
  },
  {
    id: '1453-apse',
    title: 'Where the gold begins',
    clue: 'Approach the sanctuary screen. Look above the eastern windows.',
    entry: 'A little of the morning falls across the Child’s knee. I have no gold to lay down. I leave the page bare around him and let the light do it.',
    document: 'A sermon in 867',
    extract: 'Patriarch Photios preached about an image of the Virgin and Child in 867. Many scholars associate his sermon with this mosaic. The identification remains open to debate.',
    source: 'Smarthistory · The apse mosaic',
    url: sources.icons.url,
    stage: 4, event: 'east-fall'
  },
  {
    id: '1453-gallery',
    title: 'The turn in the stone',
    clue: 'In the entrance hall, face the nave. Go left to the foot of the ramp.',
    entry: 'At the turn I lose sight of the lamps. My palm finds a smooth place in the wall where a thousand other hands have taken the same bend.',
    document: 'Four ways up',
    extract: 'Spiral ramps once connected the four corners of the church to the galleries. These upper passages ran over the aisles and the inner entrance hall. The game models one ascent, at the northwest corner.',
    source: 'The Byzantine Legacy · Hagia Sophia',
    url: sources.fabric.url,
    stage: 2, event: 'piers'
  },
  {
    id: '1453-deesis',
    title: 'Three pairs of eyes',
    clue: 'Climb to the south gallery. Turn towards the three faces of the Deësis.',
    entry: 'The Virgin and the Baptist both look towards Christ. He looks at me. Twice I scrape away the line of his eyelid before I can bear to leave it.',
    document: 'The plea in the gallery',
    extract: 'In a Deësis, Mary and John the Baptist plead with Christ for humanity. The mosaic may belong to the return to Byzantine rule in 1261. Much of its lower half is lost.',
    source: 'Smarthistory · The Deësis',
    url: sources.deesis.url,
    stage: 5, event: 'recovery'
  },
  {
    id: '1453-donors',
    title: 'The folded gift',
    clue: 'At the east end of the south gallery, face the imperial portraits.',
    entry: 'I give the emperor his purse and the empress her document. My pen lingers over the fold. How far a little piece of writing can travel.',
    document: 'A portrait altered',
    extract: 'The mosaic shows Constantine IX and Zoe offering a purse and a probable deed of gift. An earlier version may have pictured her first husband, Romanos III. The artists also remade Zoe’s face.',
    source: 'Smarthistory · The donor portraits',
    url: sources.icons.url,
    stage: 5, event: null
  },
  {
    id: '1453-door',
    title: 'Below the book',
    clue: 'Return downstairs to the entrance hall. Look up over its tallest door.',
    entry: 'Above the door, Christ holds a book open. Below it the emperor bends so low that I must draw the crown almost level with his hands.',
    document: 'An unnamed emperor',
    extract: 'The mosaic above the Imperial Door dates to around 900. The ruler bows in a gesture of reverence called proskynesis. No inscription settles whether he is Leo VI or a more general image of imperial devotion.',
    source: 'Smarthistory · The Imperial Door',
    url: sources.icons.url,
    stage: 0, event: 'second-church'
  },
  {
    id: 'city-rider',
    title: 'A world in one hand',
    clue: 'South of the church, look up at the horseman above the Augustaion.',
    entry: 'As a boy I held my thumb against the sky to hide the little globe in the rider’s hand. I can still fit the whole world beneath that ink stain.',
    document: 'The bronze horseman',
    extract: 'Procopius describes Justinian facing east with a cross above the globe in his left hand. His right arm reaches out. The historian reads the statue as a claim to power over land and sea.',
    source: 'Procopius · Buildings I.2.10–12',
    url: sources.horse.url,
    stage: 3, event: 'dedication'
  },
  {
    id: 'city-market',
    title: 'The warm loaf',
    clue: 'Find the market west of the church. Face the awnings and clay jars.',
    entry: 'On the way home I used to carry a loaf inside my cloak. I remember the weight of it, and the smell of the wool when I took it out.',
    document: 'A traveller’s market',
    extract: 'The fifteenth-century traveller Pero Tafur describes bread, wine and shellfish for sale in squares outside Hagia Sophia. He recalls people eating at stone tables. His visit predates the siege.',
    source: 'Pero Tafur · Travels and Adventures',
    url: 'https://depts.washington.edu/silkroad/texts/tafur.html',
    stage: null, event: 'basilica-cistern'
  },
  {
    id: 'city-arena-walk',
    title: 'Faces in the crowd',
    clue: 'At the Hippodrome, study the carvings below the granite obelisk.',
    entry: 'I used to choose one face in the stone crowd and follow its gaze. Today I draw the smallest heads first. There is room enough for the emperor afterwards.',
    document: 'The carved spectators',
    extract: 'Theodosius I had the Egyptian obelisk raised in the Hippodrome in 390. Its marble base shows the imperial family watching the games. Other reliefs show racing and the labour of raising the shaft.',
    source: 'University of Chicago · The Hippodrome',
    url: sources.obeliskStudy.url,
    stage: 0, event: 'nika'
  },
  {
    id: 'city-forum-walk',
    title: 'A column in the fold',
    clue: 'Follow the Mese to Constantine’s forum. Look up the purple column.',
    entry: 'I remember the purple stone turning black in the rain. The column is too tall for one page. I open the book flat and carry it across the fold.',
    document: 'Manuel’s inscription',
    extract: 'A storm brought down the statue of Constantine. Manuel I replaced it with a cross. An inscription on the marble capital credits Manuel with renewing the weathered monument.',
    source: 'Columbia University · Column of Constantine',
    url: sources.columnSurvey.url,
    stage: null, event: 'constantine'
  },
  {
    id: 'city-shipwrecks',
    title: 'The old waterline',
    clue: 'Descend to the harbour of Theodosius. Look out over the old quay.',
    entry: 'My father showed me where the water once reached. I draw the shore as I knew it, then add a faint line farther inland for the shore he knew.',
    document: 'Timbers under the silt',
    extract: 'Excavators found 37 Byzantine shipwrecks in the former harbour at Yenikapı. Waterlogged sediment preserved hulls and even rope. The ships date from several centuries, long before 1453.',
    source: 'Institute of Nautical Archaeology · Yenikapı',
    url: sources.wrecks.url,
    stage: null, event: 'theodosius'
  },
  {
    id: 'city-across-horn',
    title: 'A steady mark',
    clue: 'On the Golden Horn, look across the masts towards Galata.',
    entry: 'When I crossed the Horn in a little boat, the masts slipped past one another. To keep my stomach still I fixed my eyes on the tower.',
    document: 'A tower across the inlet',
    extract: 'The Genoese built the stone tower of Galata in 1348. Fire, earthquakes and repairs changed its upper storeys. The roof in the distance is one possible reconstruction.',
    source: 'Galata Tower Museum · Visitor guide',
    url: sources.galataTower.url,
    stage: null, event: 'second-east-fall'
  },
  {
    id: 'city-water-road',
    title: 'Water overhead',
    clue: 'Stand below the Aqueduct of Valens. Look up at both tiers of arches.',
    entry: 'We used to count the arches as we walked. I always lost my place where the second row began. My pen has done the very same thing.',
    document: 'A channel through the hills',
    extract: 'The bridge was a small part of a much longer water supply. Engineers brought spring water from Thrace through roughly 250 kilometres of channels in the fourth century alone.',
    source: 'Martin Crapper · Water History',
    url: sources.waterHistory.url,
    stage: null, event: 'valens'
  },
  {
    id: 'city-outer-gate',
    title: 'The way home',
    clue: 'Cross the orchards at the western edge. Look through the land gate.',
    entry: 'Whenever I came home through the two walls, I watched for the first glimpse of the dome. I leave a space here for you to draw what you see.',
    document: 'Two lines of defence',
    extract: 'A moat, an outer wall and a taller inner wall guarded the western approach. A terrace separated the walls. The model combines features of several gates and leaves a passage open for the walk.',
    source: 'The Byzantine Legacy · Theodosian Walls',
    url: 'https://www.thebyzantinelegacy.com/theodosian-walls',
    stage: null, event: 'land-walls'
  }
]
