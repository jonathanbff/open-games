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
]
