// Print the six objects as a Markdown study sheet. Redirect to a file at
// the repository root for local image links, e.g. node checks/cabinet.mjs > COINS.md
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { coins } from '../src/coins.js'

const output = ['# Faces of the imperial city', '',
  'Compare the inscription, gesture and objects held on each side. The portraits are shown at different magnifications. The tour year marks the associated event.', '']
const objects = new Set()
for (const coin of coins) {
  assert(!objects.has(coin.credit), 'Duplicate accession ' + coin.credit)
  objects.add(coin.credit)
  for (const side of [coin.image, coin.reverse]) {
    assert(/^art\/coin-[\w-]+\.jpg$/.test(side) && existsSync('public/' + side), side)
  }
  const image = (caption, path) => '![' + caption + ' of ' + coin.title + '](public/' + path + ')'
  const cell = value => value.replaceAll('|', '\\|')
  output.push('## ' + coin.title, '', [coin.date, coin.material, coin.details].join(' · '), '',
    '| [Obverse](' + coin.url + ') | [Reverse](' + coin.reverseUrl + ') |',
    '| --- | --- |',
    '| ' + image('Obverse',coin.image) + ' | ' + image('Reverse',coin.reverse) + ' |',
    '| ' + cell(coin.caption) + ' | ' + cell(coin.reverseCaption) + ' |', '',
    coin.credit, '', '**Tour year ' + coin.year + '** · ' + coin.note, '')
}
console.log(output.join('\n'))
