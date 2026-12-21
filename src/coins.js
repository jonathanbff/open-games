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
]
