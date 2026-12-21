// References belong to individual chapters. Keep stable source keys in the notes.
import {monuments} from './peninsula.js'
export const sources = {
  hipSurvey: {title:"The Byzantine Legacy · Hippodrome", url:'https://www.thebyzantinelegacy.com/hippodrome'},
  obeliskStudy: {title:"University of Chicago · The obelisk base", url:'https://penelope.uchicago.edu/encyclopaedia_romana/circusmaximus/hippodrome.html'},
  circleStudy: {title:"Pelin Yoncacı Arslan · Reconstructing the Forum", url:'https://jfa.arch.metu.edu.tr/uploads/docs/sayilar/sayi-33-1/121-145.pdf#page=2'},
  columnSurvey: {title:"Columbia University · Column of Constantine", url:'https://mcid.mcah.columbia.edu/istanbul-documentation-project/column-constantine'},
  wrecks: {title:"Institute of Nautical Archaeology · Yenikapı", url:'https://nauticalarch.org/projects/yenikapi-byzantine-shipwrecks-project/'},
  hullsStudy: {title:"Pulak, Ingram and Jones · Eight Byzantine shipwrecks", url:'https://nauticalarch.org/wp-content/uploads/2015/08/ijna12083.pdf'},
  galataTower: {title:"Turkish Ministry of Culture and Tourism · Galata Tower", url:'https://muze.gov.tr/s3/MysFileLibrary/566f7fe8-c812-421d-9baa-86e7bb228337.pdf#page=2'},
  peninsulaMap: {title:"APAN Archive · Byzantine Constantinople", url:'https://archive.apan.gr/en/data/accompanying-item/14833'},
  waterHistory: {title:"Martin Crapper · Modelling the long-distance water supply", url:'https://link.springer.com/article/10.1007/s12685-020-00254-4'},
  arches: {title:"The Byzantine Legacy · Aqueduct of Valens", url:'https://www.thebyzantinelegacy.com/valens-aqueduct'},
  wallSurvey: {title:"Koç University · City Walls of Istanbul", url:'https://istanbulsurlari.ku.edu.tr/en/'},
  istanbulHeritage: {title:"UNESCO · Historic Areas of Istanbul", url:'https://whc.unesco.org/en/list/356'},
  atriumStudy: {title:'Lethaby and Swainson · The Church of Sancta Sophia', url:'https://www.gutenberg.org/files/66302/66302-h/66302-h.htm'},
  thresholdStudy: {title:'Middle East Technical University · The atrium and doors', url:'https://etd.lib.metu.edu.tr/upload/12624167/index.pdf#page=64'},
  senate: {title:'Procopius · Buildings I.10, the Senate and Chalke', url:'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Procopius/Buildings/1C%2A.html'},
  horse: {title:'Procopius · Buildings I.2, the bronze rider', url:'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Procopius/Buildings/1B%2A.html'},
  bronzeHorse: {title:'Elena Boeck · Chronology of the bronze horseman', url:'https://assets.cambridge.org/97811071/97275/frontmatter/9781107197275_frontmatter.pdf#page=25'},
  milion: {title:'Byzantium 1200 · A reconstruction of the Milion', url:'https://byzantium1200.com/milion.html'},
  marker: {title:'Middle East Technical University · Site inventory', url:'https://etd.lib.metu.edu.tr/upload/12624985/index.pdf#page=307'},
  houses: {title:'Exploring Byzantium · Domestic architecture', url:'https://exploringbyzantium.gr/EKBMM/Page?id=36&lang=en&level=1&name=ypomeleti&sub=530&template=accessible'},
  retail: {title:'Journal of Medieval History · Shops and commerce', url:'https://www.sciencedirect.com/science/article/pii/S0304418104000120'},
  street: {title:'ICONARP · Soğukçeşme Street', url:'https://iconarp.ktun.edu.tr/index.php/iconarp/article/download/291/197/1551'},
  park: {title:'Sultan Ahmet Park · Photographs of the fountain', url:'https://commons.wikimedia.org/wiki/Category:Fountain_in_Sultan_Ahmet_Park'},
  sultan: {title:'Archnet · Sultan Ahmed Mosque', url:'https://www.archnet.org/sites/2026'},
  ablution: {title:'Edinburgh University Press · Mahmud I and Hagia Sophia', url:'https://academic.oup.com/edinburgh-scholarship-online/book/58259/chapter-abstract/484248472'},
  archive0: {title:'Myrabella · Deësis · CC0', url:'https://commons.wikimedia.org/wiki/File:Deesis_mosaic_Hagia_Sophia.jpg'},
  archive1: {title:'Myrabella · Zoe and Constantine IX · CC0', url:'https://commons.wikimedia.org/wiki/File:Empress_Zoe_mosaic_Hagia_Sophia.jpg'},
  archive2: {title:'Myrabella · John II Komnenos and Irene · CC0', url:'https://commons.wikimedia.org/wiki/File:Comnenus_mosaics_Hagia_Sophia.jpg'},
  archive3: {title:'Myrabella · Imperial Door lunette · CC0', url:'https://commons.wikimedia.org/wiki/File:Hagia_Sophia_Imperial_Gate_mosaic.jpg'},
  met: {
    title: 'The Metropolitan Museum of Art · Hagia Sophia, 532–37',
    url: 'https://www.metmuseum.org/essays/hagia-sophia-532-37'
  },
  fabric: {
    title: 'The Byzantine Legacy · Hagia Sophia, plans and sections',
    url: 'https://www.thebyzantinelegacy.com/hagia-sophia'
  },
  structure: {
    title: 'Building and Environment · Structural history and earthquake damage',
    url: 'https://www.sciencedirect.com/science/article/pii/S0360132306000758'
  },
  first: {
    title: 'Soil Dynamics and Earthquake Engineering · The first dome, 537–558',
    url: 'https://www.sciencedirect.com/science/article/pii/S0267726108001280'
  },
  procopius: {
    title: 'Procopius · Buildings I.1, especially §§29–30, 41–49 and 64–65',
    url: 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Procopius/Buildings/1A%2A.html'
  },
  early: {
    title: 'Smarthistory · Hagia Sophia, its carved capitals and early decoration',
    url: 'https://smarthistory.org/hagia-sophia-istanbul/'
  },
  vaults: {
    title: 'Robert Ousterhout · Innovative architecture in the age of Justinian',
    url: 'https://smarthistory.org/innovative-architecture-in-the-age-of-justinian/'
  },
  pulpits: {
    title: 'Lethaby and Swainson · Paul and Clavijo on the ambo, pp. 53–61',
    url: 'https://www.gutenberg.org/cache/epub/66302/pg66302-images.html#Page_53'
  },
  sack: {
    title: 'Niketas Choniates · The sack of Constantinople in 1204',
    url: 'https://sourcebooks.web.fordham.edu/source/choniates1.asp'
  },
  herbst: {
    title: 'Matthew Herbst · Hagia Sophia through the centuries',
    url: 'https://journals.gmu.edu/whc/article/download/3725/2117'
  },
  paul: {
    title: 'Paul the Silentiary · A description of Hagia Sophia, 563',
    url: 'https://projects.mcah.columbia.edu/medieval-architecture/htm/or/ma_or_gloss_essay_paul.htm'
  },
  arch: {
    title: 'Archnet · The building and its Ottoman additions',
    url: 'https://www.archnet.org/sites/1989'
  },
  union: {
    title: 'The Cambridge History of Christianity · Byzantium and the West',
    url: 'https://www.cambridge.org/core/books/abs/cambridge-history-of-christianity/byzantium-and-the-west-12041453/61EC148D9529B41C1F7B6BAC2C8B04C1'
  },
  fall: {
    title: 'Marios Philippides · Tears of the Great Church, pp. 720–25',
    url: 'https://www.academia.edu/54883641/Tears_of_the_Great_Church_The_Lamentation_of_Santa_Sophia'
  },
  capture: {
    title: 'Ebru Boyar and Kate Fleet · A Social History of Ottoman Istanbul, p. 10',
    url: 'https://assets.cambridge.org/97805211/36235/excerpt/9780521136235_excerpt.pdf#page=10'
  },
  witnesses: {
    title: 'Philippides and Hanak · The siege and its sources',
    url: 'https://api.pageplace.de/preview/DT0400.9781317016090_A29962533/preview-9781317016090_A29962533.pdf#page=71'
  },
  icons: {
    title: 'Smarthistory · Middle Byzantine mosaics in Hagia Sophia',
    url: 'https://smarthistory.org/middle-byzantine-mosaics-hagia-sophia/'
  },
  iconType: {
    title: 'The Metropolitan Museum of Art · Icons and Iconoclasm in Byzantium',
    url: 'https://www.metmuseum.org/essays/icons-and-iconoclasm-in-byzantium'
  },
  greekInvocation: {
    title: 'Pemptousia · The short Greek invocation',
    url: 'https://www.pemptousia.gr/vivliothiki/liamis_theoliptos_book/files/basic-html/page2.html'
  },
  fingers: {
    title: 'Transfiguration Greek Orthodox Church · The sign of the cross',
    url: 'https://www.tgoc.ut.goarch.org/etiquette.htm'
  },
  hesychasm: {
    title: 'Orthodox Church in America · Gregory Palamas and the Jesus Prayer',
    url: 'https://www.oca.org/orthodoxy/the-orthodox-faith/church-history/fourteenth-century/saint-gregory-palamas'
  },
  gesture: {
    title: 'Holy Trinity Greek Orthodox Church · The sign of the cross and icons',
    url: 'https://holytrinity.ia.goarch.org/visitorinfo/an-orthodox-faq'
  },
  screens: {
    title: 'Templon · Sanctuary screens in the Orthodox Church, p. 56',
    url: 'https://velimezisicons.gr/wp-content/uploads/2021/01/TEMPLON_book_low.pdf#page=56'
  },
  deesis: {
    title: 'Smarthistory · The Deësis mosaic in the south gallery',
    url: 'https://smarthistory.org/deesis-christ-with-the-virgin-mary-and-john-the-baptist-hagia-sophia-istanbul/'
  },
  floors: {
    title: 'Silvia Pedone · The marble Omphalos of Saint Sophia',
    url: 'https://iris.uniroma1.it/handle/11573/542624'
  },
  inlay: {
    title: 'Naomi Pitamber · Replacing Byzantium, pp. 130–31',
    url: 'https://escholarship.org/content/qt973684fr/qt973684fr_noSplash_fb3019ac643698cedb085bb42692eb27.pdf#page=159'
  },
  bands: {
    title: 'George Majeska · The green marble bands on the floor',
    url: 'https://www.jstor.org/stable/1291426'
  },
  pavement: {
    title: 'UNESCO · The Omphalos pavement, 2020 mission, p. 10',
    url: 'https://whc.unesco.org/document/188386#page=10'
  },
  light: {
    title: 'Nadine Schibille · Light and the orientation of Hagia Sophia',
    url: 'https://sonar.rero.ch/documents/318840/files/Manipolare_la_luce.pdf#page=34'
  },
  voice: {
    title: 'Cappella Romana · Chant in the traditions of Constantinople',
    url: 'https://cappellaromana.org/pentecost-from-the-traditions-of-constantinople-program-notes/'
  },
  chant: {
    title: 'UNESCO · Byzantine chant',
    url: 'https://ich.unesco.org/en/RL/byzantine-chant-01508'
  },
  acoustics: {
    title: 'Stanford University · Reconstructing the sound of the Great Church',
    url: 'https://art.stanford.edu/news/california-sounds-new-years-day-music-hasnt-been-heard-500-years'
  },
  rite: {
    title: 'Orthodox Church in America · The Divine Liturgy today',
    url: 'https://www.oca.org/cdn/PDFs/evangelization/pamphlets/divine-liturgy-bw.pdf#page=2'
  },
  museum: {
    title: 'Turkish Ministry of Culture and Tourism · The museum opening',
    url: 'https://www.ktb.gov.tr/EN-113776/ayasofya-hagia-sophia.html'
  },
  hawkins: {
    title: 'Dumbarton Oaks · Ernest Hawkins and the mosaic restorations',
    url: 'https://museum.doaks.org/artist-maker/info/1305'
  },
  unesco: {
    title: 'UNESCO · Historic Areas of Istanbul',
    url: 'https://whc.unesco.org/en/list/356'
  },
  status: {
    title: 'UNESCO · Change of status in 2020',
    url: 'https://whc.unesco.org/en/news/2197'
  },
  medallions: {
    title: 'Emily Neumeier · The calligraphic arts, fig. 3.2 and pp. 98–124',
    url: 'https://academic.oup.com/edinburgh-scholarship-online/book/58259/chapter-abstract/484248855'
  },
  lettering: {
    title: 'Ahmed Zahid Çelebi · The roundels in photographs and engravings (Turkish)',
    url: 'https://dergipark.org.tr/en/download/article-file/1512328#page=11'
  },
  loge: {
    title: 'TDV İslâm Ansiklopedisi · The sultan’s lodge (Turkish)',
    url: 'https://islamansiklopedisi.org.tr/mahfil'
  },
  mosque: {
    title: 'World Heritage Centre and ICOMOS · Istanbul mission, June 2024, pp. 35–36',
    url: 'https://whc.unesco.org/document/220840#page=36'
  },
  seraph: {
    title: 'UNESCO · The face in the northeast pendentive, 2021 mission, p. 7',
    url: 'https://whc.unesco.org/document/188387#page=7'
  },
  care: {
    title: 'Turkish Ministry of Culture and Tourism · Conservation works (Turkish)',
    url: 'https://engelsiz.ktb.gov.tr/TR-448358/ayasofyada-cumhuriyet-tarihinin-en-kapsamli-restorasyonu.html'
  }
}

