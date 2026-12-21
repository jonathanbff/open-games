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
]
