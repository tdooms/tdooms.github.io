// Route order and writing. Inline links use the filenames in content/news.
export const islands = {
  gaming: {
    label: 'Gaming',
    name: 'Spawn Point',
    text: [
      'I grew up in Antwerp and wanted to be an architect. Depending on the game, I’d spend hours ',
      { photos: 'at the computer' },
      ' designing houses, laying out entire cities or theorycrafting builds.',
    ],
  },
  cpp: {
    label: 'Tinkering',
    name: 'Foundry Bay',
    text: [
      'I wrote a ray tracer in C++ and got into template metaprogramming. For a while I knew the entire standard library by heart. My team took ',
      { id: 'cscbe', label: 'third place' },
      ' in Cyber Security Challenge Belgium.',
    ],
    projects: [
      { id: 'ini-parser', title: 'C++ INI parser', date: '2019-06' },
      { id: 'o4-compiler', title: 'C compiler', date: '2020-02' },
    ],
  },
  learning: {
    label: 'Learning',
    name: 'Gradient Pass',
    text: [
      'Neural networks were the first thing I’d seen people build and then have to study like a natural phenomenon. They seemed so fundamental that I wanted to spend my PhD figuring out how they work and why.',
    ],
  },
  weights: {
    label: 'Weights',
    name: 'Bilinear Peaks',
    text: [
      'At MATS, I could see individual pen strokes in the weights of a digit classifier. That work on bilinear layers earned a ',
      { id: 'iclr25', label: 'spotlight at ICLR' },
      '. I later helped teach an ',
      { id: 'ecml', label: 'ECML tutorial' },
      ' on the evolution of interpretability.',
    ],
  },
  geometry: {
    label: 'Geometry',
    name: 'Manifold Arch',
    text: [
      'Ward Gauderis and I share our work on the geometry of language models at ',
      { id: 'compinterp', label: 'CompInterp' },
      '. I built a ',
      { id: 'bae-explorer', label: '3D viewer' },
      ' for bilinear autoencoder latents. I mentored students with Logan Riggs at ',
      { id: 'mars', label: 'MARS' },
      ' and ',
      { id: 'mentoring', label: 'Pivotal' },
      '.',
    ],
  },
  'life-sciences': {
    label: 'Life sciences',
    name: 'Helix Grove',
    text: [
      'I joined ',
      { id: 'fellowship', label: 'Goodfire' },
      ' and started applying interpretability to the life sciences. ',
      { id: 'evee-time', label: 'TIME' },
      ' covered my work with Mayo Clinic on genetic variants. I also worked on peptide design with Basecamp Research.',
    ],
  },
  safety: {
    label: 'Safety',
    name: 'Cape Sentinel',
    text: ['Can I spot unsafe behaviour inside a model even when its answers look harmless?'],
  },
} as const
export type Island = keyof typeof islands
