// TIDE LANTERN — The Ferry Cartographer. An open world of seven isles where
// one rising tide floods the causeways, so every delivery is a route choice:
// dry causeway, long ridge road, or the sail ferry — by lantern light.
import { LANDMARKS, SHRINES, DOCKS, SHELLS, WORLD } from "./world-data.js";
import { createSky, updateSky, tideHeight, daylight } from "./tide-and-weather.js";
import { createQuestState, currentQuest, checkQuestArrival } from "./quest-chain.js";
import { createPlayer, updatePlayer, toggleFerry } from "./player-and-ferry.js";
import { drawSea, drawIsles, drawCausewaysAndRoads, drawForestsAndHouses,
  drawLandmarks, drawShrinesDocksShells, drawRouteLine } from "./draw-world.js";
import { drawTitleBanner, drawTaskPanel, drawGauges, drawMinimap, drawControls } from "./hud-and-map.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const player = createPlayer();
const sky = createSky();
const quests = createQuestState();
const keys = { left: false, right: false, up: false, down: false, run: false };
let zoom = 0.72, bigMap = false, waypoint = null, toast = "", toastT = 0, elapsed = 0;

function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
addEventListener("resize", resize); resize();

const KEYMAP = { KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right",
  KeyW: "up", ArrowUp: "up", KeyS: "down", ArrowDown: "down", ShiftLeft: "run", ShiftRight: "run" };
addEventListener("keydown", (e) => {
  if (KEYMAP[e.code]) { keys[KEYMAP[e.code]] = true; e.preventDefault(); }
  if (e.code === "KeyE") { toast = toggleFerry(player, DOCKS); toastT = 5; }
  if (e.code === "KeyM") bigMap = !bigMap;
});
addEventListener("keyup", (e) => { if (KEYMAP[e.code]) keys[KEYMAP[e.code]] = false; });
addEventListener("wheel", (e) => { zoom = Math.max(0.42, Math.min(1.15, zoom - Math.sign(e.deltaY) * 0.06)); });
canvas.addEventListener("click", (e) => {
  const cam = camera();
  waypoint = { x: cam.x + e.clientX / zoom, y: cam.y + e.clientY / zoom };
  toast = "Waypoint set — the pale line is yours, the gold route is the task.";
  toastT = 4;
});

function camera() {
  const vw = canvas.width / zoom, vh = canvas.height / zoom;
  return {
    x: Math.max(0, Math.min(WORLD.w - vw, player.x - vw / 2)),
    y: Math.max(0, Math.min(WORLD.h - vh, player.y - vh / 2)),
  };
}

function drawCartographer(cam) {
  const x = player.x - cam.x, y = player.y - cam.y;
  if (player.sailing) drawFerry(x, y);
  const bob = Math.abs(Math.sin(player.walkPhase)) * 4;
  const swing = Math.sin(player.walkPhase) * 10;
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath(); ctx.ellipse(x, y + 26, 20, 7, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#33415e"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x - swing, y + 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x + swing, y + 26); ctx.stroke();
  ctx.fillStyle = "#c6453a"; // red cartographer's coat, readable at distance
  ctx.beginPath(); ctx.roundRect(x - 14, y - 24 - bob, 28, 36, 9); ctx.fill();
  ctx.fillStyle = "#f2c79b";
  ctx.beginPath(); ctx.arc(x, y - 36 - bob, 13, 0, 7); ctx.fill();
  ctx.fillStyle = "#31556e"; // wide chart-hat
  ctx.beginPath(); ctx.ellipse(x, y - 46 - bob, 24, 7, 0, 0, 7); ctx.fill();
  ctx.fillRect(x - 11, y - 60 - bob, 22, 15);
  const lx = x + player.facing * 26, ly = y - 8 - bob + Math.sin(elapsed * 3) * 2;
  ctx.strokeStyle = "#5c4a30"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + player.facing * 12, y - 16 - bob); ctx.lineTo(lx, ly - 12); ctx.stroke();
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 95);
  glow.addColorStop(0, "rgba(255,214,110,0.85)");
  glow.addColorStop(0.35, "rgba(255,190,80,0.30)");
  glow.addColorStop(1, "rgba(255,190,80,0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly, 95, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffca55"; ctx.beginPath(); ctx.arc(lx, ly, 9, 0, 7); ctx.fill();
  ctx.strokeStyle = "#5c4a30"; ctx.lineWidth = 2; ctx.strokeRect(lx - 8, ly - 12, 16, 22);
  ctx.fillStyle = "#ffffff"; ctx.font = "700 15px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText(player.sailing ? "You · ferry cartographer" : "You · ferry cartographer", x, y + 48);
}