// The middle construction stages share a date range. We have no reliable dates
// for an individual arch or work platform, and the sequence is illustrative.
export const eras = [
  {
    year: '532', title: 'The third church',
    body: 'Two churches had already stood on this site. The first opened in 360 and burned in 404. Its successor, dedicated in 415, fell to fire during the Nika revolt of 532. Justinian commissioned a new cathedral almost immediately. The model begins with its footprint. Remains of the earlier entrance still lie west of the building.',
    sources: ['met','fabric']
  },
  {
    year: '532–537', title: 'Four great piers',
    body: 'Anthemios of Tralles and Isidore of Miletus set out four massive piers around a central square. Trace their positions against the slender columns that divide the nave from the side aisles. Those columns carry arcades and galleries. The main dome relies on the much heavier piers. This stage isolates their arrangement during construction.',
    sources: ['fabric','paul']
  },
  {
    year: '532–537', title: 'From square to circle',
    body: 'Four arches span the piers. Between them, curved triangles of masonry called pendentives form a circular seat for the dome. Half-domes stretch the church east and west, each opening onto smaller curved spaces. These construction stages explain how the parts fit together. The order in which the builders closed individual vaults remains uncertain.',
    sources: ['arch','fabric']
  },
  {
    year: '537', title: 'The first dome',
    body: 'The cathedral opened on 27 December 537, less than six years after the fire. Worshippers approached from a colonnaded courtyard on the west. Inside, colored marbles met gold vaults. The first dome probably rose about six metres less than its successor. Its exact curve remains a matter of debate, so this silhouette shows one possible solution.',
    sources: ['met','first','fabric','procopius','vaults']
  },
  {
    year: '562', title: 'A higher crown',
    body: 'Damage from earthquakes in 557 preceded a partial collapse in 558. Isidore the Younger, a nephew of the original architect, directed the reconstruction. Workers rebuilt the dome with a higher profile and altered its supports. The church reopened in 562. Soon afterwards the poet Paul the Silentiary described its gold vaults and the lamps that hung beneath them.',
    sources: ['first','structure','fabric','paul']
  },
  {
    year: '1453', title: 'A cathedral repaired',
    body: 'The western arch and part of the dome fell in 989. The Armenian architect Trdat helped rebuild them. Latin clergy took over the cathedral after the sack of 1204. Byzantine worship returned in 1261. Another collapse damaged the east in 1346. By May 1453, centuries of building and repair had given the Great Church its late Byzantine form.',
    sources: ['structure','herbst','fabric','sack']
  },
  {
    year: 'c. 1600', title: 'The Ottoman mosque',
    body: 'After the conquest of Constantinople on 29 May 1453, Mehmed II converted Hagia Sophia into a mosque. A prayer niche marked the direction of Mecca. Minarets rose in stages. In the sixteenth century, the architect Sinan strengthened the building and designed the tomb of Selim II. The familiar skyline took generations to form.',
    sources: ['arch','herbst','met']
  },
  {
    year: 'Today', title: 'A living monument',
    body: 'The Fossati brothers restored the mosque in 1847–49. Hagia Sophia opened as a museum in 1935 and returned to use as a mosque in 2020. It forms part of the Historic Areas of Istanbul, inscribed on the World Heritage List in 1985. The model shows the permanent building in simplified form. Conservation continues on the dome and minarets.',
    sources: ['arch','museum','unesco','status','mosque','care']
  }
]

