// References belong to individual chapters. Keep stable source keys in the notes.
export const sources = {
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
  bands: {
    title: 'George Majeska · The green marble bands on the floor',
    url: 'https://www.jstor.org/stable/1291426'
  },
  pavement: {
    title: 'UNESCO · The Omphalos pavement, 2020 mission, p. 10',
    url: 'https://whc.unesco.org/document/188386#page=10'
  },
  light: {
    title: 'Light as an Aesthetic Constituent in the Architecture of Hagia Sophia',
    url: 'https://susi.usi.ch/rerodoc/278106/files/Manipolare_la_luce.pdf#page=34'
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
    sources: ['met','first','fabric']
  },
  {
    year: '562', title: 'A higher crown',
    body: 'Damage from earthquakes in 557 preceded a partial collapse in 558. Isidore the Younger, a nephew of the original architect, directed the reconstruction. Workers rebuilt the dome with a higher profile and altered its supports. The church reopened in 562. Soon afterwards the poet Paul the Silentiary described its gold vaults and the lamps that hung beneath them.',
    sources: ['first','fabric','paul']
  },
  {
    year: '1453', title: 'A cathedral repaired',
    body: 'The western arch and part of the dome fell in 989. The Armenian architect Trdat helped rebuild them. Latin clergy took over the cathedral after the sack of 1204. Byzantine worship returned in 1261. Another collapse damaged the east in 1346. By May 1453, centuries of building and repair had given the Great Church its late Byzantine form.',
    sources: ['structure','herbst','fabric']
  },
  {
    year: 'c. 1600', title: 'The Ottoman mosque',
    body: 'After the conquest of Constantinople on 29 May 1453, Mehmed II converted Hagia Sophia into a mosque. A prayer niche marked the direction of Mecca. Minarets rose in stages. In the sixteenth century, the architect Sinan strengthened the building and designed the tomb of Selim II. The familiar skyline took generations to form.',
    sources: ['arch','herbst','met']
  },
  {
    year: 'Today', title: 'A living monument',
    body: 'The Fossati brothers restored the mosque in 1847–49. Hagia Sophia opened as a museum in 1935 and returned to use as a mosque in 2020. It forms part of the Historic Areas of Istanbul, inscribed on the World Heritage List in 1985. The model shows the permanent building in simplified form. Conservation continues on the dome and minarets.',
    sources: ['arch','museum','unesco','status','care']
  }
]

