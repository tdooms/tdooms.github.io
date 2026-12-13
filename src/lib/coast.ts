import headlands from '@/assets/map/headlands.avif'
import headlandsNight from '@/assets/map/headlandsNight.avif'
import banks from '@/assets/map/banks.avif'
import banksNight from '@/assets/map/banksNight.avif'

// Share the sprite bounds between the map and each paper's return link.
// Coordinates are measured on the original 1280 × 1600 chart.
const ridge = { day: headlands, night: headlandsNight, small: 592 }
const bank = { day: banks, night: banksNight, small: 496 }

function scene(
  image: typeof ridge,
  [top, bottom]: [number, number],
  [cx, cy, width]: [number, number, number],
  [x, y]: [number, number],
  course?: string,
) {
  return { image, top, bottom, cx, cy, width, x, y, course }
}

// Each scene has a vertical crop, a bottom centre and width on the map,
// a label position and (except at the last stop) a path to the next harbour.
export const scenes = {
  gaming: scene(ridge, [0, 522], [360, 361, 624], [350, 402], 'M594 386 C717 386 679 476 735 502'),
  cpp: scene(
    bank,
    [0, 500],
    [990, 488, 466],
    [1004, 531],
    'M735 502 C863 561 774 626 661 659 S529 745 471 766',
  ),
  learning: scene(
    bank,
    [500, 903],
    [300, 738, 492],
    [276, 783],
    'M471 766 C349 811 421 877 550 907 S655 963 728 984',
  ),
  weights: scene(
    ridge,
    [522, 1056],
    [875, 955, 680],
    [929, 999],
    'M728 984 C858 1022 659 1069 621 1119 S567 1174 521 1201',
  ),
  geometry: scene(
    ridge,
    [1056, 1536],
    [298, 1170, 514],
    [300, 1215],
    'M521 1201 C426 1256 551 1319 682 1352',
  ),
  'life-sciences': scene(
    bank,
    [903, 1370],
    [956, 1330, 524],
    [985, 1372],
    'M682 1352 C822 1387 812 1507 654 1532',
  ),
  safety: scene(bank, [1370, 1774], [410, 1510, 570], [385, 1551]),
}
export type IslandId = keyof typeof scenes
