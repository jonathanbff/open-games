import { sources as shared } from './history.js'

// The label dates the evidence. Year is an ordering key for the model, including
// broad periods. A cue in seconds links to a matching passage in the building tour.
const sequence = [
  ['byzantion', -650, '7th century BCE', 'acropolis', 'settlement', -1, null,
    'The headland of Byzantion',
    'Before Constantinople, Greek settlers founded Byzantion on this headland, where the Golden Horn meets the Bosporus.'],
  ['arena', 203, 'Early 3rd century', 'hippodrome', 'arena', -1, null,
    'A track for chariots',
    'Later writers credit Emperor Severus with starting the Hippodrome. Here, crowds would watch chariots race below the imperial box.'],
  ['constantine', 330, '324–330', 'forum', 'foundation', -1, null,
    'Constantine’s new capital',
    'On the eleventh of May, 330, Constantine dedicated his new city. A column of purple stone rose at the heart of his circular forum.'],
  ['great-church', 360, '360', 'sophia', 'church', -1, 5.8,
    'The first Great Church',
    'In 360, the first Great Church opened near the imperial palace. Imagine the site of Hagia Sophia without its great dome.'],
  ['valens', 373, '373', 'aqueduct', 'water', -1, null,
    'Water from the hills',
    'Under Emperor Valens, water reached the capital from distant springs. Two tiers of arches carried it across this valley.'],
  ['theodosius', 390, 'Late 4th century', 'harbor', 'trade', -1, null,
    'The southern harbour',
    'Along the Sea of Marmara, ships found shelter in the harbour of Theodosius. Centuries of silt would bury their timbers.'],
  ['exile', 404, '404', 'sophia', 'fire', -1, 8.2,
    'Fire by the palace',
    'As the bishop John Chrysostom went into exile, unrest swept the city. Fire tore through the Great Church and the nearby Senate house.'],
  ['land-walls', 413, 'By 413', 'walls', 'walls', -1, null,
    'A new western edge',
    'Follow the line of towers from the Sea of Marmara to the Golden Horn. The new land walls enclosed whole hillsides beyond the old city.'],
  ['second-church', 415, '415', 'sophia', 'church', -1, 9.73,
    'Lambs in marble',
    'In 415, the Great Church opened again. Fragments of its entrance still survive, carved with a procession of lambs.'],
  ['nika', 532, 'January 532', 'hippodrome', 'fire', 0, 12.49,
    'The Nika uprising',
    'In January 532, rival racing factions joined forces in the Hippodrome. As the uprising spread, the second Hagia Sophia burned.'],
  ['piers', 533, '532–537', 'sophia', 'construction', 1, 23.96,
    'Four piers for a dome',
    'Justinian’s builders raised four immense piers. Between the arches, curved triangles of brick turned a square into a circle.'],
  ['basilica-cistern', 536, '6th century', 'cistern', 'water', 2, null,
    'A reservoir beneath the square',
    'Beneath the streets near Hagia Sophia, three hundred and thirty-six columns hold up the vaulted roof of the Basilica Cistern.'],
  ['dedication', 537, '27 December 537', 'sophia', 'dedication', 3, 56.84,
    'Light under the first dome',
    'In December 537, Justinian’s cathedral opened. Light through a ring of windows made the great dome seem to float above the nave.'],
  ['east-fall', 558, '558', 'sophia', 'collapse', 4, 79.52,
    'The first dome gives way',
    'Months after a severe earthquake, the eastern side of the dome gave way. Masonry fell into the sanctuary below.'],
  ['higher-dome', 562, '562', 'sophia', 'rebuild', 4, 85.78,
    'A higher crown',
    'Isidore the Younger rebuilt the dome with a steeper curve. When the church reopened in 562, its crown stood several metres higher.'],
  ['apse', 867, '843–867', 'sophia', 'mosaic', 4, null,
    'An image above the altar',
    'After decades of conflict over sacred images, worshippers looked up to see the Virgin and Child against a field of gold.'],
  ['west-fall', 989, '989', 'sophia', 'collapse', 5, 93.93,
    'The western arch falls',
    'An earthquake brought down the western arch and part of the dome. An Armenian architect named Trdat helped rebuild them.'],
  ['fourth-crusade', 1204, 'April 1204', 'harbor', 'sack', 5, 101.87,
    'The sack of Constantinople',
    'In April 1204, the Fourth Crusade took Constantinople. Crusaders stripped precious metal from the sanctuary of Hagia Sophia.'],
  ['recovery', 1261, '1261', 'walls', 'return', 5, 106.23,
    'A Byzantine return',
    'In 1261, Byzantine troops recovered the city. After more than half a century as a Latin cathedral, Hagia Sophia returned to Orthodox worship.'],
  ['second-east-fall', 1346, '1346', 'sophia', 'collapse', 5, 109.38,
    'The eastern arch breaks',
    'In 1346, the eastern arch failed again, taking part of the dome with it. The struggling empire sought help abroad for repairs.'],
  ['conquest', 1453, '29 May 1453', 'walls', 'conquest', 6, 119.93,
    'The Ottoman conquest',
    'On the twenty-ninth of May, 1453, Ottoman troops entered Constantinople. Sultan Mehmed the Second made Hagia Sophia a mosque.'],
  ['topkapi', 1478, '1460–1478', 'topkapi', 'palace', 6, null,
    'Courts above the strait',
    'On the headland of ancient Byzantion, Mehmed built a palace of linked courtyards. We know it today as Topkapı.'],
  ['suleymaniye', 1557, '1550–1557', 'suleymaniye', 'mosque', 6, null,
    'A hill above the Golden Horn',
    'Above the Golden Horn, the architect Sinan built a mosque for Sultan Süleyman. Schools and a public kitchen grew up around it.'],
  ['sultanahmet', 1617, '1609–1617', 'blueMosque', 'mosque', 6, null,
    'Two domes face one another',
    'Beside the old racecourse, the mosque of Sultan Ahmed rose opposite Hagia Sophia. Six minarets framed its cascade of domes.'],
  ['fossati', 1849, '1845–1849', 'bridge', 'restore', 7, 139.38,
    'A bridge and a restoration',
    'A new bridge linked the old city to Galata. Nearby, the Fossati brothers repaired Hagia Sophia and recorded mosaics hidden under plaster.'],
  ['museum', 1935, '1935', 'sophia', 'museum', 7, 143.16,
    'The museum opens',
    'In 1935, Hagia Sophia opened as a museum. Conservators were uncovering tiny glass tiles that brought faces back into the light.'],
  ['istanbul', 2020, '2020–today', 'peninsula', 'today', 7, 152.41,
    'A living monument',
    'In 2020, Hagia Sophia returned to use as a mosque. In Istanbul today, its dome still marks the headland where this story began.']
]

