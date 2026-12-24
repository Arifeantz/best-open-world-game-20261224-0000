// HUD: a minimap that matches the world, the current task with its route
// choice, lantern oil, tide gauge, clock, shells and shrines discovered.
import { WORLD, ISLES, CAUSEWAYS, LANDMARKS } from "./world-data.js";
import { tideHeight, tideLabel, clockLabel } from "./tide-and-weather.js";

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(12,32,44,0.82)";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = "rgba(255,226,138,0.55)"; ctx.lineWidth = 2; ctx.stroke();
}

export function drawTitleBanner(ctx, w) {
  panel(ctx, w / 2 - 330, 14, 660, 64);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe28a"; ctx.font = "800 31px Georgia, serif";
  ctx.fillText("TIDE LANTERN — The Ferry Cartographer", w / 2, 46);
  ctx.fillStyle = "#dceef5"; ctx.font = "600 16px Georgia, serif";
  ctx.fillText("7 isles · 9 shrine-lanterns · 6 deliveries · 1 rising tide that floods the causeways", w / 2, 69);
}

export function drawTaskPanel(ctx, quest, player, message) {
  panel(ctx, 16, 92, 430, 138);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffe28a"; ctx.font = "800 17px Georgia, serif";
  ctx.fillText(quest ? "TASK " + quest.step + "/" + quest.total : "ALL DELIVERIES DONE", 34, 122);
  ctx.fillStyle = "#ffffff"; ctx.font = "700 19px Georgia, serif";
  wrap(ctx, quest ? quest.title : "Free roam: find 24 star shells, light 9 shrines.", 34, 148, 396, 23);
  ctx.fillStyle = "#bfe3ef"; ctx.font = "600 15px Georgia, serif";
  if (quest) {
    const dist = Math.round(Math.hypot(player.x - quest.place.x, player.y - quest.place.y) / 10);
    wrap(ctx, quest.hint + "  (" + dist + " m, follow the gold route)", 34, 196, 396, 19);
  }
  if (message) {
    ctx.fillStyle = "#ffe28a"; ctx.font = "700 18px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText(message, ctx.canvas.width / 2, ctx.canvas.height - 96);
  }
}

function wrap(ctx, text, x, y, maxW, lineH) {
  const words = text.split(" "); let line = "", yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) { ctx.fillText(line, x, yy); line = ""; yy += lineH; }
    line += word + " ";
  }
  ctx.fillText(line.trim(), x, yy);
}

export function drawGauges(ctx, sky, player, shrinesLit) {
  const w = ctx.canvas.width;
  panel(ctx, 16, ctx.canvas.height - 86, 470, 70);
  ctx.textAlign = "left"; ctx.font = "700 16px Georgia, serif";
  ctx.fillStyle = "#ffe28a";
  ctx.fillText("Lantern oil", 34, ctx.canvas.height - 56);
  ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(150, ctx.canvas.height - 70, 150, 15);
  ctx.fillStyle = player.oil > 25 ? "#ffca55" : "#ff7a55";
  ctx.fillRect(150, ctx.canvas.height - 70, 150 * player.oil / 100, 15);
  ctx.fillStyle = "#bfe3ef";
  ctx.fillText(tideLabel(sky), 34, ctx.canvas.height - 30);
  const tide = tideHeight(sky);
  ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(330, ctx.canvas.height - 44, 130, 13);
  ctx.fillStyle = tide > 0.72 ? "#ff9a6a" : "#5fc4e8";
  ctx.fillRect(330, ctx.canvas.height - 44, 130 * tide, 13);
  panel(ctx, w - 356, 92, 340, 70);
  ctx.fillStyle = "#ffffff"; ctx.font = "700 17px Georgia, serif";
  ctx.fillText(clockLabel(sky), w - 338, 120);
  ctx.fillStyle = "#ffe9f3";
  ctx.fillText("★ Shells " + player.shells + "/24   Shrines lit " + shrinesLit + "/9", w - 338, 146);
}

export function drawMinimap(ctx, player, quest) {
  const w = ctx.canvas.width, mw = 300, mh = 212, x0 = w - mw - 16, y0 = ctx.canvas.height - mh - 16;
  panel(ctx, x0 - 8, y0 - 30, mw + 16, mh + 40);
  ctx.fillStyle = "#ffe28a"; ctx.font = "800 15px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("MAP — gold route · ⚓ ferry docks · ▲ task", x0, y0 - 10);
  const sx = (x) => x0 + x / WORLD.w * mw, sy = (y) => y0 + y / WORLD.h * mh;
  ctx.fillStyle = "#1d6f8e"; ctx.fillRect(x0, y0, mw, mh);
  for (const s of ISLES) {
    ctx.fillStyle = s.hue;
    ctx.beginPath(); ctx.ellipse(sx(s.x), sy(s.y), s.rx / WORLD.w * mw, s.ry / WORLD.h * mh, 0, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = "#e8dcc0"; ctx.lineWidth = 3;
  for (const c of CAUSEWAYS) {
    ctx.beginPath(); ctx.moveTo(sx(c.a[0]), sy(c.a[1])); ctx.lineTo(sx(c.b[0]), sy(c.b[1])); ctx.stroke();
  }
  ctx.fillStyle = "#ffffff"; ctx.font = "11px Georgia, serif"; ctx.textAlign = "center";
  for (const l of LANDMARKS) ctx.fillText("◆", sx(l.x), sy(l.y) + 4);
  if (quest) {
    ctx.strokeStyle = "#ffe28a"; ctx.lineWidth = 3; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(sx(player.x), sy(player.y)); ctx.lineTo(sx(quest.place.x), sy(quest.place.y)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#ffe28a"; ctx.font = "800 18px Georgia, serif";
    ctx.fillText("▲", sx(quest.place.x), sy(quest.place.y) - 6);
  }
  ctx.fillStyle = "#ff5a4e"; ctx.beginPath(); ctx.arc(sx(player.x), sy(player.y), 6, 0, 7); ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.stroke();
}

export function drawControls(ctx) {
  ctx.textAlign = "center"; ctx.font = "600 15px Georgia, serif";
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.fillText("WASD walk · Shift run · E ferry at ⚓ dock · M map · wheel zoom · click waypoint",
    ctx.canvas.width / 2 + 60, ctx.canvas.height - 18);
}
