import base from '../epic.config.mjs'

// The siege insert needs a gap in the wall, visible only on this camera path.
export default {
  ...base,
  optimizeDeps: { entries: ['checks/film.html'], include: ['three'] },
  plugins: [{
    name: 'last-witness',
    enforce: 'pre',
    transform(src, id) {
      if (id.endsWith('/src/boulevard.js')) {
        const gate = 'if(abs(u)<8)continue'
        if (!src.includes(gate)) throw Error('The wall layout changed. Review the siege framing.')
        return src.replace(gate, 'if(abs(u)<8||abs(u-45)<28)continue')
      }
    },
    load(id) {
      if (id.endsWith('/checks/film.js')) return "import './witness-film/director.js'"
    }
  }, ...base.plugins]
}
