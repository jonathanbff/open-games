// Event year indexes the tour. The independent date always belongs to the object.
// Every photograph comes from the linked museum. Accessions and CC0 declarations
// are recorded in notes/coins.md, including both sides of the same object.
const met = 'The Metropolitan Museum of Art'
const cma = 'Cleveland Museum of Art'
const collection = 'https://www.metmuseum.org/art/collection/search/'
const cleveland = 'https://www.clevelandart.org/art/'

function object(slug, museum, accession, record, data) {
  return {
    ...data,
    image: 'art/coin-' + slug + '.jpg',
    reverse: 'art/coin-' + slug + '-rev.jpg',
    credit: museum + ' · ' + accession + ' · CC0',
    url: museum === met ? collection + record : cleveland + record + '.a',
    reverseUrl: museum === met ? collection + record : cleveland + record + '.b'
  }
}

export const coins = [
  object('constantine', met, '2025.830.1', '920945', {
    year: 330,
    title: 'Solidus of Constantine I',
    date: '313–315 CE',
    material: 'Gold',
    details: 'Roman Empire · 4.47 g',
    caption: 'Constantine wears a wreath tied behind his head. This portrait predates the dedication of Constantinople in 330 by at least fifteen years.',
    reverseCaption: 'A seated figure and the standing emperor meet at a globe. Look below their feet for the letters PTR.',
    note: 'The coin shows how Constantine presented himself before the new capital was dedicated. The arrival scene in the model is an interpretation.'
  }),
  object('theodosius', cma, '1968.54', '1968.54', {
    year: 413,
    title: 'Solidus of Theodosius II',
    date: '408–425 CE',
    material: 'Gold',
    details: 'Constantinople · 23 mm',
    caption: 'Theodosius II looks straight out at the viewer. Two rows of pearls curve across his helmet. The capital’s new land walls took shape during his reign.',
    reverseCaption: 'The larger seated emperor is Theodosius II. Beside him sits the much smaller Valentinian III. Look for CONOB along the lower edge.',
    note: 'The year 413 refers to the land walls. The museum gives a broader date range for this coin.'
  }),
  object('justinian', cma, '1968.55', '1968.55', {
    year: 537,
    title: 'Solidus of Justinian I',
    date: 'c. 545–565 CE',
    material: 'Gold',
    details: 'Constantinople · 20 mm · 4.5 g',
    caption: 'A tiny cross surmounts the orb beside Justinian’s face. This gold portrait was struck after the dedication of Hagia Sophia in 537.',
    reverseCaption: 'A winged angel carries a tall cross and an orb. Look between the letters of CONOB and the angel’s feet for the thin line of ground.',
    note: 'The museum dates the coin to the later years of Justinian’s reign. The range spans the failure of the first dome and its rebuilding.'
  }),
  object('basil', cma, '1968.62', '1968.62', {
    year: 989,
    title: 'Nomisma of Basil II and Constantine VIII',
    date: '977–1025 CE',
    material: 'Gold',
    details: 'Constantinople · 26 mm',
    caption: 'Christ faces the viewer with a decorated book. Look closely at the three beaded borders. Turn the coin over to find the two emperors.',
    reverseCaption: 'The bearded Basil II appears on the left and his brother Constantine VIII on the right. They share the shaft of a cross.',
    note: 'The 989 earthquake occurred within the museum’s date range. The coin carries no scene of the damage.'
  }),
  object('john', cma, '1974.109', '1974.109', {
    year: 1453,
    title: 'Portrait medal of John VIII',
    date: 'c. 1438–1439',
    material: 'Lead',
    details: 'Pisanello · 104 mm',
    caption: 'A Greek inscription frames John VIII and his high, pointed hat. Pisanello made this design to commemorate the emperor’s visit to Ferrara in 1438.',
    reverseCaption: 'John appears on horseback in a rocky landscape. His distinctive hat makes him easy to recognise in the much smaller scene.',
    note: 'This commemorative medal predates the siege of 1453. John VIII died in 1448. His successor Constantine XI was the last Byzantine emperor.'
  }),
  object('mehmed', met, '1975.1.1264', '461519', {
    year: 1478,
    title: 'Portrait medal of Mehmed II',
    date: 'Model of 1480 · later cast',
    material: 'Bronze',
    details: 'Bertoldo di Giovanni · 94 mm · 321.66 g',
    caption: 'Bertoldo based the sultan’s profile on a medal by Gentile Bellini. Raised folds in the turban catch the light above his face.',
    reverseCaption: 'A procession of horses pulls a triumphal chariot. The artist borrowed the imagery of ancient Rome to celebrate the Ottoman ruler.',
    note: 'The design followed the first building campaign at Topkapı. This Italian portrait medal was intended for display as a commemorative gift.'
  })
]
