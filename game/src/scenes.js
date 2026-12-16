// The three Salt & Pine scenes and their seven planted differences each.
// Coordinates are panel-local (600x664): the same point is the hit target on
// the left picture and on the right picture. `a` describes the left panel,
// `b` the right panel; art.js draws exactly these changes and nothing else
// differs between the two sides. Hit radii shrink as the scenes get harder.
// A difference whose visible change spans more than one hit circle (a tall
// awning stripe, a swinging telescope tube) lists extra `points` along its
// body, so clicking anywhere on the changed object itself always counts.

export const SCENES = [
  {
    id: 'morning-market',
    title: 'Morning Market',
    subtitle: '晨市 · the stalls are opening',
    difficulty: 'Easy',
    hitRadius: 28,
    ringRadius: 33,
    diffs: [
      { id: 'bunting-flag', x: 300, y: 86, a: 'the middle bunting flag is red', b: 'the middle bunting flag is teal' },
      { id: 'awning-stripe', x: 136, y: 244, points: [[136, 220], [139, 270]], a: 'one awning stripe is cream', b: 'that stripe is rose pink' },
      { id: 'chalk-price', x: 295, y: 475, a: 'the chalk board price is 3 per kg', b: 'the chalk board price is 8 per kg' },
      { id: 'lemon-in-oranges', x: 255, y: 542, a: 'every fruit in the crate is an orange', b: 'one fruit in the crate is a lemon' },
      { id: 'cat-collar', x: 125, y: 533, a: 'the market cat wears a red collar', b: 'the market cat wears a teal collar' },
      { id: 'bicycle-flower', x: 512, y: 520, a: 'the bicycle basket holds a red flower', b: 'the bicycle basket holds a white flower' },
      { id: 'herb-pot', x: 78, y: 618, points: [[78, 604]], a: 'the front herb pot is terracotta', b: 'the front herb pot is blue' },
    ],
  },
  {
    id: 'harbor-at-dusk',
    title: 'Harbor at Dusk',
    subtitle: '暮港 · the boats are coming in',
    difficulty: 'Medium',
    hitRadius: 24,
    ringRadius: 30,
    diffs: [
      { id: 'lighthouse-band', x: 110, y: 252, points: [[98, 226], [122, 226], [96, 254], [124, 254]], a: 'the lighthouse middle band is red', b: 'the lighthouse middle band is teal' },
      { id: 'moon-bite', x: 522, y: 82, points: [[504, 84], [530, 62], [544, 84]], a: 'the moon is full', b: 'the moon has a bite taken out of it' },
      { id: 'gull-count', x: 405, y: 140, points: [[388, 134], [422, 134]], a: 'five gulls cross the sky', b: 'four gulls cross the sky' },
      { id: 'sail-stripe', x: 350, y: 370, a: 'the middle sail carries an orange stripe', b: 'the middle sail carries a violet stripe' },
      { id: 'buoy-colour', x: 512, y: 485, points: [[512, 497]], a: 'the harbour buoy is red', b: 'the harbour buoy is yellow' },
      { id: 'string-light', x: 300, y: 542, a: 'every pier bulb glows warm', b: 'one pier bulb glows green' },
      { id: 'cat-tail', x: 170, y: 578, points: [[176, 550], [168, 606]], a: 'the bollard cat curls its tail round its side', b: 'the bollard cat holds its tail upright' },
    ],
  },
  {
    id: 'pine-observatory',
    title: 'Pine Observatory',
    subtitle: '松间天文台 · first stars over the pines',
    difficulty: 'Hard',
    hitRadius: 20,
    ringRadius: 27,
    diffs: [
      { id: 'constellation-star', x: 168, y: 118, a: 'the dipper has all seven stars', b: 'one dipper star is missing' },
      { id: 'dome-beacon', x: 250, y: 292, a: 'the dome beacon glows red', b: 'the dome beacon glows green' },
      { id: 'owl-eyes', x: 478, y: 196, a: 'the owl watches with open eyes', b: 'the owl has its eyes shut' },
      { id: 'firefly-count', x: 330, y: 345, a: 'a firefly hovers by the pines', b: 'that firefly is gone' },
      { id: 'telescope-angle', x: 433, y: 439, points: [[465, 401], [478, 417], [454, 414], [463, 426], [442, 426], [449, 434], [420, 452], [398, 478], [391, 470]], a: 'the tripod telescope aims high', b: 'the tripod telescope aims lower' },
      { id: 'tent-window', x: 122, y: 552, a: 'the tent window is lit', b: 'the tent window is dark' },
      { id: 'camp-mug', x: 352, y: 612, points: [[365, 609]], a: 'the mug on the log is red', b: 'the mug on the log is teal' },
    ],
  },
];

export const TOTAL_DIFFS = SCENES.reduce((sum, scene) => sum + scene.diffs.length, 0);