// An outdoor place holds its complete camera pose. An indoor place indexes the walkable stops in places.js, starting at zero. era is the
// interior to visit. year describes the subject, which can predate that view.
export const entries = [
  {
    id: 'refuge', era: 1453, place: 1, year: '29 May 1453', title: 'People at the doors',
    body: `What brought people to the Great Church that morning? The Greek historian Doukas describes news of a breach reaching the inhabitants of Constantinople. People sought shelter in Hagia Sophia. In his telling the crowd filled the nave, galleries and courtyard. They shut the doors and waited, some hoping that divine intervention would save the city. Many of those inside were taken captive when the church fell.

Doukas wrote after the event and was outside the city during the siege. His account gives us the places people occupied and something of their hopes. It cannot tell us who stood beside a particular column or how many had arrived at first light. The families and their movements in the imagined scene are inventions.`,
    sources: ['fall','witnesses','capture']
  },
  {
    id: 'service', era: 1453, place: 3, year: '28–29 May 1453', title: 'Was there a last service?',
    body: `On 12 December 1452, clergy proclaimed the union of the Greek and Latin churches in Hagia Sophia. Many people in Constantinople opposed union with Rome. Doukas reports that some worshippers subsequently avoided their cathedral.

Leonard of Chios, a Latin archbishop who lived through the siege, describes a final gathering before the city fell. His account inspired the familiar story of an emperor attending a last service with Greeks and Latins. Historian Marios Philippides questions that narrative, arguing that later retellings depend on Leonard. Doukas describes people seeking sanctuary without mentioning a service then.

The evidence cannot establish a Divine Liturgy at dawn. The imagined gathering here draws on Byzantine forms of prayer without claiming to recover the order of that morning.`,
    sources: ['union','fall']
  },
  {
    id: 'door', era: 1453, place: 0, year: 'c. 900', title: 'The emperor who bows',
    body: `Stand back in the inner narthex, the entrance hall, and look above the tallest of the nine doorways. Christ sits on a throne. On one side a crowned figure bends low, arms extended. Two smaller portraits flank Christ, traditionally identified as the Virgin and an archangel.

The emperor has no identifying inscription. One interpretation connects him to Leo VI and the controversy over his fourth marriage. Another reads the figure as an image of imperial humility that could stand for many rulers.

The Byzantine Book of Ceremonies describes emperors making a deep gesture of reverence at this threshold. For a ruler on his way into church, the image overhead offered a model for what his own body was about to do.`,
    sources: ['archive3','icons','arch']
  },
  {
    id: 'dome', era: 1453, place: 2, year: '562–1453', title: 'The ring of light',
    body: `From the center of the nave, trace a rib of the dome down to one of the forty window bays. Light enters just where the roof seems to need the most support. Follow the masonry between the windows downward and four curved triangles appear. These pendentives carry the eye from the round dome to the square formed by four great arches.

The model uses a span of 31.87 metres and a height of 55.60 metres above the floor. Rebuilding and deformation have left the real dome less regular than this ideal circle.

Byzantine accounts and later descriptions associate Christ Pantokrator, Christ as ruler of all, with the dome. The exact appearance of that lost image remains uncertain.`,
    sources: ['fabric','structure','arch']
  },
  {
    id: 'apse', era: 1453, place: 3, year: 'c. 867', title: 'The Virgin and Child',
    body: `Look above the windows at the eastern end of the nave. The Virgin sits on a throne in a field of gold, holding Christ on her lap. The curved surface gives both figures a commanding place above the sanctuary.

The patriarch Photios preached on an image of the Virgin and Child in 867. Scholars connect that sermon with this mosaic. An inscription around the apse celebrated the return of sacred images after Byzantine Iconoclasm, the long dispute over whether such images belonged in worship.

The inscription makes a claim about restoration. Historians still ask whether a comparable figure ever occupied this particular surface before the controversy. Even a public declaration in mosaic needs to be read in context.`,
    sources: ['icons','herbst']
  },
  {
    id: 'stone', era: 1453, place: 4, year: 'Byzantine period', title: 'A pattern underfoot',
    body: `On the southeast side of the nave a square of multicolored stone interrupts the broad pale slabs. The Omphalion, also called the Omphalos, measures about 5.65 metres on each side. A large disk anchors the design. Smaller circles of different sizes fit around it, with intricate geometric work in the gaps. Craftspeople cut stone into shapes to make the pattern, a technique called opus sectile.

Look across the nave for four long bands of green marble. Scholars have related these lines to the movement and stopping places of processions. On the actual pavement the square interrupts the course of one band, a clue that the inlay came later. Its precise date remains uncertain.

The model approximates the spacing, colors and individual cuts of the pavement.`,
    sources: ['floors','pavement','bands','inlay']
  },
  {
    id: 'sanctuary', era: 1453, place: 3, year: '563–1453', title: 'Beyond the sanctuary screen',
    body: `The Byzantine Divine Liturgy centers on the Eucharist, the offering of bread and wine and the receiving of communion. The clergy served at an altar in the eastern sanctuary. A barrier marked the boundary between that space and the congregation.

In 563 the poet Paul the Silentiary described a screen with twelve silver-clad columns and three doors. He also described a canopy above the altar and images of Christ, angels, prophets, apostles and the Virgin. His poem lets us picture the church in Justinian’s time.

Nearly nine centuries separate Paul from the siege. The screen, individual icons and vestments in the imagined service offer one possible arrangement. Their exact appearance and placement in May 1453 remain unknown.`,
    sources: ['paul','screens','rite','herbst']
  },
  {
    id: 'gallery', era: 1453, place: 5, year: 'Sixth century onward', title: 'The route upstairs',
    body: `Turn left when facing the Imperial Door and follow the narthex toward the northwest corner. The ramp there offers a gradual ascent to the west gallery. The building originally had four corner ramps. The model condenses the climb into one winding route with an estimated slope.

Above the entrance hall, turn toward the apse. From here the lower arcades disappear behind the balustrade and the canopy of the dome comes into view. Continue along the south gallery to reach the imperial portraits.

Ceremonial use once shaped who could go where. Parts of the south gallery had close connections to the imperial court. The freedom to wander between all these places is a privilege of this reconstruction.`,
    sources: ['fabric','arch','icons']
  },
  {
    id: 'deesis', era: 1453, place: 7, year: 'Often dated c. 1261', title: 'The Deësis',
    body: `In the south gallery, the Virgin and John the Baptist turn toward Christ from either side. The Greek word Deësis means a plea. The two figures ask Christ for mercy on behalf of humanity. Their bowed heads direct attention inward. Christ faces the person looking at the image.

Notice how changes of color around the eyes and cheeks give weight to the faces. The mosaicists worked with small pieces of glass and stone called tesserae. From several steps away, individual pieces merge into delicate transitions between light and shadow.

Many scholars associate this mosaic with the Byzantine recovery of Constantinople in 1261. Its precise date remains open. Much of the lower portion is lost. Select view 8 and switch to Today for a photographic record of what survives. The 1453 painting imagines more of the figures intact.`,
    sources: ['archive0','deesis','herbst','hawkins']
  },
  {
    id: 'donors', era: 1453, place: 8, year: '11th–12th centuries', title: 'The imperial gifts',
    body: `Two imperial couples appear at the eastern end of the south gallery. In one panel, Constantine IX and Zoe offer a purse and a document to Christ. Look at the place occupied by the emperor. Scholars think an earlier version showed Romanos III, Zoe’s first husband. Mosaicists changed the portrait and inscription after her marriage to Constantine.

In the second panel, John II Komnenos and Irene stand beside the Virgin and Child. The repeated gifts show how rulers wished their support of the church to be remembered.

The 1453 paintings follow the surviving compositions. Their faces and inscriptions are modern reconstructions. From view 9, switch to Today for photographs of the surviving panels, including their losses.`,
    sources: ['archive1','archive2','icons','hawkins']
  },
  {
    id: 'light', era: 1453, place: 6, year: 'Light and orientation', title: 'Where dawn enters',
    body: `On a church plan, the apse is often described as east. Here the building’s axis points about 33.5 degrees south of geographical east. In late spring the sun rises north of east. Looking toward the sanctuary, expect the first direct light to come from the left.

The church also had its own night lighting. Paul the Silentiary describes chains, pierced disks holding glass vessels, and individual oil lamps hanging at different heights beside the aisles. The gold above them would have caught points of light as people moved.

The model lets you compare daylight with the warmth of lamps. Weather, glazing, fuel supplies and the position of each flame on the last morning are unknown.`,
    sources: ['light','paul','fabric']
  },
  {
    id: 'chant', era: 1453, place: 1, year: 'Music and acoustics', title: 'The space between voices',
    body: `Listen for a single line of chant and the voices answering it. The cathedral tradition of Constantinople included psalms introduced by a soloist and refrains sung by groups. Byzantine chant is fundamentally vocal. Several singers can follow one melody, drawing a syllable out over many notes.

Stanford researchers studied the long decay of sound inside Hagia Sophia. Under the conditions they measured, a sound could linger for roughly eleven seconds. A crowd, textiles and changes to the building would all affect what a listener heard.

The voices here are synthesized. The phrases suggest the sounds of prayer and their reverberation. They do not reproduce a complete Greek text, a surviving musical manuscript or a known performance in 1453.`,
    sources: ['voice','chant','acoustics']
  },
  {
    id: 'legacy', era: 2026, place: 6, year: '1453–today', title: 'A second direction of prayer',
    body: `After Mehmed II converted the church into a mosque, a mihrab marked the direction of prayer toward Mecca. Ottoman builders added minarets, buttresses, tombs and other buildings over centuries. Some Christian images remained visible for generations. The great calligraphic roundels familiar from modern photographs belong to the nineteenth-century restoration by the Fossati brothers.

In the twentieth century, conservators uncovered and studied Byzantine mosaics, including those in the south gallery. The museum opened in 1935. Since 2020 Hagia Sophia has again served as a mosque.

From the west gallery, look toward the apse. The sultan’s raised lodge on the left belongs to the Fossati work. The marble minbar on the right is a pulpit from which an imam can address the congregation.

High above the lodge, one of the six-winged figures beneath the dome looks out across the hall. A 2021 UNESCO mission recorded the restored face visible on this northeast pendentive.`,
    sources: ['arch','loge','herbst','hawkins','museum','status','seraph']
  },
  {
    id: 'icons', era: 1453, place: 1, year: 'An imagined arrangement', title: 'Four painted icons',
    body: `The first pair of small shrines faces people entering the nave. On the left, the Virgin gestures toward her child. This image type, the Hodegetria, takes its name from an icon once kept at the Hodegon Monastery in Constantinople. Opposite her, Christ blesses the viewer and holds a closed Gospel book.

For a Byzantine worshipper, an icon could address a deeply personal need. Someone seeking healing could direct a prayer to the figure represented.

Closer to the sanctuary, Nicholas appears in the vestments of a bishop, and Gabriel carries a staff and an orb. The four panels are new images in the manner of late Byzantine painting. Their selection and the carved stands are proposals for this imagined service. No surviving inventory places these four objects at these spots that morning.

Press J to stand before the Virgin and Child. Press E to light a beeswax candle and pray, or Shift + E to pray directly. The placement of the candles and the gestures of this visitor are imagined. The Jesus Prayer addresses Christ. An icon helps focus that prayer. The practice of repeating this short invocation was known in Byzantium before 1453.

The hand follows a living Orthodox custom. Join the thumb and first two fingers of the right hand, touch the forehead and chest, then the right shoulder and the left. The voice uses modern Greek pronunciation of the traditional words. The voice, timing, bow and choice of prayer are interpretations. We have no record of an individual worshipper’s gestures at these stands.`,
    sources: ['iconType','screens','hesychasm','gesture','fingers','greekInvocation']
  },
  {
    id: 'firstdome', era: 537, place: 2, year: '537–558', title: 'A lower sky',
    body: `Look straight up. The golden roof Procopius saw lasted little more than twenty years. He describes daylight coming through closely spaced openings beneath it. To him the dome seemed to hang from heaven. He also tells us how hard it was to keep looking at any one part of the building. Every neighboring detail called for attention.

In May 558 part of the roof came down. Accounts of the rebuilding mention a rise of twenty Byzantine feet, a little over six metres. Translating that statement into the curve of a vanished dome has occupied historians and engineers for generations.

Compare this ceiling with the one in 1453. The lower crown follows one reading of the texts. The exact profile, the spacing of the original windows and the junction with the arches remain open questions.`,
    sources: ['procopius','first','vaults']
  },
  {
    id: 'gold', era: 537, place: 1, year: 'Justinian’s church · 537', title: 'Before the portraits',
    body: `Imagine entering the new cathedral on 27 December 537. The familiar Virgin and Child above the sanctuary is still more than three centuries away. Look instead at the way light moves from a dark recess in a carved capital to a smooth sheet of marble and then to the gold of a vault.

Sixth-century decoration survives in fragments. Crosses, leaves and geometric designs give us a vocabulary for filling the surfaces between them. The pattern of an entire lost vault is harder to recover. This view omits the later portraits and proposes a distribution of ornament.

The sanctuary had its own splendor. Procopius singled out the abundance of silver there. Paul later described sacred figures worked into its metal screen. Images could occupy objects as well as walls.`,
    sources: ['early','procopius','icons','paul']
  },
  {
    id: 'ambo', era: 537, place: 1, year: '537 and 563', title: 'Where the Gospel was read',
    body: `Near the middle of the nave a reader could climb above the heads of the congregation. The platform for reading scripture was called an ambo. The passage leading back toward the sanctuary was the solea. Together they gave the clergy a route through a crowded church.

The fall of masonry in 558 destroyed the earlier ambo. Our most detailed account concerns its replacement. Writing for the restored church, Paul the Silentiary describes a rounded platform a little east of center. One flight of stairs faced the doors and the other faced the sanctuary. Silver caught the light along the curved parapets.

The early interior borrows from that description. The exact outlines of the first ambo, its height and the colors of its stone are conjectural.`,
    sources: ['first','pulpits','paul']
  },
  {
    id: 'clavijo', era: 1453, place: 1, year: '1204–1453', title: 'The pulpit survived in words',
    body: `What might have stood under the dome in the last years of the empire? In his account of the sack of 1204, Niketas Choniates describes crusaders breaking up the altar and carrying off precious metal from the sanctuary screen and the ambo, the platform where the Gospel was read.

Two centuries later the Castilian envoy Ruy González de Clavijo visited Hagia Sophia. He describes a pulpit on four columns, with panels of differently colored stone. Above it he saw a cover resting on eight columns. He records that the Gospel was read there on feast days.

The optional furnishings in the 1453 view follow this later account. Clavijo visited in 1403. His words leave the dimensions, details of the canopy and condition of the pulpit fifty years later uncertain.`,
    sources: ['sack','pulpits','herbst']
  },
  {
    id: 'roundels', era: 2026, place: 1, year: '1847–1849', title: 'Eight names in gold',
    body: `Face the prayer niche. The two roundels flanking the apse bear the names of Allah on the right and Muhammad on the left. The four great piers carry the names of the first four caliphs. On the right are Abu Bakr and Uthman, on the left Umar and Ali. Turn toward the entrance to find the Prophet’s grandsons Hasan and Husayn.

Sultan Abdülmecid commissioned the restoration led by the Fossati brothers. The calligrapher Mustafa İzzet Efendi designed the lettering. Each roundel measures about seven and a half metres across. The artists stretched cloth over linden wood, colored it dark green and applied gold lettering.

On the original Husayn panel a small drop-shaped signature gives the year 1265 in the Islamic calendar, corresponding here to 1849.`,
    sources: ['medallions','lettering','arch']
  },
  {
    id: 'mosque', era: 2026, place: 4, year: '2020–today', title: 'A square of exposed marble',
    body: `Follow the edge of the turquoise wool carpet. Beside the prayer space it turns around a square of Byzantine stonework. This is the Omphalion. Both the 2020 and 2024 heritage missions recorded the pavement left open to view. The marble slabs around it continue under the carpet.

Look up toward the apse. During the June 2024 visit the inspectors found the entrance mosaics visible and the Virgin and Child behind movable vertical strips. The gap between the curtain and the wall still allowed a glimpse from the far end of the gallery.

This study shows the apse covered. It leaves out worshippers, visitor barriers and temporary conservation structures, including the steel platform installed high inside the mosque for work on the dome. The route through the model is freer than a visit on site.`,
    sources: ['pavement','mosque','care','status']
  },
  {
    id:'court', era:537, place:["Forecourt",0,0,70,0.14,0.88], year:'Sixth century', title:'Water before the doors',
    body:`Step into the open court and listen for falling water. The forecourt of the Byzantine church had a fountain where worshippers could wash. The outline of the lost atrium and the number of openings can be studied from descriptions, plans and the fabric of the west entrance.

The model places the fountain 4.7 metres to the side to keep the central walk open. Its bowls and water jets are an interpretation. The open gates let visitors cross all three periods freely, including the morning when the refugees are reported to have closed the doors.`,
    sources:["atriumStudy","thresholdStudy","fabric","fall"]
  },
  {
    id:'augustaion', era:537, place:["Augustaion",82,0,73,0.21,-0.21], year:'Justinian’s capital', title:'A square for the emperor',
    body:`Stand south of Hagia Sophia and look across the Augustaion. Procopius described the white columns of the Senate portico and the domed entrance to the imperial palace, the Chalke. He was looking back on the rebuilding of Constantinople. We cannot establish how much of this work was complete when the church opened.

One detail helps date this view. The famous horseman of Justinian went up around 543. In 537 we show a smaller porphyry column with an imagined statue of Helena. Its appearance and location remain uncertain. Switch to 1453 and look up.`,
    sources:["senate","horse","bronzeHorse"]
  },
  {
    id:'rider', era:1453, place:["Bronze rider",53,0,43,0.66,-1.5196], year:'c. 543–1453', title:'The emperor’s globe',
    body:`The mounted emperor above the square extends his right hand toward the east. Look for the globe in his left. It fell and was restored more than once, most recently around 1430–35. The bronze figure was still standing when the city fell.

The high base and raised foreleg follow the description by Procopius. The column’s height and the extent of surviving metal cladding are estimates. Its placement here lets you compare the two imperial monuments. Their foundations may have differed.`,
    sources:["horse","bronzeHorse"]
  },
  {
    id:'milestone', era:537, place:["Milion",85,0,119,0.38,0], year:'Byzantine roads', title:'Where journeys began',
    body:`Walk through the four arches of the Milion. This monument marked a point from which road distances were reckoned. Its roof and supports are a reconstruction based on descriptions.

We have kept a weathered form of the monument in 1453. Its survival to that date is uncertain. Today a fragment stands near Hagia Sophia. The model brings it closer to the park so that you can find it on the same walk.`,
    sources:["milion","marker"]
  },
  {
    id:'market', era:1453, place:["Market",37,0,148,0.09,1.72], year:'Across three eras', title:'Behind the shopfronts',
    body:`Compare the stone arcades in the early scene with the shuttered shopfronts in 1453. The market in this model brings together features of houses and shops from different sources. Look for the projecting rooms above street level. In the modern view, wooden houses draw on the nearby example of Soğukçeşme Street.

Individual stalls, plots and goods are invented. The common street alignment lets us compare building types. There is no evidence that this particular row stood here unchanged through fifteen centuries.`,
    sources:["houses","retail","street"]
  },
  {
    id:'fountain', era:2026, place:["Park",119.7,0,34,0.245,1.628], year:'Istanbul today', title:'Between two mosques',
    body:`Look past the sprays of the park fountain to Hagia Sophia. Turn around to see the six minarets of Sultanahmet Mosque. Its prayer hall has four minarets with three balconies each. The other two shafts have two balconies each. The view ends before the mosque.

The park pool is separate from the historic ablution fountain in the western court of Hagia Sophia. Plantings, jets and distances between landmarks are approximate. The modern view omits crowd barriers, visitors and temporary works.`,
    sources:["park","sultan","ablution"]
  },
  {
    id:'arena-walk', era:537, place:monuments[0], year:'537 · The Hippodrome', title:'Where the chariots turned',
    body:`Face the red granite obelisk. The reliefs at its foot put the emperor and his court above the crowds. The shaft came from Egypt, but its base tells a story about Constantinople. Theodosius I had the obelisk raised here in 390.

Find the coiling bronze monument beyond it. Its three serpent heads are restored in the two Byzantine views. Switch to today and follow the same line through the park. The seating, complexion of the track and pattern of decay in 1453 are conjectural.`,
    sources:["hipSurvey","obeliskStudy"]
  },
  {
    id:'forum-walk', era:537, place:monuments[1], year:'537–today · Çemberlitaş', title:'What survived the Forum?',
    body:`The round plaza was a landmark on the Mese, the main ceremonial avenue. Look up along the porphyry drums. The crowned figure at the top suggests Constantine’s lost statue. In the 1453 view, a cross takes its place.

Switch to today. The masonry at the foot encloses earlier work, and the level of the street has risen over the centuries. The model holds the walking surface steady and varies the exposed monument. The double arcade follows one proposed reconstruction of the Forum.`,
    sources:["circleStudy","columnSurvey"]
  },
  {
    id:'shipwrecks', era:537, place:monuments[2], year:'537 · Theodosius Harbour', title:'A harbour under the city',
    body:`Walk between the cargo and the bollards. Look back towards the storehouses, then out across the ships. Excavators at Yenikapı found 37 wrecks from several centuries. Hull remains tell us about construction, cargo and trade. They leave much of the rigging open to interpretation.

Stand still and change the date. The harbour retreats as sediment fills the basin. The 1453 shoreline and the amount of reclamation shown today are illustrative. The ancient quay and the ferry promenade share a sightline so you can compare land and water.`,
    sources:["wrecks","hullsStudy"]
  },
  {
    id:'across-horn', era:1453, place:monuments[3], year:'1453 · Golden Horn', title:'Across the inlet',
    body:`Beyond the masts, look for the hillside of Galata. A Genoese settlement grew across the water. The stone tower dates to 1348. Switch to 537 and watch that landmark disappear. In today’s view its pointed roof breaks the skyline.

The vessels, quay and buildings on the north bank are impressions. We have left shipping lanes open to keep the long view across the inlet. The walk stays on the historic peninsula.`,
    sources:["galataTower","peninsulaMap"]
  },
  {
    id:'water-road', era:537, place:monuments[5], year:'4th century onwards · Water supply', title:'An aqueduct over a valley',
    body:`Water had to reach a growing capital from far outside its walls. The arcade associated with Valens carried a channel across a low part of the city. Look at the two tiers where the ground falls away, then pass through the lower openings.

The aqueduct here is a shortened study of that crossing. Span widths, the profile of the valley and gaps in later centuries are approximations. The long channels through Thrace lie outside this walk.`,
    sources:["waterHistory","arches"]
  },
  {
    id:'outer-gate', era:1453, place:monuments[4], year:'5th century onwards · Land walls', title:'At the western edge',
    body:`At the far end of the model, the buildings give way to orchards and open ground. Walk up to the arch. Another line of masonry appears through it. Follow the inner wall to see the intervals between towers.

The gate combines architectural features seen along the land walls. Its position and the ground beyond are schematic. The open passage is a comparison point across eras. It says nothing about which gates were open on the morning of 29 May 1453.`,
    sources:["wallSurvey","istanbulHeritage"]
  }
]