const bibliography = {
  ...shared,
  geo: {
    title: 'Bulletin of Mineral Research and Exploration · Eight millennia of shoreline change at Yenikapı',
    url: 'https://dergipark.org.tr/tr/download/article-file/44753#page=2'
  },
  kathisma: {
    title: 'University of Chicago · The imperial box on the obelisk base',
    url: 'https://penelope.uchicago.edu/encyclopaedia_romana/circusmaximus/hippodrome.html'
  },
  porphyry: {
    title: 'Sławomir Bralewski · The porphyry column and the history of its ceremonies',
    url: 'https://repozytorium.uni.lodz.pl/xmlui/bitstream/handle/11089/3927/Bralewski.pdf?isAllowed=y&sequence=1'
  },
  houses: {
    title: 'Albrecht Berger and Philipp Niewöhner · Residential Constantinople',
    url: 'https://doi.org/10.1017/9781108632614.013'
  },
  hydraulics: {
    title: 'Martin Crapper · Water History, modelling the aqueduct and its springs',
    url: 'https://link.springer.com/article/10.1007/s12685-020-00254-4'
  },
  hulls: {
    title: 'Cemal Pulak, Rebecca Ingram and Michael Jones · Eight Byzantine shipwrecks at Yenikapı',
    url: 'https://nauticalarch.org/wp-content/uploads/2015/08/ijna12083.pdf'
  },
  surveyWalls: {
    title: 'Koç University · City Walls of Istanbul survey and interactive atlas',
    url: 'https://istanbulsurlari.ku.edu.tr/en/'
  },
  photosWalls: {
    title: 'Mustafa Sayan and Zeynep Eres · Surveying the land walls through digital photogrammetry',
    url: 'https://doi.org/10.4995/Fortmed2026.2026.21510'
  },
  prison: {
    title: 'Procopius · History of the Wars, Book I, on the Nika revolt',
    url: 'https://sourcebooks.fordham.edu/source/procop-wars1.asp'
  },
  domeTrial: {
    title: 'A. Ş. Çakmak, R. M. Taylor and E. Durukal · Testing the shape of the first dome',
    url: 'https://doi.org/10.1016/j.soildyn.2008.07.007'
  },
  officialCistern: {
    title: 'Basilica Cistern Museum · The proportions of the reservoir',
    url: 'https://yerebatansarnici.gov.tr/en/about-us/'
  },
  homily: {
    title: 'Nicolas Oikonomides · A different reading of the sermon and the apse mosaic',
    url: 'https://doi.org/10.2307/1291518'
  },
  fireMap: {
    title: 'Thomas F. Madden · The fires of the Fourth Crusade, 1203–1204',
    url: 'https://doi.org/10.1515/bz-1992-1-213'
  },
  postLatin: {
    title: 'The Metropolitan Museum of Art · Constantinople after 1261',
    url: 'https://www.metmuseum.org/essays/constantinople-after-1261'
  },
  ritual: {
    title: 'Gülru Necipoğlu · Architecture, Ceremonial, and Power at Topkapı',
    url: 'https://mitpress.mit.edu/9780262140508/architecture-ceremonial-and-power/'
  },
  resonance: {
    title: 'Acoustics · Sound and building materials at Süleymaniye and Hagia Sophia',
    url: 'https://www.mdpi.com/2624-599X/1/3/28'
  },
  ancient: {
    title: 'Columbia University · Istanbul Documentation Project, the ancient city',
    url: 'https://mcid.mcah.columbia.edu/istanbul-documentation-project/history/ancient'
  },
  excavations: {
    title: 'History of Istanbul · Excavations on the historic peninsula (Turkish)',
    url: 'https://istanbultarihi.ist/assets/uploads/pdf/istanbul-kazilari-marmaray-metro-projeleri-ve-arkeolojik-kurtarma-kazilarinin-sehir-tarihine-katkilari-15.pdf#page=2'
  },
  origins: {
    title: 'Robert Ousterhout · Origins of Byzantine architecture',
    url: 'https://smarthistory.org/origins-of-byzantine-architecture/'
  },
  arena: {
    title: 'The Byzantine Legacy · Hippodrome of Constantinople',
    url: 'https://www.thebyzantinelegacy.com/hippodrome'
  },
  column: {
    title: 'The Byzantine Legacy · The column and the dedication ceremony',
    url: 'https://www.thebyzantinelegacy.com/constantine-column'
  },
  roads: {
    title: 'History of Istanbul · Transport in Constantinople (Turkish)',
    url: 'https://istanbultarihi.ist/assets/uploads/pdf/konstantinopoliste-ulasim-218.pdf#page=1'
  },
  aqueduct: {
    title: 'The Byzantine Legacy · The aqueduct of Valens',
    url: 'https://www.thebyzantinelegacy.com/valens-aqueduct'
  },
  network: {
    title: 'University of Edinburgh · Mapping the water supply of Constantinople',
    url: 'https://www.pure.ed.ac.uk/ws/portalfiles/portal/54252366/A_GIS_based_assessment_of_the_Byzantine_water_supply_system_of_Constantinople_manuscript.pdf#page=2'
  },
  ships: {
    title: 'Institute of Nautical Archaeology · Yenikapı shipwrecks',
    url: 'https://nauticalarch.org/projects/yenikapi-byzantine-shipwrecks-project/'
  },
  earlyChurch: {
    title: 'Cambridge University Press · The first two churches, p. 25',
    url: 'https://www.cambridge.org/core/services/aop-cambridge-core/content/view/DC7BA9F254A688DB388BD319F3C4DAE4/9781009564700int_1-42.pdf/introduction.pdf#page=25'
  },
  walls: {
    title: 'The Byzantine Legacy · The Theodosian land walls',
    url: 'https://www.thebyzantinelegacy.com/theodosian-walls'
  },
  lambs: {
    title: 'The Decline and Afterlife of the Roman Entablature · Figs. 35–37',
    url: 'https://www.academia.edu/37190433/The_Decline_and_Afterlife_of_the_Roman_Entablature_The_Collection_of_the_Archaeological_Museum_Istanbul_and_other_Byzantine_Epistyles_and_Cornices_from_Constantinople'
  },
  portico: {
    title: 'Turkish Journal of Archaeology and Ethnography · Excavating the entrance',
    url: 'https://taed.ktb.gov.tr/Eklenti/102400%2C82turk-arkeolojii-ve-etnografya-dergisieng82pdf.pdf?0=#page=11'
  },
  revolt: {
    title: 'De Imperatoribus Romanis · Justinian and the Nika revolt',
    url: 'https://roman-emperors.sites.luc.edu/justinia.htm'
  },
  cistern: {
    title: 'The Byzantine Legacy · Basilica Cistern, sections and column details',
    url: 'https://www.thebyzantinelegacy.com/basilica-cistern'
  },
  justinian: {
    title: 'History of Istanbul · The dedication, collapse and reopening (Turkish)',
    url: 'https://istanbultarihi.ist/assets/uploads/pdf/istanbul-kronolojisi-372.pdf#page=4'
  },
  trdat: {
    title: 'Journal of the Society of Architectural Historians · The architect Trdat',
    url: 'https://online.ucpress.edu/jsah/article/62/3/294/59553/The-Architect-Trdat-Building-Practices-and-Cross'
  },
  reopening: {
    title: 'University of Copenhagen · Reconsidering the date of the repairs',
    url: 'https://cimagl.saxo.ku.dk/download/89/89engberg101-106.pdf#page=2'
  },
  coast: {
    title: 'The Byzantine Legacy · Sea walls of Constantinople',
    url: 'https://www.thebyzantinelegacy.com/sea-walls'
  },
  galata: {
    title: 'The Byzantine Legacy · Byzantine and Genoese Galata',
    url: 'https://www.thebyzantinelegacy.com/galata'
  },
  recovery: {
    title: 'Smarthistory · Late Byzantine church architecture',
    url: 'https://smarthistory.org/late-byzantine-church-architecture/'
  },
  appeal: {
    title: 'Foundation of the Hellenic World · Financing repairs in 1350',
    url: 'https://www.ime.gr/chronos/10/en/o/oc/oc2c.html'
  },
  damage: {
    title: 'Interparliamentary Assembly on Orthodoxy · Hagia Sophia, p. 32',
    url: 'https://eiao.org/wp-content/uploads/2022/11/HAGIA-SOPHIA-EN.pdf#page=32'
  },
  palace: {
    title: 'National Palaces of Türkiye · Topkapı Palace',
    url: 'https://www.millisaraylar.gov.tr/Lokasyon/2/Topkapi-Sarayi?culture=en'
  },
  courts: {
    title: 'Archnet · The Old and New Palaces',
    url: 'https://www.archnet.org/sites/10498'
  },
  sinan: {
    title: 'Archnet · The Süleymaniye complex',
    url: 'https://www.archnet.org/sites/2024'
  },
  bridge: {
    title: 'History of Istanbul · Chronology, October 1845 (Turkish)',
    url: 'https://istanbultarihi.ist/assets/uploads/pdf/istanbul-kronolojisi-372.pdf#page=20'
  },
  copies: {
    title: 'Dumbarton Oaks · Byzantine Institute mosaic records',
    url: 'https://museum.doaks.org/objects-1/info/109106'
  },
  institute: {
    title: 'Harvard Library · Byzantine Institute fieldwork records',
    url: 'https://hollisarchives.lib.harvard.edu/catalog/dca00003'
  }
}

