// Route order and writing. Use a news ID for announcements or a direct link for people.
export const islands = {
  gaming: {
    label: 'Gaming',
    name: 'Spawn Point',
    text: [
      'I wanted to be an architect. I ',
      { photos: 'spent hours' },
      ' designing houses in video games. Each one was a little aesthetic optimisation problem. I’d carefully plan entire cities to look like they’d grown on their own. Half the fun was zooming out to admire them.',
    ],
  },
  cpp: {
    label: 'Tinkering',
    name: 'Foundry Bay',
    text: [
      'I started teaching myself computer graphics to figure out how those worlds ended up on my screen. Once I’d written my own renderer, I could pick any pixel and work out exactly why it was that colour.',
    ],
    projects: [
      { id: 'ini-parser', title: 'INI parser', date: '2019-06' },
      { id: 'o4-compiler', title: 'C compiler', date: '2020-02' },
    ],
  },
  learning: {
    label: 'Learning',
    name: 'Gradient Pass',
    text: [
      'I could follow every calculation in a neural network and still have no idea why it worked. It felt like a new branch of natural science, except people had built the thing I wanted to study. So I started a PhD.',
    ],
  },
  weights: {
    label: 'Weights',
    name: 'Bilinear Peaks',
    text: [
      'I wanted to know how much of a neural network I could reverse engineer from its weights alone. With bilinear layers, I could trace how the network combines pairs of features to build new ones.',
    ],
  },
  geometry: {
    label: 'Geometry',
    name: 'Manifold Arch',
    text: [
      'How do you take a neural network apart without losing what you’re trying to explain? That led me to ',
      { id: 'compinterp', label: 'compositional interpretability' },
      ' with ',
      { label: 'Ward Gauderis', link: 'https://wardgauderis.github.io/' },
      '. I built a ',
      { id: 'bae-explorer', label: 'viewer' },
      ' for bilinear autoencoder latents. I also got into mentoring with Ward and Logan Riggs, twice at ',
      { id: 'mars', label: 'MARS' },
      ' and once at ',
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
    text: [
      'Lately, I’ve been building monitors that use a model’s internal signals to catch misuse as it happens.',
    ],
  },
} as const
export type Island = keyof typeof islands