function drawFerry(x, y) {
  ctx.save(); ctx.translate(x, y + 16); ctx.rotate(player.boatAngle);
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath(); ctx.ellipse(4, 14, 58, 16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#8a5a34";
  ctx.beginPath(); ctx.moveTo(-58, 0); ctx.lineTo(62, 0); ctx.lineTo(38, 24); ctx.lineTo(-38, 24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#a9743f"; ctx.fillRect(-58, -6, 120, 8);
  ctx.strokeStyle = "#5c4a30"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -86); ctx.stroke();
  ctx.fillStyle = "#fff6e0";
  ctx.beginPath(); ctx.moveTo(3, -84); ctx.lineTo(3, -10); ctx.lineTo(52, -10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c6453a";
  ctx.beginPath(); ctx.moveTo(0, -86); ctx.lineTo(30, -78); ctx.lineTo(0, -70); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawSkyOverlay() {
  const light = daylight(sky);
  if (light < 0.92) {
    ctx.fillStyle = "rgba(10,18,54," + ((0.92 - light) * 0.52) + ")";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (light > 0.3 && light < 0.72) { // golden hour wash
    ctx.fillStyle = "rgba(255,150,70,0.13)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (sky.rain > 0.05) {
    ctx.strokeStyle = "rgba(200,230,255," + sky.rain * 0.55 + ")"; ctx.lineWidth = 2;
    for (let i = 0; i < 130; i++) {
      const x = (i * 173 + elapsed * 520) % canvas.width;
      const y = (i * 97 + elapsed * 760) % canvas.height;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 22); ctx.stroke();
    }
  }
}

function collectAndDiscover() {
  for (const s of SHELLS) {
    if (!s.taken && Math.hypot(player.x - s.x, player.y - s.y) < 42) {
      s.taken = true; player.shells += 1;
      toast = "Star shell " + player.shells + "/24 — off-road noticing pays.";
      toastT = 4;
    }
  }
  for (const s of SHRINES) {
    if (Math.hypot(player.x - s.x, player.y - s.y) < 70) {
      if (!s.lit) { s.lit = true; toast = "Shrine-lantern lit. Oil refilled."; toastT = 4; }
      player.oil = Math.min(100, player.oil + 2.2);
    }
  }
}

// Screenshot presets: ?shot=cover|ferry|night|map stages a real scene of this
// same game (position, tide, hour, quest) so screenshots show it truthfully.
function applyShotPreset() {
  const shot = new URLSearchParams(location.search).get("shot");
  if (shot === "cover") {
    player.x = 900; player.y = 1715; player.facing = 1; zoom = 0.62;
    sky.dayT = 0.30; sky.tideT = 0.30; // golden light, causeway flooding
  } else if (shot === "ferry") {
    player.x = 2250; player.y = 760; player.boatX = 2250; player.boatY = 760;
    player.sailing = true; player.boatAngle = -0.35; zoom = 0.62;
    sky.dayT = 0.36; sky.tideT = 0.52; quests.index = 3;
    SHRINES[4].lit = true; SHRINES[5].lit = true; player.shells = 7;
  } else if (shot === "night") {
    player.x = 2620; player.y = 620; zoom = 0.66;
    sky.dayT = 0.98; sky.tideT = 0.08; quests.index = 5;
    SHRINES.forEach((s, i) => { s.lit = i < 7; }); player.shells = 16;
  } else if (shot === "map") {
    player.x = 1950; player.y = 1850; zoom = 0.40; bigMap = true;
    sky.dayT = 0.34; sky.tideT = 0.62; quests.index = 4;
    SHRINES.forEach((s, i) => { s.lit = i < 5; }); player.shells = 11;
  }
}
applyShotPreset();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  elapsed += dt;
  updateSky(sky, dt);
  const flooded = updatePlayer(player, keys, dt, tideHeight(sky));
  if (flooded && toastT <= 0) { toast = "Knee-deep! This causeway is flooding — hurry, turn back, or sail."; toastT = 3; }
  if (player.oil < 18 && toastT <= 0) { toast = "Lantern oil low — refill at a shrine-lantern on the isles."; toastT = 3; }
  collectAndDiscover();
  if (checkQuestArrival(quests, player, LANDMARKS)) { toast = quests.message; toastT = 6; }
  if (toastT > 0) toastT -= dt;

  const cam = camera();
  const quest = currentQuest(quests, LANDMARKS);
  ctx.save(); ctx.scale(zoom, zoom);
  const vw = canvas.width / zoom, vh = canvas.height / zoom;
  drawSea(ctx, cam, vw, vh, elapsed, tideHeight(sky));
  drawIsles(ctx, cam);
  drawCausewaysAndRoads(ctx, cam, tideHeight(sky), elapsed);
  drawForestsAndHouses(ctx, cam, vw, vh);
  drawShrinesDocksShells(ctx, cam, elapsed);
  if (waypoint) drawRouteLine(ctx, cam, player, waypoint, elapsed);
  if (quest) drawRouteLine(ctx, cam, player, quest.place, elapsed);
  drawLandmarks(ctx, cam, elapsed, quest ? quest.place.id : "");
  drawCartographer(cam);
  ctx.restore();

  drawSkyOverlay();
  drawTitleBanner(ctx, canvas.width);
  drawTaskPanel(ctx, quest, player, toastT > 0 ? toast : "");
  drawGauges(ctx, sky, player, SHRINES.filter((s) => s.lit).length);
  drawMinimap(ctx, player, quest);
  drawControls(ctx);
  if (bigMap) drawBigMapNote(quest);
  requestAnimationFrame(frame);
}

function drawBigMapNote(quest) {
  ctx.fillStyle = "rgba(8,24,36,0.55)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(12,32,44,0.88)";
  ctx.beginPath(); ctx.roundRect(canvas.width / 2 - 470, 268, 940, 118, 16); ctx.fill();
  ctx.strokeStyle = "rgba(255,226,138,0.6)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#ffe28a"; ctx.font = "800 31px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("THE SEVEN ISLES — read the tide before you choose a route", canvas.width / 2, 308);
  ctx.fillStyle = "#ffffff"; ctx.font = "600 20px Georgia, serif";
  ctx.fillText(quest ? "Gold route: " + quest.title : "All deliveries done", canvas.width / 2, 340);
  ctx.fillText("Causeways drown at high tide · ridge roads never flood · ⚓ docks launch the ferry", canvas.width / 2, 368);
  drawMinimap(ctx, player, quest);
}
requestAnimationFrame(frame);