const notes = {
  byzantion: [
    'From this promontory, sailors could turn north towards the Black Sea or west into a sheltered inlet. Ancient tradition links the Greek settlement to Megara. Its precise founding year is uncertain. Excavations at Yenikapı show that people lived on the peninsula thousands of years earlier. Layers of sand and mud at Yenikapı trace shifts in the shore. The coastline shown here is approximate.',
    'ancient', 'excavations', 'ships', 'geo'
  ],
  arena: [
    'Roman forces devastated Byzantion after a siege in the 190s. How much Severus rebuilt here is disputed. Constantine gave the racecourse its monumental form in the fourth century. A passage from the Great Palace brought him to his box above the track. Look later for the obelisk erected in 390. Its marble base shows the imperial family watching from the box, a clue to the fourth-century arrangement.',
    'ancient', 'arena', 'origins', 'kathisma'
  ],
  constantine: [
    'After 324, Constantine expanded Byzantion westward. Follow the Mese, the colonnaded avenue, from the palace through his forum. His statue once crowned the porphyry column that survives at Çemberlitaş. Farther west the avenue branched towards the city gates. Later processions circled the column. For the dedication on 11 May 330, the arrival procession, imperial litter, route and cloth colours are imagined.',
    'column', 'roads', 'origins', 'porphyry'
  ],
  'great-church': [
    'Constantius II, Constantine’s son, was emperor at the dedication. The Great Church shared a precinct with the neighbouring church of Hagia Eirene, or Holy Peace. The ground plan and roof of the first cathedral remain uncertain.',
    'fabric', 'earlyChurch'
  ],
  valens: [
    'A gently sloping channel carried water between two hills. Around 373 the new supply fed a monumental fountain at the site of the later Forum of Theodosius. Over time, engineers extended the network far into Thrace. The surviving aqueduct bridge spans 971 metres. Hydraulic studies put the fourth-century network at roughly 250 kilometres.',
    'aqueduct', 'network', 'hydraulics'
  ],
  theodosius: [
    'Theodosius I gave the city a commercial harbour on its southern shore. Silt gradually left little room for large ships. At modern Yenikapı, rail excavations uncovered dozens of wrecks, including merchant vessels and long, narrow galleys from later centuries. The 37 wrecks recorded at Yenikapı date from the fifth to the eleventh century. They tell us about shipping after the harbour opened.',
    'ships', 'excavations', 'hulls'
  ],
  exile: [
    'The bishop’s supporters opposed his removal by the imperial court. Accounts link the fire to the upheaval in June 404. The proximity of church, Senate and palace put several centres of power within a short walk of one another. The hall by the square stands for the Senate house. Its footprint and façade are conjectural.',
    'earlyChurch', 'fabric'
  ],
  'land-walls': [
    'Under Theodosius II, the prefect Anthemius oversaw a line of towers roughly a kilometre and a half west of Constantine’s wall. The first phase was complete around 413. Repairs after earthquakes, especially in 447, helped shape the defences that survive. The survey map lets you inspect individual towers and inscriptions. In the wider city, the arrangement and changing roofs of ordinary houses are inferred from much sparser evidence.',
    'walls', 'surveyWalls', 'photosWalls', 'houses'
  ],
  'second-church': [
    'Theodosius II inaugurated the rebuilt church on 10 October 415. Excavations west of the present entrance in 1935 revealed parts of a monumental portico. Scholars read the lambs as the Apostles. The remains leave much of the building’s layout open to interpretation.',
    'earlyChurch', 'portico', 'lambs'
  ],
  nika: [
    'The Blues and Greens usually supported opposing chariot teams. Their shared cry of “Nika”, meaning “Win!”, gave the revolt its name. Justinian survived the challenge to his throne and commissioned a third church on the burnt site. Procopius describes the two factions breaking prisoners out of confinement. The fires on the model suggest the scale of the unrest. Their paths are uncertain.',
    'revolt', 'arena', 'met', 'prison'
  ],
  piers: [
    'Anthemius of Tralles and Isidore of Miletus designed the new church. Look for the curved triangles called pendentives above the four piers. Half domes extend the nave to east and west. Slender columns support the galleries along the sides.',
    'vaults', 'procopius', 'met'
  ],
  'basilica-cistern': [
    'The cistern takes its name from a public building that stood above it. Twelve rows of twenty-eight columns carry brick vaults. Two column bases reuse carved heads of Medusa. The reservoir is associated with Justinian’s reign, though its exact completion date is uncertain. The columns rise about nine metres, with roughly 4.8 metres between them. The model opens the roof so you can see the spacing.',
    'cistern', 'officialCistern'
  ],
  dedication: [
    'On 27 December 537, visitors entered a church of coloured marble and gold. Procopius compared the dome to something suspended from heaven. Its original curve is lost, and the great portraits in mosaic came centuries later. Engineers tested several possible shapes against the loads on the masonry and compared them with sixth-century descriptions. The lower dome shown here is one possible reconstruction.',
    'procopius', 'early', 'justinian', 'domeTrial'
  ],
  'east-fall': [
    'The earthquake of December 557 damaged the church. In May 558, part of the eastern structure fell. The outline of the missing masonry is an interpretation. Written descriptions and the surviving walls give more evidence for the failure than for its precise shape.',
    'justinian', 'first', 'fabric'
  ],
  'higher-dome': [
    'Isidore the Younger, nephew of the original designer, raised the crown by roughly six metres. The rebuilt profile helps explain the height of the nave today, about 56 metres. Paul the Silentiary described the renewed church and its lamps in a poem. The height difference comes from a reading of sixth-century accounts. Scholars still debate the shape of the earlier vault.',
    'fabric', 'paul', 'justinian', 'domeTrial'
  ],
  apse: [
    'In 843 the Church restored the veneration of icons after periods of opposition known as Iconoclasm. A sermon by Patriarch Photios in 867 helps date the mosaic in the apse. Across the nave, the seated figures were visible high above the altar. The identification is debated. Nicolas Oikonomides proposed that the sermon referred to a painted image covering an earlier mosaic.',
    'icons', 'iconType', 'homily'
  ],
  'west-fall': [
    'The arch fell on the side facing the entrance. Trdat also designed the cathedral at Ani, in the Armenian kingdom. The traditional reopening date of 994 rests on a disputed reading of a manuscript that names the day and month but omits the year.',
    'trdat', 'reopening', 'structure'
  ],
  'fourth-crusade': [
    'The crusaders attacked the sea walls along the Golden Horn. The Byzantine writer Niketas Choniates describes the plunder of the altar and church furnishings. Latin clergy took over the cathedral during the occupation. Several fires damaged the city during 1203 and 1204. The smoke along the shore suggests this wider destruction, with no claim to pinpoint individual burning houses.',
    'coast', 'sack', 'recovery', 'fireMap'
  ],
  recovery: [
    'The forces of the Empire of Nicaea recovered Constantinople for Michael VIII Palaiologos. Some scholars associate the Deësis in the south gallery with his reign. In this mosaic, Mary and John the Baptist turn towards Christ to plead for humanity. Its date remains debated. Michael VIII also directed work on damaged public buildings, monasteries and churches across the city.',
    'recovery', 'deesis', 'union', 'postLatin'
  ],
  'second-east-fall': [
    'Earthquakes had weakened the eastern end. As the empire struggled to pay for repairs, Genoese merchants across the Golden Horn fortified Galata and built its great tower in 1348. In 1350, the grand duke of Moscow sent a donation for Hagia Sophia.',
    'damage', 'appeal', 'galata'
  ],
  conquest: [
    'The fall of the city ended Byzantine imperial rule in Constantinople. The mosque’s prayer niche, or mihrab, points towards Mecca, slightly off the axis of the nave. Successive Ottoman rulers added the minarets that frame the building today.',
    'capture', 'arch', 'museum'
  ],
  topkapi: [
    'The first Ottoman palace after the conquest stood further inland. Mehmed’s New Palace occupied the point above the strait. Gates led through a succession of courts to service buildings, council chambers and private residences. Later rulers enlarged the complex. Follow the route from gate to gate. Court ceremonies linked these separate buildings into a single sequence of spaces.',
    'palace', 'courts', 'ritual'
  ],
  suleymaniye: [
    'The mosque opened in 1557. Work continued on buildings around it, including a hospital, a guest house and schools. Sinan also worked on Hagia Sophia, strengthening the older building as new imperial mosques transformed the skyline. Builders embedded hollow clay pots in the dome to lighten it. Researchers still debate how much the cavities affected the sound below.',
    'sinan', 'museum', 'resonance'
  ],
  sultanahmet: [
    'Sedefkâr Mehmed Ağa set four half domes around the central dome of the Blue Mosque. Compare the two great half domes of Hagia Sophia. The long space beside the mosque, now Sultanahmet Square, preserves the line of the Hippodrome.',
    'sultan', 'arena', 'arch'
  ],
  fossati: [
    'The first Galata Bridge opened in 1845. Between 1847 and 1849, Sultan Abdülmecid commissioned Gaspare and Giuseppe Fossati to restore Hagia Sophia. The great circular inscriptions by Mustafa İzzet Efendi date to this campaign.',
    'bridge', 'arch', 'medallions'
  ],
  museum: [
    'The museum admitted visitors on 1 February 1935. Thomas Whittemore and the Byzantine Institute had secured permission to uncover the mosaics in 1931. Photographs and painted copies recorded details as conservators revealed successive layers of decoration.',
    'museum', 'institute', 'copies'
  ],
  istanbul: [
    'In 1985 UNESCO inscribed the Historic Areas of Istanbul, including the district of Hagia Sophia, the Süleymaniye quarter and the land walls. Since July 2020 the building has served again as a mosque. Conservation continues across its Byzantine and Ottoman fabric.',
    'unesco', 'mosque', 'care'
  ]
}

export const cityEvents = sequence.map(([id, year, date, focus, kind, stage, cue, title, caption]) => {
  const [note, ...keys] = notes[id]
  return { id, year, date, focus, kind, stage, cue, title, caption, note, sources: keys.map(key => bibliography[key]) }
})
