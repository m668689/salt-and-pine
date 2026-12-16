// Salt & Pine scene art: three pictures drawn entirely with canvas 2D paths,
// no image assets. Each scene function takes a `variant` ('a' for the left
// panel, 'b' for the right) and draws the identical picture except for the
// seven planted differences listed in scenes.js. Glows and halos are always
// drawn the same way on both sides, so a difference is never just a missing
// halo. All coordinates are panel-local, 600x664.

import { streamRng } from './random.js';

// ---------- small drawing helpers ----------

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function glow(ctx, x, y, r, colour, alpha = 0.35) {
  // Fade to the same colour at zero alpha, never to transparent black,
  // which would grey the halo where it meets a bright sky.
  const n = Number.parseInt(colour.slice(1), 16);
  const faded = `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},0)`;
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, faded);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function skyGradient(ctx, stops, height = 664) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  for (const [at, colour] of stops) gradient.addColorStop(at, colour);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 600, height);
}

function pine(ctx, x, baseY, height, colour, trunk = '#4a3421') {
  const w = height * 0.42;
  rect(ctx, x - 4, baseY - height * 0.12, 8, height * 0.12, trunk);
  for (let tier = 0; tier < 3; tier += 1) {
    const tierBase = baseY - height * 0.08 - tier * height * 0.26;
    const tierWidth = w * (1 - tier * 0.24);
    poly(ctx, [
      [x - tierWidth / 2, tierBase],
      [x + tierWidth / 2, tierBase],
      [x, tierBase - height * 0.42],
    ], colour);
    // a moonlit rim along each tier's left edge, so the tree's silhouette
    // stays readable in the dark scene even at thumbnail size
    line(ctx, x - tierWidth / 2, tierBase, x, tierBase - height * 0.42, 'rgba(150,200,165,0.38)', 2);
  }
}

/**
 * A moon with a real phase: the lit disc is clipped by an offset shadow
 * circle, so a crescent or a bitten moon has a clean curved terminator and
 * the sky (and stars) show through the dark part — never a dark disc
 * pasted on top. `cut` is null for a full moon.
 */
function moon(ctx, x, y, r, cut) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (cut) ctx.arc(x + cut[0], y + cut[1], cut[2], 0, Math.PI * 2);
  ctx.clip('evenodd');
  circle(ctx, x, y, r, '#f6ecd7');
  circle(ctx, x - r * 0.34, y - r * 0.3, r * 0.2, '#e3d3ae');
  circle(ctx, x + r * 0.3, y + r * 0.42, r * 0.15, '#e3d3ae');
  circle(ctx, x - r * 0.08, y + r * 0.55, r * 0.11, '#e9dcbc');
  ctx.restore();
}

function cat(ctx, x, y, scale, body, collar, tailUp = false) {
  // A sitting cat, front view: haunches either side, two straight front
  // legs with paws, a lighter chest, head and ears. The tail either curls
  // round its side along the ground or stands upright beside it.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (tailUp) {
    ctx.beginPath();
    ctx.moveTo(20, 42);
    ctx.quadraticCurveTo(40, 26, 38, -6);
    ctx.quadraticCurveTo(37, -26, 30, -40);
    ctx.strokeStyle = body;
    ctx.lineWidth = 9.5;
    ctx.lineCap = 'round';
    ctx.stroke();
    circle(ctx, 30, -41, 5.4, body);
  }
  // haunches and torso
  ellipse(ctx, -19, 32, 15, 19, body);
  ellipse(ctx, 19, 32, 15, 19, body);
  ellipse(ctx, 0, 28, 27, 23, body);
  ellipse(ctx, 0, 2, 20, 27, body);
  ellipse(ctx, 0, 8, 11.5, 19, 'rgba(255,244,220,0.20)'); // chest patch
  if (!tailUp) {
    // the curled tail wraps round the front of the haunch, outlined so the
    // curl reads against the body instead of hiding behind it
    ctx.beginPath();
    ctx.arc(23, 33, 17, Math.PI * 0.85, Math.PI * 2.1);
    ctx.strokeStyle = 'rgba(20,14,8,0.30)';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(23, 33, 17, Math.PI * 0.85, Math.PI * 2.1);
    ctx.strokeStyle = body;
    ctx.lineWidth = 8.4;
    ctx.stroke();
  }
  // front legs, outlined so they read against the torso, ending in paws
  for (const legX of [-10, 10]) {
    roundRect(ctx, legX - 6, 14, 12, 30, 6, body);
    line(ctx, legX - 6, 20, legX - 6, 42, 'rgba(20,14,8,0.28)', 1.8);
    line(ctx, legX + 6, 20, legX + 6, 42, 'rgba(20,14,8,0.28)', 1.8);
    ellipse(ctx, legX, 46, 8.6, 5.2, body);
    line(ctx, legX - 3, 43, legX - 3, 48, 'rgba(20,14,8,0.35)', 1.4);
    line(ctx, legX + 3, 43, legX + 3, 48, 'rgba(20,14,8,0.35)', 1.4);
  }
  circle(ctx, 0, -30, 19, body);
  poly(ctx, [[-17, -40], [-13, -58], [-3, -46]], body);
  poly(ctx, [[17, -40], [13, -58], [3, -46]], body);
  poly(ctx, [[-14, -43], [-12, -52], [-6, -45]], '#e8a2a2');
  poly(ctx, [[14, -43], [12, -52], [6, -45]], '#e8a2a2');
  // face
  ellipse(ctx, -7, -32, 3.2, 4.4, '#22301f');
  ellipse(ctx, 7, -32, 3.2, 4.4, '#22301f');
  poly(ctx, [[-3, -24], [3, -24], [0, -20]], '#c96f6f');
  line(ctx, -16, -22, -26, -24, 'rgba(34,48,31,0.55)', 1.4);
  line(ctx, 16, -22, 26, -24, 'rgba(34,48,31,0.55)', 1.4);
  // collar with a bell
  ctx.beginPath();
  ctx.arc(0, -16, 15, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = collar;
  ctx.lineWidth = 6;
  ctx.stroke();
  circle(ctx, 0, -2, 4.5, '#f2c14e');
  ctx.restore();
}

// ---------- Scene 1: Morning Market ----------

