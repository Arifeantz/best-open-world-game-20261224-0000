// Draws the archipelago: sea, shores, causeways that flood, ridge roads,
// forests, villages and landmark silhouettes that pull the eye forward.
import { ISLES, CAUSEWAYS, RIDGE_ROADS, LANDMARKS, SHRINES, DOCKS, SHELLS, onLand } from "./world-data.js";

function seeded(n) { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }

export function drawSea(ctx, cam, w, h, t, tide) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#1d6f8e"); g.addColorStop(0.55, "#23819f"); g.addColorStop(1, "#155e7d");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(255,255,255,0.16)"; ctx.lineWidth = 2;
  for (let i = 0; i < 90; i++) {
    const x = ((seeded(i) * 3400 - cam.x + t * 14) % (w + 160) + w + 160) % (w + 160) - 80;
    const y = ((seeded(i + 500) * 2400 - cam.y) % (h + 80) + h + 80) % (h + 80) - 40;
    ctx.beginPath(); ctx.arc(x, y, 16 + seeded(i + 9) * 22, 0.15, Math.PI - 0.15); ctx.stroke();
  }
  if (tide > 0.6) { // high tide darkens the shallows so flooding reads at a glance
    ctx.fillStyle = "rgba(10,50,90," + ((tide - 0.6) * 0.35) + ")"; ctx.fillRect(0, 0, w, h);
  }
}

