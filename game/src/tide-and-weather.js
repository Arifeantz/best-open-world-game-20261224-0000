// The hook system: one rising tide and one day cycle drive every route choice.
// Tide 0 = causeways dry and fast. Tide 1 = causeways drowned, ferry or ridge only.
export function createSky() {
  return { dayT: 0.32, tideT: 0.18, rain: 0, rainTarget: 0, wind: 0.4 };
}

export function updateSky(sky, dt) {
  sky.dayT = (sky.dayT + dt / 240) % 1;          // a full day in four minutes
  sky.tideT = (sky.tideT + dt / 150) % 1;        // tide turns faster than the day
  sky.wind = 0.4 + 0.3 * Math.sin(sky.dayT * 40);
  if (Math.random() < dt / 45) sky.rainTarget = sky.rainTarget > 0 ? 0 : 0.8;
  sky.rain += (sky.rainTarget - sky.rain) * Math.min(1, dt * 0.4);
}

export function tideHeight(sky) {
  return 0.5 - 0.5 * Math.cos(sky.tideT * Math.PI * 2);
}

export function tideLabel(sky) {
  const h = tideHeight(sky), rising = sky.tideT < 0.5;
  if (h > 0.72) return "HIGH TIDE — causeways drowned";
  if (h > 0.45) return rising ? "Tide rising — causeways flooding" : "Tide falling — causeways emerging";
  return "LOW TIDE — causeways dry";
}

export function daylight(sky) {
  return Math.max(0, Math.sin(sky.dayT * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5);
}

export function clockLabel(sky) {
  const mins = Math.floor(sky.dayT * 24 * 60);
  const hh = String(Math.floor(mins / 60)).padStart(2, "0");
  const mm = String(mins % 60).padStart(2, "0");
  const phase = daylight(sky) > 0.75 ? "Day" : daylight(sky) > 0.35 ? "Golden hour" : "Night — lantern lit";
  return hh + ":" + mm + " · " + phase;
}