function drawMarket(ctx, variant, seed) {
  const b = variant === 'b';
  skyGradient(ctx, [[0, '#f7d9a8'], [0.45, '#f9e8c4'], [0.72, '#f3e3bd']]);
  // the morning sun: one soft disc in a diffuse glow, no concentric ring
  // that could be mistaken for a found-difference marker
  glow(ctx, 522, 78, 132, '#ffdf9e', 0.85);
  circle(ctx, 522, 78, 31, '#ffdf8e');
  ellipse(ctx, 512, 68, 13, 9, 'rgba(255,248,220,0.75)', -0.6);

  // distant rooftops behind the stalls
  const roofs = [[-10, 238, 120, 90], [95, 218, 130, 110], [215, 244, 110, 84], [318, 212, 128, 116], [438, 240, 120, 88], [545, 222, 90, 106]];
  for (const [x, y, w, h] of roofs) {
    rect(ctx, x, y, w, h, '#e3c39a');
    poly(ctx, [[x - 6, y], [x + w + 6, y], [x + w / 2, y - 34]], '#b4654a');
    for (let wy = y + 18; wy < y + h - 12; wy += 30) {
      for (let wx = x + 14; wx < x + w - 16; wx += 34) rect(ctx, wx, wy, 15, 19, '#8a6a4d');
    }
  }

  // bunting: two swags of flags across the top; the middle flag is a difference
  const flagColours = ['#d95f43', '#2e8b7a', '#f2c14e', '#4a7fb5', '#e58bb1'];
  ctx.beginPath();
  ctx.moveTo(-6, 30);
  ctx.quadraticCurveTo(300, 118, 606, 30);
  ctx.strokeStyle = 'rgba(90,64,40,0.8)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  for (let i = 0; i < 11; i += 1) {
    const t = (i + 0.5) / 11;
    const x = (1 - t) * (1 - t) * -6 + 2 * (1 - t) * t * 300 + t * t * 606;
    const y = (1 - t) * (1 - t) * 30 + 2 * (1 - t) * t * 118 + t * t * 30;
    let colour = flagColours[i % flagColours.length];
    if (i === 5) colour = b ? '#2e8b7a' : '#d93b2e'; // difference: bunting-flag
    poly(ctx, [[x - 17, y], [x + 17, y], [x, y + 36]], colour);
  }

  // cobbled ground
  rect(ctx, 0, 470, 600, 194, '#cbb490');
  const rng = streamRng(seed, 'market-cobbles');
  for (let row = 0; row < 6; row += 1) {
    const y = 492 + row * 30;
    for (let x = (row % 2) * 26 - 10; x < 610; x += 54) {
      ellipse(ctx, x + rng() * 8, y, 25, 11, row % 2 ? '#c2a87f' : '#d6bd97');
    }
  }
  ellipse(ctx, 300, 640, 290, 26, 'rgba(120,90,50,0.18)');

  // ----- left stall: fruit -----
  rect(ctx, 62, 268, 10, 212, '#7a5230');
  rect(ctx, 252, 268, 10, 212, '#7a5230');
  rect(ctx, 52, 392, 222, 18, '#8a5f38');
  rect(ctx, 52, 410, 222, 58, '#a06a3e');
  for (let x = 66; x < 268; x += 28) line(ctx, x, 414, x, 464, 'rgba(80,50,25,0.35)', 2);
  // fruit rows on the counter
  const fruitRows = [
    { y: 378, colours: ['#e8862e', '#d93b2e', '#f2c14e', '#8fbf4d'] },
    { y: 356, colours: ['#d93b2e', '#f2c14e', '#e8862e', '#c94f7c'] },
  ];
  for (const row of fruitRows) {
    for (let i = 0; i < 9; i += 1) {
      const x = 74 + i * 23;
      circle(ctx, x, row.y, 12, row.colours[i % row.colours.length]);
      ellipse(ctx, x + 4, row.y - 11, 5, 3, '#5d8a3c', -0.6);
    }
  }
  // striped awning; one stripe is a difference
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(42, 214);
  ctx.lineTo(282, 214);
  ctx.lineTo(262, 278);
  ctx.lineTo(62, 278);
  ctx.closePath();
  ctx.clip();
  for (let i = 0; i < 9; i += 1) {
    let colour = i % 2 ? '#f6ecd7' : '#d95f43';
    if (i === 3) colour = b ? '#e58bb1' : '#f6ecd7'; // difference: awning-stripe
    rect(ctx, 42 + i * 27, 208, 27, 78, colour);
  }
  ctx.restore();
  for (let i = 0; i < 9; i += 1) {
    let colour = i % 2 ? '#f6ecd7' : '#d95f43';
    if (i === 3) colour = b ? '#e58bb1' : '#f6ecd7';
    ctx.beginPath();
    ctx.arc(75 + i * 22.2, 278, 11.5, 0, Math.PI);
    ctx.fillStyle = colour;
    ctx.fill();
  }
  line(ctx, 42, 214, 282, 214, '#a34a32', 5);

  // hanging scale from the left stall's right post
  line(ctx, 262, 292, 322, 292, '#5a4632', 4);
  line(ctx, 292, 292, 292, 306, '#5a4632', 3);
  for (const panX of [268, 316]) {
    line(ctx, panX, 292, panX - 13, 326, 'rgba(90,70,50,0.8)', 1.6);
    line(ctx, panX, 292, panX + 13, 326, 'rgba(90,70,50,0.8)', 1.6);
    ctx.beginPath();
    ctx.arc(panX, 326, 16, 0, Math.PI);
    ctx.fillStyle = '#b08a4f';
    ctx.fill();
  }
  circle(ctx, 268, 320, 8, '#e8862e');
  circle(ctx, 278, 322, 7, '#e8862e');
  rect(ctx, 308, 314, 15, 11, '#6b6f76');

  // ----- right stall: bread and jars -----
  rect(ctx, 362, 262, 10, 218, '#6d4a2c');
  rect(ctx, 552, 262, 10, 218, '#6d4a2c');
  rect(ctx, 352, 388, 222, 18, '#7d5533');
  rect(ctx, 352, 406, 222, 62, '#916239');
  for (let x = 366; x < 568; x += 28) line(ctx, x, 410, x, 464, 'rgba(70,44,22,0.35)', 2);
  // shelves with jars
  rect(ctx, 368, 330, 190, 8, '#7d5533');
  const jarColours = ['#c94f7c', '#e8862e', '#8fbf4d', '#b4654a', '#f2c14e', '#7a4a8b'];
  for (let i = 0; i < 6; i += 1) {
    const x = 384 + i * 31;
    roundRect(ctx, x, 298, 22, 32, 5, jarColours[i]);
    rect(ctx, x + 2, 292, 18, 8, '#5a4632');
    ellipse(ctx, x + 7, 308, 4, 8, 'rgba(255,255,255,0.35)');
  }
  // loaves on the counter
  for (let i = 0; i < 5; i += 1) {
    const x = 382 + i * 42;
    ellipse(ctx, x, 376, 19, 12, '#d9a05b');
    line(ctx, x - 9, 368, x - 3, 376, '#b57e3e', 2.5);
    line(ctx, x + 1, 367, x + 7, 375, '#b57e3e', 2.5);
  }
  // teal-striped awning
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(340, 206);
  ctx.lineTo(584, 206);
  ctx.lineTo(564, 266);
  ctx.lineTo(360, 266);
  ctx.closePath();
  ctx.clip();
  for (let i = 0; i < 10; i += 1) rect(ctx, 340 + i * 25, 200, 25, 74, i % 2 ? '#f6ecd7' : '#2e8b7a');
  ctx.restore();
  for (let i = 0; i < 10; i += 1) {
    ctx.beginPath();
    ctx.arc(372 + i * 21.5, 266, 11, 0, Math.PI);
    ctx.fillStyle = i % 2 ? '#f6ecd7' : '#2e8b7a';
    ctx.fill();
  }
  line(ctx, 340, 206, 584, 206, '#1f6a5a', 5);

  // chalk price board between the stalls; the digit is a difference
  poly(ctx, [[272, 515], [262, 548], [278, 548], [288, 515]], '#6d4a2c');
  poly(ctx, [[340, 515], [350, 548], [334, 548], [324, 515]], '#6d4a2c');
  roundRect(ctx, 258, 385, 96, 132, 6, '#5a4632');
  roundRect(ctx, 266, 393, 80, 116, 4, '#2f3b36');
  ctx.fillStyle = '#e9e2c8';
  ctx.textAlign = 'center';
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText('TODAY', 306, 426);
  line(ctx, 282, 438, 330, 438, 'rgba(233,226,200,0.6)', 2);
  // No item word on the board: the orange crate in front of it already says
  // what is for sale, and a word here would sit under the found ring and its
  // badge and read as broken text. Just the price, centred as one group.
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText(b ? '8' : '3', 289, 490); // difference: chalk-price
  ctx.font = '16px Georgia, serif';
  ctx.fillText('/ kg', 319, 490);

  // orange crate, front centre; one fruit is a difference
  poly(ctx, [[188, 522], [338, 522], [326, 602], [200, 602]], '#a06a3e');
  for (let i = 0; i < 4; i += 1) line(ctx, 196 + i * 4, 540 + i * 17, 330 - i * 4, 540 + i * 17, 'rgba(80,50,25,0.4)', 3);
  const crateFruit = [
    [216, 518], [244, 512], [272, 518], [300, 512], [322, 520],
    [230, 542], [255, 542], [284, 542], [310, 544],
  ];
  crateFruit.forEach(([x, y], i) => {
    const colour = i === 6 && b ? '#f5d13d' : '#e8862e'; // difference: lemon-in-oranges
    circle(ctx, x, y, 15, colour);
    ellipse(ctx, x - 5, y - 6, 5, 3.4, 'rgba(255,255,255,0.45)', -0.6);
    ellipse(ctx, x + 5, y - 14, 6, 3.4, '#5d8a3c', -0.5);
  });
  // apple crate to its right
  poly(ctx, [[352, 548], [462, 548], [452, 616], [362, 616]], '#8a5f38');
  for (let i = 0; i < 3; i += 1) line(ctx, 358 + i * 3, 566 + i * 17, 456 - i * 3, 566 + i * 17, 'rgba(70,44,22,0.4)', 3);
  const apples = [[378, 544], [404, 538], [430, 544], [390, 564], [418, 564]];
  for (const [x, y] of apples) {
    circle(ctx, x, y, 14, '#c93b30');
    ellipse(ctx, x - 5, y - 6, 4.6, 3, 'rgba(255,255,255,0.5)', -0.6);
    line(ctx, x, y - 13, x + 3, y - 19, '#5a4632', 2.4);
  }

  // the market cat under the left stall; its collar is a difference
  ellipse(ctx, 126, 596, 42, 9, 'rgba(90,64,40,0.28)');
  cat(ctx, 125, 548, 0.92, '#5b4a3a', b ? '#2e8b7a' : '#d93b2e'); // difference: cat-collar

  // Potted herbs in the front row, drawn after the cat so no leaf hides
  // behind it; the front-left pot's colour is a difference. The second pot
  // sits beside the orange crate, so the cat reads as sitting on the
  // cobbles rather than stacked on a pot. Every leaf is rooted in the soil:
  // its stem runs from a point spread across the soil surface to the leaf,
  // and the leaf's inner tip reaches back into the soil, with the pot rim
  // drawn over the root ends — the plant grows out of the pot, never floats
  // above it or leaves the pot looking empty.
  const pots = [
    { x: 170, y: 624, colour: '#b4654a' },
    { x: 78, y: 618, colour: b ? '#4a7fb5' : '#b4654a' }, // difference: herb-pot
  ];
  // [tilt from upright, leaf length, leaf half-width], centre leaf tallest
  const herbLeaves = [
    [-1.0, 27, 5], [-0.66, 31, 5.4], [-0.33, 34, 5.6], [0, 37, 5.8],
    [0.33, 34, 5.6], [0.66, 31, 5.4], [1.0, 27, 5],
  ];
  for (const pot of pots) {
    const soilY = pot.y - 17;
    herbLeaves.forEach(([tilt, length, halfWidth], i) => {
      const angle = -Math.PI / 2 + tilt;
      const rootX = pot.x + tilt * 7; // roots spread across the soil
      const centreX = rootX + Math.cos(angle) * (length / 2 - 2);
      const centreY = soilY + Math.sin(angle) * (length / 2 - 2);
      line(ctx, rootX, soilY, centreX, centreY, '#3e662e', 2.6); // stem
      ellipse(ctx, centreX, centreY, halfWidth, length / 2, i % 2 ? '#4d7c3a' : '#5d8a3c', tilt);
    });
    poly(ctx, [[pot.x - 20, pot.y - 14], [pot.x + 20, pot.y - 14], [pot.x + 15, pot.y + 20], [pot.x - 15, pot.y + 20]], pot.colour);
    rect(ctx, pot.x - 22, pot.y - 20, 44, 9, pot.colour);
    ellipse(ctx, pot.x, soilY, 18, 4.6, '#4a3421'); // soil the herbs grow from
  }

  // bicycle leaning at the right edge; a basket flower is a difference
  ctx.beginPath();
  ctx.arc(540, 592, 47, 0, Math.PI * 2);
  ctx.strokeStyle = '#3c4048';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(540, 592, 40, 0, Math.PI * 2);
  ctx.strokeStyle = '#c8ccd2';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    line(ctx, 540, 592, 540 + Math.cos(angle) * 40, 592 + Math.sin(angle) * 40, 'rgba(200,204,210,0.75)', 1.6);
  }
  circle(ctx, 540, 592, 6, '#3c4048');
  line(ctx, 540, 592, 478, 528, '#2e6b57', 6);
  line(ctx, 478, 528, 466, 606, '#2e6b57', 6);
  line(ctx, 466, 606, 540, 592, '#2e6b57', 5);
  line(ctx, 478, 528, 500, 514, '#3c4048', 5);
  line(ctx, 488, 506, 514, 512, '#3c4048', 5);
  ellipse(ctx, 462, 518, 17, 6, '#5d4630', -0.12); // saddle
  line(ctx, 466, 606, 478, 528, '#2e6b57', 5);
  // basket with flowers
  poly(ctx, [[488, 528], [538, 528], [530, 562], [496, 562]], '#b08a4f');
  for (let i = 0; i < 3; i += 1) line(ctx, 492, 538 + i * 9, 534, 538 + i * 9, 'rgba(90,64,40,0.45)', 2.4);
  const flowers = [[499, 521, '#e58bb1'], [512, 519, b ? '#f6ecd7' : '#d93b2e'], [525, 522, '#f2c14e']];
  for (const [x, y, colour] of flowers) {
    for (let p = 0; p < 5; p += 1) {
      const angle = (p / 5) * Math.PI * 2;
      circle(ctx, x + Math.cos(angle) * 7.4, y + Math.sin(angle) * 7.4, 6.1, colour);
    }
    circle(ctx, x, y, 4.2, '#f2c14e');
  }
  ellipse(ctx, 505, 532, 8, 4, '#5d8a3c', 0.5);
  ellipse(ctx, 522, 533, 8, 4, '#4d7c3a', -0.5);
}