export function drawIsles(ctx, cam) {
  for (const s of ISLES) {
    const x = s.x - cam.x, y = s.y - cam.y;
    ctx.fillStyle = "#e8d193"; // sand rim
    ctx.beginPath(); ctx.ellipse(x, y, s.rx + 26, s.ry + 22, 0, 0, 7); ctx.fill();
    ctx.fillStyle = s.hue;
    ctx.beginPath(); ctx.ellipse(x, y, s.rx, s.ry, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.10)";
    ctx.beginPath(); ctx.ellipse(x - s.rx * 0.25, y - s.ry * 0.3, s.rx * 0.55, s.ry * 0.45, -0.4, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(30,80,40,0.55)";
    ctx.font = "700 21px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText(s.name.toUpperCase(), x, y + s.ry - 18);
  }
}

export function drawCausewaysAndRoads(ctx, cam, tide, t) {
  ctx.lineCap = "round";
  for (const road of RIDGE_ROADS) {
    ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 17;
    ctx.beginPath();
    road.forEach(([x, y], i) => i ? ctx.lineTo(x - cam.x, y - cam.y) : ctx.moveTo(x - cam.x, y - cam.y));
    ctx.stroke();
    ctx.strokeStyle = "rgba(120,85,40,0.5)"; ctx.lineWidth = 2; ctx.setLineDash([3, 14]); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const c of CAUSEWAYS) {
    const flooded = tide > 0.55, drowned = tide > 0.88;
    ctx.strokeStyle = drowned ? "rgba(90,110,120,0.35)" : flooded ? "#8fa3a8" : "#b9b3a4";
    ctx.lineWidth = 40;
    ctx.beginPath(); ctx.moveTo(c.a[0] - cam.x, c.a[1] - cam.y); ctx.lineTo(c.b[0] - cam.x, c.b[1] - cam.y); ctx.stroke();
    ctx.fillStyle = "rgba(70,70,70,0.55)";
    for (let i = 0; i <= 8; i++) {
      const x = c.a[0] + (c.b[0] - c.a[0]) * i / 8 - cam.x;
      const y = c.a[1] + (c.b[1] - c.a[1]) * i / 8 - cam.y;
      ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
    }
    if (flooded) { // foam over the stones: the route itself is closing
      ctx.strokeStyle = "rgba(255,255,255," + (0.35 + 0.2 * Math.sin(t * 3)) + ")"; ctx.lineWidth = 46;
      ctx.beginPath(); ctx.moveTo(c.a[0] - cam.x, c.a[1] - cam.y); ctx.lineTo(c.b[0] - cam.x, c.b[1] - cam.y); ctx.stroke();
    }
    const mx = (c.a[0] + c.b[0]) / 2 - cam.x, my = (c.a[1] + c.b[1]) / 2 - cam.y;
    ctx.fillStyle = flooded ? "#ffe9a8" : "rgba(255,255,255,0.9)";
    ctx.font = "700 15px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText(c.name + (drowned ? " · DROWNED" : flooded ? " · FLOODING" : ""), mx, my - 30);
  }
}

export function drawForestsAndHouses(ctx, cam, w, h) {
  for (let i = 0; i < 420; i++) {
    const x = seeded(i + 2000) * 3400, y = seeded(i + 3000) * 2400;
    if (!onLand(x, y)) continue; // forests grow on isles, never on the sea
    const sx = x - cam.x, sy = y - cam.y;
    if (sx < -40 || sy < -40 || sx > w + 40 || sy > h + 40) continue;
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath(); ctx.ellipse(sx + 5, sy + 12, 15, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#6b4a2a"; ctx.fillRect(sx - 3, sy, 6, 14);
    ctx.fillStyle = i % 3 ? "#2e7d43" : "#3c9955";
    ctx.beginPath(); ctx.arc(sx, sy - 12, 17, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.beginPath(); ctx.arc(sx - 6, sy - 19, 8, 0, 7); ctx.fill();
  }
  const houses = [[430, 1960], [560, 1830], [640, 2080], [1180, 1480], [1330, 1600], [1880, 1920],
    [2020, 1780], [1480, 730], [1640, 880], [2420, 1080], [2580, 1220], [2740, 360], [3040, 2060]];
  for (const [x, y] of houses) {
    const sx = x - cam.x, sy = y - cam.y;
    ctx.fillStyle = "rgba(0,0,0,0.20)"; ctx.fillRect(sx - 24, sy + 16, 56, 10);
    ctx.fillStyle = "#f3e5c8"; ctx.fillRect(sx - 26, sy - 14, 52, 34);
    ctx.fillStyle = "#b5523c";
    ctx.beginPath(); ctx.moveTo(sx - 32, sy - 14); ctx.lineTo(sx, sy - 40); ctx.lineTo(sx + 32, sy - 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd977"; ctx.fillRect(sx - 6, sy - 4, 12, 16);
  }
}

export function drawLandmarks(ctx, cam, t, questTargetId) {
  for (const l of LANDMARKS) {
    const x = l.x - cam.x, y = l.y - cam.y;
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.beginPath(); ctx.ellipse(x + 8, y + 30, 42, 12, 0, 0, 7); ctx.fill();
    if (l.kind === "lighthouse") {
      for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? "#e8e2d4" : "#c6453a"; ctx.fillRect(x - 17 + i * 2, y - 78 + i * 26, 34 - i * 4, 26); }
      ctx.fillStyle = "#ffe28a"; ctx.beginPath(); ctx.arc(x, y - 88, 13, 0, 7); ctx.fill();
      const a = t * 0.5;
      ctx.fillStyle = "rgba(255,230,140,0.20)";
      ctx.beginPath(); ctx.moveTo(x, y - 88);
      ctx.lineTo(x + Math.cos(a) * 320, y - 88 + Math.sin(a) * 90);
      ctx.lineTo(x + Math.cos(a + 0.22) * 320, y - 88 + Math.sin(a + 0.22) * 90); ctx.closePath(); ctx.fill();
    } else if (l.kind === "windmill") {
      ctx.fillStyle = "#e9ddc2"; ctx.fillRect(x - 20, y - 66, 40, 92);
      ctx.strokeStyle = "#7a5a34"; ctx.lineWidth = 7;
      for (let i = 0; i < 4; i++) {
        const a = t * 0.7 + i * Math.PI / 2;
        ctx.beginPath(); ctx.moveTo(x, y - 62); ctx.lineTo(x + Math.cos(a) * 58, y - 62 + Math.sin(a) * 58); ctx.stroke();
      }
    } else if (l.kind === "greatlantern" || l.kind === "shrine") {
      ctx.fillStyle = "#8a7a5c"; ctx.fillRect(x - 26, y - 10, 52, 40);
      ctx.fillStyle = "#ffca55"; ctx.beginPath(); ctx.arc(x, y - 42, 26 + Math.sin(t * 2.4) * 3, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,190,80,0.22)"; ctx.beginPath(); ctx.arc(x, y - 42, 74, 0, 7); ctx.fill();
      ctx.fillStyle = "#5c4a30"; ctx.beginPath(); ctx.moveTo(x - 36, y - 62); ctx.lineTo(x, y - 92); ctx.lineTo(x + 36, y - 62); ctx.closePath(); ctx.fill();
    } else if (l.kind === "bell") {
      ctx.fillStyle = "#9c8b6d"; ctx.fillRect(x - 22, y - 92, 44, 120);
      ctx.fillStyle = "#e8b84b"; ctx.beginPath(); ctx.arc(x, y - 66, 17, 0, 7); ctx.fill();
      ctx.fillStyle = "#6e5a3e"; ctx.beginPath(); ctx.moveTo(x - 32, y - 92); ctx.lineTo(x, y - 126); ctx.lineTo(x + 32, y - 92); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = "#f0e2c4"; ctx.fillRect(x - 44, y - 42, 88, 66);
      ctx.fillStyle = "#31556e"; ctx.beginPath(); ctx.moveTo(x - 54, y - 42); ctx.lineTo(x, y - 82); ctx.lineTo(x + 54, y - 42); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffd977"; ctx.fillRect(x - 8, y - 18, 16, 42);
    }
    ctx.font = "700 19px Georgia, serif"; ctx.textAlign = "center";
    ctx.lineWidth = 4; ctx.strokeStyle = "rgba(20,40,50,0.75)";
    ctx.strokeText(l.name, x, y + 56);
    ctx.fillStyle = l.id === questTargetId ? "#ffe28a" : "#ffffff";
    ctx.fillText(l.name, x, y + 56);
    if (l.id === questTargetId) {
      const bob = Math.sin(t * 3.2) * 7;
      ctx.fillStyle = "#ffe28a";
      ctx.beginPath(); ctx.moveTo(x, y - 118 + bob); ctx.lineTo(x - 15, y - 148 + bob); ctx.lineTo(x + 15, y - 148 + bob); ctx.closePath(); ctx.fill();
    }
  }
}

export function drawShrinesDocksShells(ctx, cam, t) {
  for (const s of SHRINES) {
    const x = s.x - cam.x, y = s.y - cam.y;
    ctx.fillStyle = "#7d6c4e"; ctx.fillRect(x - 5, y - 26, 10, 30);
    ctx.fillStyle = s.lit ? "#ffd977" : "#cbbd97";
    ctx.beginPath(); ctx.arc(x, y - 36, 11, 0, 7); ctx.fill();
    if (s.lit) { ctx.fillStyle = "rgba(255,200,90,0.20)"; ctx.beginPath(); ctx.arc(x, y - 36, 40, 0, 7); ctx.fill(); }
  }
  for (const d of DOCKS) {
    const x = d.x - cam.x, y = d.y - cam.y;
    ctx.fillStyle = "#8a6844"; ctx.fillRect(x - 46, y - 8, 92, 16);
    ctx.font = "700 26px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff"; ctx.fillText("⚓", x, y - 18);
    ctx.font = "700 14px Georgia, serif"; ctx.fillText(d.name, x, y + 30);
  }
  for (const s of SHELLS) {
    if (s.taken) continue;
    const x = s.x - cam.x, y = s.y - cam.y + Math.sin(t * 2 + s.x) * 3;
    ctx.fillStyle = "#fff3f8"; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill();
    ctx.strokeStyle = "#e58bb1"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 9, 0.4, 2.6); ctx.stroke();
    ctx.fillStyle = "#ffd1e6"; ctx.font = "12px Georgia, serif"; ctx.textAlign = "center"; ctx.fillText("★", x, y + 4);
  }
}

export function drawRouteLine(ctx, cam, from, to, t) {
  ctx.strokeStyle = "rgba(255,226,138,0.95)"; ctx.lineWidth = 5;
  ctx.setLineDash([16, 13]); ctx.lineDashOffset = -t * 46;
  ctx.beginPath(); ctx.moveTo(from.x - cam.x, from.y - cam.y);
  ctx.quadraticCurveTo((from.x + to.x) / 2 - cam.x, Math.min(from.y, to.y) - 130 - cam.y, to.x - cam.x, to.y - cam.y);
  ctx.stroke(); ctx.setLineDash([]);
}
