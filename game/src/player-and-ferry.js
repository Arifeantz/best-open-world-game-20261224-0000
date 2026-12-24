// The ferry cartographer: weighted walking, lantern oil, and a sail ferry.
// Movement has mass — acceleration in, friction out — so the world feels crossed.
import { WORLD, onLand, causewayAt } from "./world-data.js";

export function createPlayer() {
  return {
    x: 480, y: 1900, vx: 0, vy: 0, facing: 1, walkPhase: 0,
    oil: 100, shells: 0, sailing: false, boatX: 820, boatY: 2080, boatAngle: 0,
  };
}

export function updatePlayer(p, keys, dt, tide) {
  const ax = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  const ay = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  const len = Math.hypot(ax, ay) || 1;
  const flooded = !p.sailing && causewayAt(p.x, p.y) && tide > 0.55;
  const topSpeed = p.sailing ? 330 : flooded ? 95 : keys.run ? 265 : 185;
  const accel = p.sailing ? 260 : 900;
  if (ax || ay) {
    p.vx += (ax / len) * accel * dt;
    p.vy += (ay / len) * accel * dt;
    if (ax) p.facing = Math.sign(ax);
  }
  const drag = Math.exp(-dt * (p.sailing ? 0.9 : 5.5));
  p.vx *= drag; p.vy *= drag;
  const speed = Math.hypot(p.vx, p.vy);
  if (speed > topSpeed) { p.vx *= topSpeed / speed; p.vy *= topSpeed / speed; }

  const nx = Math.max(30, Math.min(WORLD.w - 30, p.x + p.vx * dt));
  const ny = Math.max(30, Math.min(WORLD.h - 30, p.y + p.vy * dt));
  if (canStand(p, nx, p.y, tide)) p.x = nx; else p.vx = 0;
  if (canStand(p, p.x, ny, tide)) p.y = ny; else p.vy = 0;
  p.walkPhase += speed * dt * 0.055;
  if (p.sailing) {
    p.boatX = p.x; p.boatY = p.y;
    if (speed > 12) p.boatAngle = Math.atan2(p.vy, p.vx);
  }
  p.oil = Math.max(0, p.oil - dt * 0.55); // the lantern always burns; shrines refill it
  return flooded;
}

function canStand(p, x, y, tide) {
  if (p.sailing) return !onLand(x, y) || nearShore(x, y);
  if (onLand(x, y)) return true;
  const c = causewayAt(x, y);
  return Boolean(c) && tide < 0.88; // knee-deep at 0.55, impassable near high tide
}

function nearShore(x, y) {
  return [[36, 0], [-36, 0], [0, 36], [0, -36]].some(([dx, dy]) => !onLand(x + dx, y + dy));
}

export function toggleFerry(p, docks) {
  if (p.sailing) {
    if (!nearShore(p.x, p.y)) return "Sail closer to shore to step off the ferry.";
    p.sailing = false;
    return "Ashore. The ferry waits where you left it.";
  }
  const dock = docks.find((d) => Math.hypot(p.x - d.x, p.y - d.y) < 150) ||
    (Math.hypot(p.x - p.boatX, p.y - p.boatY) < 150 ? { name: "your ferry" } : null);
  if (!dock) return "Find a dock (anchor marker) to board the ferry.";
  if (dock.x !== undefined) { p.boatX = dock.x; p.boatY = dock.y; } // a ferry waits at every dock
  p.sailing = true;
  p.x = p.boatX; p.y = p.boatY;
  return "Sailing from " + dock.name + ". WASD steers, E steps ashore.";
}