// ---------- Scene 2: Harbor at Dusk ----------

function sailboat(ctx, x, y, scale, hull, sail, stripe) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // reflection
  ellipse(ctx, 0, 34, 44, 6, 'rgba(255,180,110,0.18)');
  // mast and sails
  line(ctx, 0, 8, 0, -86, '#4a3421', 4);
  poly(ctx, [[4, -84], [4, -6], [46, -6]], sail);
  if (stripe) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(4, -84);
    ctx.lineTo(4, -6);
    ctx.lineTo(46, -6);
    ctx.closePath();
    ctx.clip();
    rect(ctx, 0, -46, 52, 15, stripe);
    ctx.restore();
  }
  poly(ctx, [[-4, -78], [-4, -6], [-36, -6]], sail);
  poly(ctx, [[0, -86], [20, -80], [0, -74]], '#d95f43');
  // hull
  poly(ctx, [[-48, 4], [52, 4], [38, 26], [-34, 26]], hull);
  rect(ctx, -48, 0, 100, 7, '#f0e2c4');
  circle(ctx, -18, 15, 5, '#f0e2c4');
  circle(ctx, 4, 15, 5, '#f0e2c4');
  circle(ctx, 26, 15, 5, '#f0e2c4');
  ctx.restore();
}

function gull(ctx, x, y, scale, colour = '#f4ead2') {
  ctx.beginPath();
  ctx.arc(x - 11 * scale, y, 11 * scale, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(x + 11 * scale, y, 11 * scale, Math.PI * 1.05, Math.PI * 1.85);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.6 * scale;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawHarbor(ctx, variant, seed) {
  const b = variant === 'b';
  skyGradient(ctx, [[0, '#3b3a6b'], [0.34, '#8a5a7d'], [0.55, '#e08a5a'], [0.66, '#f2b879']]);
  // early stars up top
  const starRng = streamRng(seed, 'harbor-stars');
  for (let i = 0; i < 46; i += 1) {
    const x = starRng() * 600;
    const y = starRng() * 190;
    ctx.globalAlpha = 0.25 + starRng() * 0.6;
    circle(ctx, x, y, 1.4, '#f4ead2');
  }
  ctx.globalAlpha = 1;

  // moon; its bite is a difference, clipped as a true phase so the sky and
  // stars show through. The halo is identical on both sides.
  glow(ctx, 522, 82, 78, '#f4ead2', 0.4);
  // the full moon uses the same clipped path with the shadow circle parked
  // far away, so both panels anti-alias the moon's edge identically
  moon(ctx, 522, 82, 30, b ? [19, -13, 24] : [240, 0, 10]); // difference: moon-bite

  // gulls; one of them is a difference
  const gulls = [[238, 108, 1], [312, 82, 0.8], [405, 140, 1.05], [452, 196, 0.75], [168, 168, 0.85]];
  gulls.forEach(([x, y, s], i) => {
    if (i === 2 && b) return; // difference: gull-count
    gull(ctx, x, y, s);
  });

  // headland silhouette on the right
  poly(ctx, [[600, 356], [600, 268], [528, 300], [468, 338], [430, 356]], '#4a3a5c');

  // sea
  const sea = ctx.createLinearGradient(0, 340, 0, 540);
  sea.addColorStop(0, '#c96f5a');
  sea.addColorStop(0.35, '#7a5a7d');
  sea.addColorStop(1, '#33506b');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 340, 600, 200);
  // sun path glitter
  const glitter = streamRng(seed, 'harbor-glitter');
  for (let i = 0; i < 70; i += 1) {
    const y = 348 + glitter() * 170;
    const spread = 26 + (y - 348) * 0.55;
    const x = 408 + (glitter() - 0.5) * 2 * spread;
    ctx.globalAlpha = 0.25 + glitter() * 0.5;
    rect(ctx, x, y, 10 + glitter() * 22, 2.4, '#ffd9a0');
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 26; i += 1) {
    const y = 352 + glitter() * 176;
    const x = glitter() * 580;
    ctx.globalAlpha = 0.16 + glitter() * 0.25;
    rect(ctx, x, y, 16 + glitter() * 30, 2.2, '#cfe0ea');
  }
  ctx.globalAlpha = 1;

  // lighthouse on its rocks; the middle band and the beam
  poly(ctx, [[8, 470], [52, 408], [128, 398], [182, 446], [196, 486], [0, 492]], '#4c4356');
  poly(ctx, [[40, 452], [92, 420], [150, 440], [168, 478], [30, 482]], '#5d5266');
  ellipse(ctx, 60, 486, 66, 10, 'rgba(240,226,196,0.35)');
  // beam first, identical on both sides
  ctx.save();
  ctx.globalAlpha = 0.2;
  poly(ctx, [[118, 132], [470, 210], [470, 292], [118, 150]], '#ffe9a8');
  ctx.restore();
  glow(ctx, 110, 140, 66, '#ffe9a8', 0.75);
  // tapered tower with bands; the middle band is a difference
  const bands = [
    { y1: 168, y2: 214, colour: '#f0e2c4' },
    { y1: 214, y2: 262, colour: '#d95f43' },
    { y1: 262, y2: 312, colour: '#f0e2c4' },
    { y1: 312, y2: 364, colour: '#d95f43' },
    { y1: 364, y2: 424, colour: '#f0e2c4' },
  ];
  bands.forEach((band, i) => {
    const t1 = (band.y1 - 168) / 256;
    const t2 = (band.y2 - 168) / 256;
    const half1 = 17 + t1 * 15;
    const half2 = 17 + t2 * 15;
    let colour = band.colour;
    if (i === 1 && b) colour = '#2e8b7a'; // difference: lighthouse-band
    poly(ctx, [[110 - half1, band.y1], [110 + half1, band.y1], [110 + half2, band.y2], [110 - half2, band.y2]], colour);
  });
  // door and windows
  roundRect(ctx, 100, 382, 20, 40, 9, '#4a3421');
  roundRect(ctx, 103, 282, 14, 20, 6, '#ffd97a');
  roundRect(ctx, 103, 188, 14, 18, 6, '#3b3a6b');
  // gallery and lamp room
  rect(ctx, 82, 158, 56, 10, '#333a4a');
  for (let x = 86; x < 136; x += 9) line(ctx, x, 158, x, 146, '#333a4a', 2.4);
  rect(ctx, 94, 120, 32, 28, '#ffd97a');
  rect(ctx, 94, 120, 32, 28, 'rgba(255,255,255,0)');
  line(ctx, 110, 120, 110, 148, '#333a4a', 3);
  poly(ctx, [[88, 120], [132, 120], [110, 96]], '#333a4a');
  circle(ctx, 110, 92, 4, '#333a4a');

  // three sailboats; the middle sail stripe is a difference
  sailboat(ctx, 222, 428, 0.78, '#7a4a8b', '#f0e2c4', null);
  sailboat(ctx, 334, 408, 1.0, '#2e6b57', '#f6ecd7', b ? '#7a4a8b' : '#e8862e'); // difference: sail-stripe
  sailboat(ctx, 472, 442, 0.66, '#b4654a', '#f0e2c4', null);

  // buoy; its colour is a difference
  ellipse(ctx, 512, 506, 30, 6, 'rgba(240,226,196,0.3)');
  poly(ctx, [[494, 502], [530, 502], [522, 472], [502, 472]], b ? '#f2c14e' : '#d93b2e'); // difference: buoy-colour
  rect(ctx, 498, 484, 28, 7, '#f0e2c4');
  line(ctx, 512, 472, 512, 456, '#333a4a', 3.4);
  circle(ctx, 512, 452, 5, '#ffd97a');
  glow(ctx, 512, 452, 26, '#ffd97a', 0.55);

  // pier foreground
  poly(ctx, [[0, 664], [0, 540], [600, 516], [600, 664]], '#5d4630');
  for (let i = 0; i < 9; i += 1) {
    const y = 548 + i * 15;
    line(ctx, 0, y, 600, y - 22, 'rgba(40,26,14,0.45)', 2.6);
  }
  for (let x = 30; x < 600; x += 74) line(ctx, x, 664, x + 26, 522, 'rgba(40,26,14,0.3)', 2.2);
  rect(ctx, 0, 532, 600, 10, '#6d5236');

  // string lights between two posts; one bulb is a difference
  rect(ctx, 58, 452, 9, 96, '#4a3421');
  rect(ctx, 533, 440, 9, 96, '#4a3421');
  ctx.beginPath();
  ctx.moveTo(62, 456);
  ctx.quadraticCurveTo(300, 606, 537, 444);
  ctx.strokeStyle = 'rgba(30,22,16,0.85)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  for (let i = 0; i < 11; i += 1) {
    const t = (i + 0.5) / 11;
    const x = (1 - t) * (1 - t) * 62 + 2 * (1 - t) * t * 300 + t * t * 537;
    const y = (1 - t) * (1 - t) * 456 + 2 * (1 - t) * t * 606 + t * t * 444;
    const isDiff = i === 5; // x=300, y about 531 on the wire
    const colour = isDiff && b ? '#7dd87d' : '#ffd97a'; // difference: string-light
    line(ctx, x, y, x, y + 9, 'rgba(30,22,16,0.85)', 2);
    glow(ctx, x, y + 17, 24, colour, 0.65);
    circle(ctx, x, y + 17, 8, colour);
    ellipse(ctx, x - 2.6, y + 14.4, 2.4, 1.7, 'rgba(255,255,255,0.65)', -0.6);
  }

  // crates and barrels on the pier
  const crate = (x, y, s) => {
    rect(ctx, x, y, 62 * s, 48 * s, '#8a5f38');
    line(ctx, x, y, x + 62 * s, y + 48 * s, 'rgba(70,44,22,0.55)', 3.4);
    line(ctx, x + 62 * s, y, x, y + 48 * s, 'rgba(70,44,22,0.55)', 3.4);
    ctx.strokeStyle = '#6d4a2c';
    ctx.lineWidth = 3.4;
    ctx.strokeRect(x, y, 62 * s, 48 * s);
  };
  crate(228, 584, 1);
  crate(234, 538, 0.82);
  crate(96, 606, 0.9);
  const barrel = (x, y) => {
    ellipse(ctx, x, y, 27, 9, '#a06a3e');
    rect(ctx, x - 27, y, 54, 52, '#916239');
    ellipse(ctx, x, y + 52, 27, 9, '#7d5533');
    rect(ctx, x - 28, y + 10, 56, 6, '#4c4356');
    rect(ctx, x - 28, y + 38, 56, 6, '#4c4356');
  };
  barrel(452, 584);
  barrel(508, 592);
  // a coil of rope lying flat on the pier — offset flattened loops with a
  // loose end trailing off, never concentric circles that read as a target
  ctx.strokeStyle = '#c8a86a';
  ctx.lineWidth = 5.6;
  ctx.lineCap = 'round';
  for (const [rx, ry, ox, oy] of [[31, 11, 0, 5], [25, 9, -3, 0], [18, 7, 3, -4]]) {
    ctx.beginPath();
    ctx.ellipse(372 + ox, 624 + oy, rx, ry, -0.06, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(398, 630);
  ctx.quadraticCurveTo(424, 640, 444, 632);
  ctx.stroke();
  glow(ctx, 330, 606, 40, '#ffd97a', 0.6);
  roundRect(ctx, 318, 588, 24, 34, 4, '#333a4a');
  roundRect(ctx, 323, 594, 14, 22, 3, '#ffd97a');
  line(ctx, 330, 588, 330, 578, '#333a4a', 3);

  // the bollard cat; its tail is a difference (curled round its side on the
  // left, held upright on the right). The mustard collar is the same both
  // sides, so this is a shape change, not another collar colour.
  poly(ctx, [[128, 664], [134, 622], [166, 622], [172, 664]], '#333a4a');
  ellipse(ctx, 150, 622, 22, 7, '#454e63');
  cat(ctx, 150, 578, 0.78, '#3c4048', '#d9a441', b); // difference: cat-tail
}

// ---------- Scene 3: Pine Observatory ----------

function drawObservatory(ctx, variant, seed) {
  const b = variant === 'b';
  skyGradient(ctx, [[0, '#101c33'], [0.5, '#1b2f47'], [0.78, '#24404a']]);

  // star field, identical on both sides
  const starRng = streamRng(seed, 'observatory-stars');
  for (let i = 0; i < 150; i += 1) {
    const x = starRng() * 600;
    const y = starRng() * 430;
    const r = 0.7 + starRng() * 1.5;
    ctx.globalAlpha = 0.35 + starRng() * 0.65;
    circle(ctx, x, y, r, '#eef3ec');
  }
  ctx.globalAlpha = 1;

  // the dipper, brighter than the field; one star is a difference
  const dipper = [[62, 150], [96, 132], [132, 124], [168, 118], [196, 142], [232, 138], [252, 104]];
  dipper.forEach(([x, y], i) => {
    if (i === 3 && b) return; // difference: constellation-star
    glow(ctx, x, y, 15, '#eef3ec', 0.5);
    circle(ctx, x, y, 3.4, '#ffffff');
    line(ctx, x - 8, y, x + 8, y, 'rgba(238,243,236,0.65)', 1.4);
    line(ctx, x, y - 8, x, y + 8, 'rgba(238,243,236,0.65)', 1.4);
  });

  // crescent moon, clipped as a true phase (identical on both panels)
  glow(ctx, 520, 80, 70, '#eef3ec', 0.4);
  moon(ctx, 520, 80, 30, [17, -11, 26]);

  // far pine ridge
  const ridgeRng = streamRng(seed, 'pine-ridge');
  for (let x = -14; x < 620; x += 34) {
    pine(ctx, x + ridgeRng() * 12, 478, 118 + ridgeRng() * 56, '#17382e');
  }
  // meadow
  const meadow = ctx.createLinearGradient(0, 452, 0, 664);
  meadow.addColorStop(0, '#1e4636');
  meadow.addColorStop(1, '#122b21');
  ctx.fillStyle = meadow;
  ctx.fillRect(0, 452, 600, 212);
  ellipse(ctx, 300, 664, 330, 60, 'rgba(0,0,0,0.22)');
  // path to the observatory door
  poly(ctx, [[238, 664], [282, 664], [262, 548], [246, 548]], '#3d4a3a');
  const pathRng = streamRng(seed, 'path-stones');
  for (let i = 0; i < 9; i += 1) {
    ellipse(ctx, 252 + pathRng() * 18, 566 + i * 12, 9, 4, '#55624f');
  }
  // grass tufts
  const grassRng = streamRng(seed, 'grass');
  for (let i = 0; i < 60; i += 1) {
    const x = grassRng() * 600;
    const y = 486 + grassRng() * 168;
    line(ctx, x, y, x - 3, y - 9, 'rgba(110,160,110,0.5)', 1.6);
    line(ctx, x + 3, y, x + 6, y - 8, 'rgba(110,160,110,0.4)', 1.6);
  }

  // side pines framing the clearing (a touch lighter than the ridge, with
  // the rim light from pine(), so they read at thumbnail size)
  pine(ctx, 26, 560, 330, '#16382a');
  pine(ctx, 74, 540, 250, '#1b4531');
  pine(ctx, 578, 570, 350, '#16382a');
  pine(ctx, 532, 545, 240, '#1b4531');

  // ----- the observatory -----
  rect(ctx, 176, 420, 148, 126, '#d8cdb4');
  rect(ctx, 176, 420, 148, 14, '#b8ab8d');
  for (let x = 192; x < 324; x += 26) line(ctx, x, 440, x, 540, 'rgba(120,105,75,0.3)', 2);
  // lit windows and door
  roundRect(ctx, 196, 462, 26, 34, 4, '#ffd97a');
  line(ctx, 209, 462, 209, 496, '#8a7a55', 3);
  roundRect(ctx, 282, 462, 26, 34, 4, '#ffd97a');
  line(ctx, 295, 462, 295, 496, '#8a7a55', 3);
  glow(ctx, 209, 479, 42, '#ffd97a', 0.4);
  glow(ctx, 295, 479, 42, '#ffd97a', 0.4);
  roundRect(ctx, 238, 486, 28, 60, 12, '#5d4630');
  circle(ctx, 259, 518, 3.4, '#f2c14e');
  // dome with its slit and the telescope inside
  ctx.beginPath();
  ctx.arc(250, 424, 86, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#7d8fa3';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(250, 424, 86, Math.PI, 0);
  ctx.strokeStyle = '#5d6f83';
  ctx.lineWidth = 3;
  ctx.stroke();
  for (const angle of [0.35, 0.7, 1.05, 2.09, 2.44, 2.79]) {
    line(ctx, 250, 424, 250 + Math.cos(Math.PI + angle) * 86, 424 + Math.sin(Math.PI + angle) * 86, 'rgba(70,86,104,0.45)', 2);
  }
  // slit opening, angled up-right, with the big telescope poking out
  poly(ctx, [[262, 424], [288, 424], [316, 344], [294, 336]], '#16263e');
  line(ctx, 272, 416, 322, 330, '#333a4a', 17);
  line(ctx, 272, 416, 322, 330, '#8a97a8', 11);
  circle(ctx, 326, 324, 10, '#333a4a');
  circle(ctx, 326, 324, 6, '#bfe0ea');
  // beacon on the dome crown; its colour is a difference, halo identical
  glow(ctx, 250, 330, 30, '#f4ead2', 0.45);
  line(ctx, 250, 338, 250, 300, '#333a4a', 3.4);
  circle(ctx, 250, 292, 7, b ? '#7dd87d' : '#e4572e'); // difference: dome-beacon
  ellipse(ctx, 250, 290, 3, 2.2, 'rgba(255,255,255,0.7)');

  // owl on a branch, top right; its eyes are a difference. The branch runs
  // under the owl's feet, which grip it, instead of passing behind its head.
  ctx.beginPath();
  ctx.moveTo(606, 204);
  ctx.quadraticCurveTo(520, 238, 428, 262);
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(606, 199);
  ctx.quadraticCurveTo(520, 233, 428, 257);
  ctx.strokeStyle = 'rgba(190,150,105,0.5)';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  for (const [x, y] of [[566, 218], [528, 232], [452, 256]]) {
    for (let i = 0; i < 5; i += 1) {
      const angle = -0.6 - i * 0.42;
      ellipse(ctx, x + Math.cos(angle) * 20, y + Math.sin(angle) * 20, 5, 14, i % 2 ? '#143829' : '#1e4636', angle + Math.PI / 2);
    }
  }
  ellipse(ctx, 478, 208, 24, 30, '#7a5c3e');
  ellipse(ctx, 478, 216, 16, 21, '#c8ab7d');
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(478, 206 + i * 9, 9 - i, Math.PI * 0.15, Math.PI * 0.85);
    ctx.strokeStyle = 'rgba(90,64,40,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  poly(ctx, [[458, 186], [464, 168], [472, 182]], '#7a5c3e');
  poly(ctx, [[498, 186], [492, 168], [484, 182]], '#7a5c3e');
  circle(ctx, 478, 192, 19, '#8a6a46');
  ellipse(ctx, 469, 194, 9, 10, '#e8dcc0');
  ellipse(ctx, 487, 194, 9, 10, '#e8dcc0');
  if (b) {
    // difference: owl-eyes (shut)
    ctx.beginPath();
    ctx.arc(469, 192, 5.4, Math.PI * 0.1, Math.PI * 0.9);
    ctx.strokeStyle = '#3a2a1c';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(487, 192, 5.4, Math.PI * 0.1, Math.PI * 0.9);
    ctx.stroke();
  } else {
    circle(ctx, 469, 194, 4.6, '#22301f');
    circle(ctx, 487, 194, 4.6, '#22301f');
    circle(ctx, 470.6, 192.4, 1.5, '#ffffff');
    circle(ctx, 488.6, 192.4, 1.5, '#ffffff');
  }
  poly(ctx, [[473, 202], [483, 202], [478, 209]], '#d9a441');
  // feet gripping the branch (the branch surface is at about y 240 here)
  for (const footX of [466, 490]) {
    line(ctx, footX, 232, footX, 242, '#d9a441', 3.4);
    for (const toe of [-6, 0, 6]) {
      ctx.beginPath();
      ctx.arc(footX + toe, 244, 4.2, Math.PI * 0.95, Math.PI * 2.05);
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }

  // fireflies; one of them is a difference
  const fireflies = [[118, 330], [356, 262], [448, 330], [96, 428], [512, 428], [392, 392], [160, 262]];
  for (const [x, y] of fireflies) {
    glow(ctx, x, y, 20, '#ffe9a8', 0.85);
    circle(ctx, x, y, 4, '#fff3c4');
  }
  if (!b) {
    // difference: firefly-count
    glow(ctx, 330, 345, 20, '#ffe9a8', 0.85);
    circle(ctx, 330, 345, 4, '#fff3c4');
  }

  // tent, front left; its window is a difference
  poly(ctx, [[48, 612], [122, 492], [196, 612]], '#c96f3e');
  poly(ctx, [[122, 492], [196, 612], [150, 612]], '#b25f33');
  line(ctx, 48, 612, 122, 492, 'rgba(255,205,160,0.55)', 2.6); // moonlit roof edge
  line(ctx, 122, 492, 196, 612, 'rgba(255,205,160,0.35)', 2.6);
  poly(ctx, [[96, 612], [122, 540], [148, 612]], '#7a4026');
  line(ctx, 122, 492, 122, 612, 'rgba(90,50,25,0.5)', 2.6);
  line(ctx, 48, 612, 30, 636, 'rgba(240,226,196,0.55)', 2);
  line(ctx, 196, 612, 214, 636, 'rgba(240,226,196,0.55)', 2);
  circle(ctx, 30, 638, 3.4, '#8a7a55');
  circle(ctx, 214, 638, 3.4, '#8a7a55');
  // window glow is drawn the same on both sides; only the pane changes
  glow(ctx, 122, 552, 34, '#ffd97a', 0.4);
  poly(ctx, [[110, 566], [122, 538], [134, 566]], b ? '#3a2a1c' : '#ffd97a'); // difference: tent-window
  // a lantern by the tent
  glow(ctx, 216, 600, 36, '#ffd97a', 0.6);
  roundRect(ctx, 206, 584, 20, 30, 4, '#333a4a');
  roundRect(ctx, 210, 590, 12, 18, 3, '#ffd97a');

  // tripod telescope, right of the path; its angle is a difference
  const pivot = { x: 420, y: 452 };
  line(ctx, pivot.x, pivot.y, pivot.x - 34, 540, '#4a3421', 6);
  line(ctx, pivot.x, pivot.y, pivot.x + 36, 540, '#4a3421', 6);
  line(ctx, pivot.x, pivot.y, pivot.x + 2, 544, '#3a2a1c', 6);
  const angle = (b ? -31 : -49) * (Math.PI / 180); // difference: telescope-angle
  const dirX = Math.cos(angle);
  const dirY = Math.sin(angle);
  const tail = { x: pivot.x - dirX * 34, y: pivot.y - dirY * 34 };
  const nose = { x: pivot.x + dirX * 68, y: pivot.y + dirY * 68 };
  line(ctx, tail.x, tail.y, nose.x, nose.y, '#333a4a', 19);
  line(ctx, tail.x, tail.y, nose.x, nose.y, '#b4654a', 13);
  line(ctx, pivot.x + dirX * 44, pivot.y + dirY * 44, nose.x, nose.y, '#8a97a8', 15);
  // a moonlit rim along the tube's upper edge, both aim positions
  const rim = 6.4;
  line(
    ctx,
    tail.x - dirY * rim, tail.y + dirX * rim,
    nose.x - dirY * rim, nose.y + dirX * rim,
    'rgba(220,232,240,0.6)', 2.4,
  );
  circle(ctx, nose.x, nose.y, 8, '#333a4a');
  circle(ctx, nose.x, nose.y, 4.6, '#bfe0ea');
  circle(ctx, tail.x, tail.y, 5, '#333a4a');
  circle(ctx, pivot.x, pivot.y, 7, '#d9a441');
  // a crate of star charts beside it: rolled charts standing in the crate,
  // tied with blue bands, and one chart draped over the front with a
  // constellation inked on it
  for (const [rollX, rollTop] of [[474, 480], [490, 472], [504, 484]]) {
    roundRect(ctx, rollX - 6, rollTop, 12, 42, 6, '#e8dcc0');
    ellipse(ctx, rollX, rollTop + 3, 6, 3.4, '#c9b48a');
    ellipse(ctx, rollX, rollTop + 3, 2.8, 1.7, '#8a7a55');
    rect(ctx, rollX - 6, rollTop + 20, 12, 5, '#4a7fb5');
  }
  rect(ctx, 462, 516, 52, 40, '#8a5f38');
  line(ctx, 462, 529, 514, 529, 'rgba(70,44,22,0.55)', 2.6);
  line(ctx, 462, 543, 514, 543, 'rgba(70,44,22,0.55)', 2.6);
  ctx.strokeStyle = '#6d4a2c';
  ctx.lineWidth = 3;
  ctx.strokeRect(462, 516, 52, 40);
  // the draped chart
  poly(ctx, [[472, 516], [504, 516], [500, 548], [476, 548]], '#efe4c8');
  line(ctx, 480, 540, 487, 532, '#3b3a6b', 1.4);
  line(ctx, 487, 532, 495, 536, '#3b3a6b', 1.4);
  circle(ctx, 480, 540, 2, '#3b3a6b');
  circle(ctx, 487, 532, 2.4, '#3b3a6b');
  circle(ctx, 495, 536, 1.8, '#3b3a6b');

  // campfire, front centre; the mug on the log is a difference
  glow(ctx, 292, 592, 96, '#ff9a4d', 0.55);
  ellipse(ctx, 292, 626, 62, 14, 'rgba(0,0,0,0.3)');
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ellipse(ctx, 292 + Math.cos(a) * 46, 620 + Math.sin(a) * 11, 11, 7, '#5d6f83');
    ellipse(ctx, 292 + Math.cos(a) * 46 - 3, 620 + Math.sin(a) * 11 - 3, 4.6, 2.6, 'rgba(255,190,130,0.55)');
  }
  line(ctx, 258, 622, 322, 606, '#5d4630', 11);
  line(ctx, 326, 622, 262, 604, '#6d5236', 11);
  // flames
  poly(ctx, [[292, 540], [314, 596], [300, 618], [282, 618], [270, 594]], '#e4572e');
  poly(ctx, [[292, 560], [306, 598], [297, 616], [286, 616], [278, 596]], '#f28c3d');
  poly(ctx, [[292, 582], [300, 604], [294, 616], [288, 616], [284, 602]], '#ffd97a');
  const sparkRng = streamRng(seed, 'campfire-sparks');
  for (let i = 0; i < 12; i += 1) {
    ctx.globalAlpha = 0.4 + sparkRng() * 0.6;
    circle(ctx, 272 + sparkRng() * 42, 516 + sparkRng() * 40, 1.8, '#ffb35c');
  }
  ctx.globalAlpha = 1;
  // sitting log with a mug on it
  roundRect(ctx, 330, 618, 92, 24, 12, '#5d4630');
  ellipse(ctx, 422, 630, 10, 12, '#c8ab7d');
  ellipse(ctx, 422, 630, 5.4, 6.6, '#a8895c');
  const mugColour = b ? '#2e8b7a' : '#d93b2e'; // difference: camp-mug
  roundRect(ctx, 342, 598, 20, 22, 3, mugColour);
  ctx.beginPath();
  ctx.arc(365, 609, 7, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.strokeStyle = mugColour;
  ctx.lineWidth = 4;
  ctx.stroke();
  line(ctx, 348, 592, 346, 584, 'rgba(238,243,236,0.6)', 2.2);
  line(ctx, 356, 592, 358, 584, 'rgba(238,243,236,0.6)', 2.2);
}

const PAINTERS = {
  'morning-market': drawMarket,
  'harbor-at-dusk': drawHarbor,
  'pine-observatory': drawObservatory,
};

/** Draw one scene into a 600x664 panel at the current transform origin. */
export function drawScene(ctx, sceneId, variant, seed) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 600, 664);
  ctx.clip();
  PAINTERS[sceneId](ctx, variant, seed);
  ctx.restore();
}
