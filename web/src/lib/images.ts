// Photos from Unsplash (free to use under the Unsplash License, https://unsplash.com/license).
// Loaded from Unsplash's CDN, resized on the fly. Swap these for your own team/truck
// photos when you have them - real photos of your crew build the most trust.
const u = (id: string, w: number, h?: number) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=70&w=${w}${h ? `&h=${h}` : ''}`

const ids = {
  packingHome: '1714647211902-bb711d643a17', // person packing boxes in a living room
  boxWall: '1757837593538-b4a8654132f1', // room full of stacked cartons
  handover: '1566576721346-d4a3b4eaeb55', // handing over a sealed box
  packedRoom: '1624137527136-66e631bdaa0e', // stack of sealed cartons
  truck: '1783473007464-1dbf2ff30dec', // moving truck, crew carrying furniture
  supplies: '1769355104335-acef3aa4c9b6', // cartons and packing material
  boxesStreet: '1586781383963-8e66f88077ec', // cartons stacked on a trolley
  newHome: '1730154838368-c37b1fdebcf6', // boxes in the new home
}

// Keep the crop consistent while letting the browser select a width for its display.
export function photo(src: string, sizes: string) {
  const url = new URL(src)
  const width = Number(url.searchParams.get('w'))
  const height = Number(url.searchParams.get('h'))
  const srcSet = [240, 360, 480, 640, 900, 1280, width]
    .filter((w, i, all) => w <= width && all.indexOf(w) === i)
    .map(w => {
      url.searchParams.set('w', String(w))
      if (height) url.searchParams.set('h', String(Math.round(height * w / width)))
      return url.href + ' ' + w + 'w'
    }).join(', ')
  return { src, srcSet, sizes, decoding: 'async' as const }
}

export const img = {
  heroBg: u(ids.packingHome, 1800, 1000),
  heroProof: u('1786026632781-5d580ee117c6', 600, 450), // packer labelling a carton
  packingMain: u(ids.handover, 900, 1000),
  packingSmall: u(ids.supplies, 600, 450),
  aboutHero: u(ids.truck, 1800, 900),
  aboutStory: u(ids.packedRoom, 900, 1000),
  gallery: [
    { src: u(ids.handover, 700, 520), alt: 'Sealed carton handed over to the customer', label: 'Careful packing' },
    { src: u(ids.boxWall, 700, 520), alt: 'Room full of packed and labelled cartons', label: 'Room-wise labelling' },
    { src: u(ids.truck, 700, 520), alt: 'Moving truck being loaded outside a building', label: 'Safe loading' },
    { src: u(ids.newHome, 700, 520), alt: 'Cartons unloaded in the new home', label: 'Delivered & unpacked' },
  ],
  storage: u(ids.boxesStreet, 700, 520),
}
