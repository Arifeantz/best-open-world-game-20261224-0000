// The seven isles of the Tide Lantern archipelago: land, causeways, landmarks.
// One job: describe the world. Rendering and rules read this, never invent places.
export const WORLD = { w: 3400, h: 2400 };

// Land is a set of overlapping ellipses; everything else is sea.
export const ISLES = [
  { name: "Port Lumen Isle", x: 480, y: 1900, rx: 380, ry: 280, hue: "#7dbb5e" },
  { name: "Gullwing Isle", x: 1250, y: 1550, rx: 340, ry: 260, hue: "#86c465" },
  { name: "Ember Isle", x: 1950, y: 1850, rx: 360, ry: 280, hue: "#a8b95c" },
  { name: "Cartographer Isle", x: 1550, y: 800, rx: 420, ry: 300, hue: "#74b86a" },
  { name: "Tidebell Isle", x: 2500, y: 1150, rx: 380, ry: 290, hue: "#7fbc60" },
  { name: "Lantern Isle", x: 2800, y: 420, rx: 340, ry: 250, hue: "#8fc46a" },
  { name: "Far Shrine Isle", x: 3100, y: 2000, rx: 300, ry: 250, hue: "#6fb35e" },
];

// Stone causeways join isles on foot, but the rising tide drowns them twice a day.
export const CAUSEWAYS = [
  { a: [790, 1760], b: [980, 1670], name: "Gullwing Causeway" },
  { a: [1550, 1660], b: [1630, 1710], name: "Ember Causeway" },
  { a: [1330, 1310], b: [1400, 1080], name: "Chart Causeway" },
  { a: [1930, 920], b: [2150, 1030], name: "Tidebell Causeway" },
  { a: [2660, 900], b: [2740, 660], name: "Lantern Causeway" },
  { a: [2280, 1900], b: [2830, 1970], name: "Far Shrine Causeway" },
];

// Ridge roads never flood; they are longer, and the lantern burns the whole way.
export const RIDGE_ROADS = [
  [[480, 1900], [700, 1750], [1250, 1550], [1600, 1650], [1950, 1850]],
  [[1250, 1550], [1360, 1200], [1550, 800], [2050, 960], [2500, 1150]],
  [[2500, 1150], [2680, 780], [2800, 420]],
  [[1950, 1850], [2550, 1930], [3100, 2000]],
];

export const LANDMARKS = [
  { id: "port", name: "Port Lumen", kind: "port", x: 480, y: 1900 },
  { id: "lighthouse", name: "Gullwing Lighthouse", kind: "lighthouse", x: 1100, y: 1400 },
  { id: "windmill", name: "Ember Windmill", kind: "windmill", x: 2050, y: 1700 },
  { id: "archive", name: "Cartographers' Archive", kind: "archive", x: 1550, y: 800 },
  { id: "bell", name: "Tide Bell Tower", kind: "bell", x: 2500, y: 1150 },
  { id: "greatlantern", name: "The Great Lantern", kind: "greatlantern", x: 2800, y: 420 },
  { id: "farshrine", name: "Far Shrine", kind: "shrine", x: 3100, y: 2000 },
  { id: "village", name: "Saltreed Village", kind: "village", x: 620, y: 2050 },
  { id: "market", name: "Ember Market", kind: "market", x: 1800, y: 1950 },
];

// Nine shrine-lanterns: stand close to refill oil and mark the isle discovered.
export const SHRINES = [
  [600, 1780], [1250, 1680], [1950, 1980], [1400, 680], [1750, 920],
  [2350, 1020], [2620, 1280], [2800, 560], [3000, 1900],
].map(([x, y], i) => ({ id: "shrine" + i, x, y, lit: false }));

// Docks: press E beside a moored ferry to sail; E again to step ashore.
export const DOCKS = [
  { name: "Port Lumen Dock", x: 820, y: 2080 },
  { name: "Gullwing Dock", x: 1560, y: 1420 },
  { name: "Archive Dock", x: 1960, y: 700 },
  { name: "Tidebell Dock", x: 2860, y: 1250 },
  { name: "Far Shrine Dock", x: 3100, y: 2260 },
];

// 24 star shells hide off the roads; noticing them is the discovery reward.
export const SHELLS = [
  [300, 1650], [820, 1900], [1000, 1450], [1300, 1700], [1550, 1500], [2000, 1700],
  [1900, 1950], [1200, 1000], [1450, 600], [1850, 750], [2100, 1300], [2350, 900],
  [2600, 1400], [2400, 350], [2850, 550], [2900, 2050], [3200, 1800], [450, 2050],
  [700, 1550], [1650, 1150], [2250, 1550], [2750, 900], [1050, 1800], [3100, 2150],
].map(([x, y], i) => ({ id: "shell" + i, x, y, taken: false }));

export function onLand(x, y) {
  return ISLES.some((s) => {
    const dx = (x - s.x) / s.rx, dy = (y - s.y) / s.ry;
    return dx * dx + dy * dy < 1;
  });
}

export function causewayAt(x, y) {
  for (const c of CAUSEWAYS) {
    const [ax, ay] = c.a, [bx, by] = c.b;
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) /
      ((bx - ax) ** 2 + (by - ay) ** 2 || 1)));
    const px = ax + t * (bx - ax), py = ay + t * (by - ay);
    if (Math.hypot(x - px, y - py) < 34) return c;
  }
  return null;
}