// place indexes refer to the walkable stops in places.js, starting at zero.
export const entries = [
  {
    id: 'refuge', place: 1, year: '29 May 1453', title: 'People at the doors',
    body: `What brought people to the Great Church that morning? The Greek historian Doukas describes news of a breach reaching the inhabitants of Constantinople. People sought shelter in Hagia Sophia. In his telling the crowd filled the nave, galleries and courtyard. They shut the doors and waited, some hoping that divine intervention would save the city. Many of those inside were taken captive when the church fell.

Doukas wrote after the event and was outside the city during the siege. His account gives us the places people occupied and something of their hopes. It cannot tell us who stood beside a particular column or how many had arrived at first light. The families and their movements in the imagined scene are inventions.`,
    sources: ['fall','witnesses','capture']
  },
  {
    id: 'service', place: 3, year: '28–29 May 1453', title: 'Was there a last service?',
    body: `On 12 December 1452, clergy proclaimed the union of the Greek and Latin churches in Hagia Sophia. Many people in Constantinople opposed union with Rome. Doukas reports that some worshippers subsequently avoided their cathedral.

Leonard of Chios, a Latin archbishop who lived through the siege, describes a final gathering before the city fell. His account inspired the familiar story of an emperor attending a last service with Greeks and Latins. Historian Marios Philippides questions that narrative, arguing that later retellings depend on Leonard. Doukas describes people seeking sanctuary without mentioning a service then.

The evidence cannot establish a Divine Liturgy at dawn. The imagined gathering here draws on Byzantine forms of prayer without claiming to recover the order of that morning.`,
    sources: ['union','fall']
  },
  {
    id: 'door', place: 0, year: 'c. 900', title: 'The emperor who bows',
    body: `Stand back in the inner narthex, the entrance hall, and look above the tallest of the nine doorways. Christ sits on a throne. On one side a crowned figure bends low, arms extended. Two smaller portraits flank Christ, traditionally identified as the Virgin and an archangel.

The emperor has no identifying inscription. One interpretation connects him to Leo VI and the controversy over his fourth marriage. Another reads the figure as an image of imperial humility that could stand for many rulers.

The Byzantine Book of Ceremonies describes emperors making a deep gesture of reverence at this threshold. For a ruler on his way into church, the image overhead offered a model for what his own body was about to do.`,
    sources: ['icons','arch']
  },
  {
    id: 'dome', place: 2, year: '562–1453', title: 'The ring of light',
    body: `From the center of the nave, trace a rib of the dome down to one of the forty window bays. Light enters just where the roof seems to need the most support. Follow the masonry between the windows downward and four curved triangles appear. These pendentives carry the eye from the round dome to the square formed by four great arches.

The model uses a span of 31.87 metres and a height of 55.60 metres above the floor. Rebuilding and deformation have left the real dome less regular than this ideal circle.

Byzantine accounts and later descriptions associate Christ Pantokrator, Christ as ruler of all, with the dome. The exact appearance of that lost image remains uncertain.`,
    sources: ['fabric','structure','arch']
  },
  {
    id: 'apse', place: 3, year: 'c. 867', title: 'The Virgin and Child',
    body: `Look above the windows at the eastern end of the nave. The Virgin sits on a throne in a field of gold, holding Christ on her lap. The curved surface gives both figures a commanding place above the sanctuary.

The patriarch Photios preached on an image of the Virgin and Child in 867. Scholars connect that sermon with this mosaic. An inscription around the apse celebrated the return of sacred images after Byzantine Iconoclasm, the long dispute over whether such images belonged in worship.

The inscription makes a claim about restoration. Historians still ask whether a comparable figure ever occupied this particular surface before the controversy. Even a public declaration in mosaic needs to be read in context.`,
    sources: ['icons','herbst']
  },
  {
    id: 'stone', place: 4, year: 'Byzantine period', title: 'A pattern underfoot',
    body: `On the southeast side of the nave a square of multicolored stone interrupts the broad pale slabs. The Omphalion, also called the Omphalos, measures about 5.65 metres on each side. A large disk anchors the design. Smaller circles of different sizes fit around it, with intricate geometric work in the gaps. Craftspeople cut stone into shapes to make the pattern, a technique called opus sectile.

Look across the nave for four long bands of green marble. Scholars have related these lines to the movement and stopping places of processions. They offer a way to imagine where a group might pause in such a large, open space.

The model approximates the spacing, colors and individual cuts of the pavement.`,
    sources: ['floors','pavement','bands']
  },
  {
    id: 'sanctuary', place: 3, year: '563–1453', title: 'Beyond the sanctuary screen',
    body: `The Byzantine Divine Liturgy centers on the Eucharist, the offering of bread and wine and the receiving of communion. The clergy served at an altar in the eastern sanctuary. A barrier marked the boundary between that space and the congregation.

In 563 the poet Paul the Silentiary described a screen with twelve silver-clad columns and three doors. He also described a canopy above the altar and images of Christ, angels, prophets, apostles and the Virgin. His poem lets us picture the church in Justinian’s time.

Nearly nine centuries separate Paul from the siege. The screen, individual icons and vestments in the imagined service offer one possible arrangement. Their exact appearance and placement in May 1453 remain unknown.`,
    sources: ['paul','screens','rite','herbst']
  },
  {
    id: 'gallery', place: 5, year: 'Sixth century onward', title: 'The route upstairs',
    body: `Turn left when facing the Imperial Door and follow the narthex toward the northwest corner. The ramp there offers a gradual ascent to the west gallery. The building originally had four corner ramps. The model condenses the climb into one winding route with an estimated slope.

Above the entrance hall, turn toward the apse. From here the lower arcades disappear behind the balustrade and the canopy of the dome comes into view. Continue along the south gallery to reach the imperial portraits.

Ceremonial use once shaped who could go where. Parts of the south gallery had close connections to the imperial court. The freedom to wander between all these places is a privilege of this reconstruction.`,
    sources: ['fabric','arch','icons']
  },
  {
    id: 'deesis', place: 7, year: 'Often dated c. 1261', title: 'The Deësis',
    body: `In the south gallery, the Virgin and John the Baptist turn toward Christ from either side. The Greek word Deësis means a plea. The two figures ask Christ for mercy on behalf of humanity. Their bowed heads direct attention inward. Christ faces the person looking at the image.

Notice how changes of color around the eyes and cheeks give weight to the faces. The mosaicists worked with small pieces of glass and stone called tesserae. From several steps away, individual pieces merge into delicate transitions between light and shadow.

Many scholars associate this mosaic with the Byzantine recovery of Constantinople in 1261. Its precise date remains open. Much of the lower portion is lost.`,
    sources: ['deesis','herbst','hawkins']
  },
  {
    id: 'donors', place: 8, year: '11th–12th centuries', title: 'The imperial gifts',
    body: `Two imperial couples appear at the eastern end of the south gallery. In one panel, Constantine IX and Zoe offer a purse and a document to Christ. Look at the place occupied by the emperor. Scholars think an earlier version showed Romanos III, Zoe’s first husband. Mosaicists changed the portrait and inscription after her marriage to Constantine.

In the second panel, John II Komnenos and Irene stand beside the Virgin and Child. The repeated gifts show how rulers wished their support of the church to be remembered.

The digital panels follow the surviving compositions. Their faces, inscriptions and individual tesserae have been recreated. Consult the photographic references for the original lettering and details of the alterations.`,
    sources: ['icons','hawkins']
  },
  {
    id: 'light', place: 6, year: 'Light and orientation', title: 'Where dawn enters',
    body: `On a church plan, the apse is often described as east. Here the building’s axis points about 33.5 degrees south of geographical east. In late spring the sun rises north of east. Looking toward the sanctuary, expect the first direct light to come from the left.

The church also had its own night lighting. Paul the Silentiary describes chains, pierced disks holding glass vessels, and individual oil lamps hanging at different heights beside the aisles. The gold above them would have caught points of light as people moved.

The model lets you compare daylight with the warmth of lamps. Weather, glazing, fuel supplies and the position of each flame on the last morning are unknown.`,
    sources: ['light','paul','fabric']
  },
  {
    id: 'chant', place: 1, year: 'Music and acoustics', title: 'The space between voices',
    body: `Listen for a single line of chant and the voices answering it. The cathedral tradition of Constantinople included psalms introduced by a soloist and refrains sung by groups. Byzantine chant is fundamentally vocal. Several singers can follow one melody, drawing a syllable out over many notes.

Stanford researchers studied the long decay of sound inside Hagia Sophia. Under the conditions they measured, a sound could linger for roughly eleven seconds. A crowd, textiles and changes to the building would all affect what a listener heard.

The voices here are synthesized. The phrases suggest the sounds of prayer and their reverberation. They do not reproduce a complete Greek text, a surviving musical manuscript or a known performance in 1453.`,
    sources: ['voice','chant','acoustics']
  },
  {
    id: 'legacy', place: 6, year: '1453–today', title: 'A second direction of prayer',
    body: `After Mehmed II converted the church into a mosque, a mihrab marked the direction of prayer toward Mecca. Ottoman builders added minarets, buttresses, tombs and other buildings over centuries. Some Christian images remained visible for generations. The great calligraphic roundels familiar from modern photographs belong to the nineteenth-century restoration by the Fossati brothers.

In the twentieth century, conservators uncovered and studied Byzantine mosaics, including those in the south gallery. The museum opened in 1935. Since 2020 Hagia Sophia has again served as a mosque.

The exterior study follows these changes up to the present. The walkable interior keeps its Byzantine setting so that objects from distant centuries do not appear together by accident.`,
    sources: ['arch','herbst','hawkins','museum','status']
  },
  {
    id: 'icons', place: 1, year: 'An imagined arrangement', title: 'Four painted icons',
    body: `The first pair of small shrines faces people entering the nave. On the left, the Virgin gestures toward her child. This image type, the Hodegetria, takes its name from an icon once kept at the Hodegon Monastery in Constantinople. Opposite her, Christ blesses the viewer and holds a closed Gospel book.

For a Byzantine worshipper, an icon could address a deeply personal need. Someone seeking healing could direct a prayer to the figure represented.

Closer to the sanctuary, Nicholas appears in the vestments of a bishop, and Gabriel carries a staff and an orb. The four panels are new images in the manner of late Byzantine painting. Their selection and the carved stands are proposals for this imagined service. No surviving inventory places these four objects at these spots that morning.`,
    sources: ['iconType','screens']
  }
]
