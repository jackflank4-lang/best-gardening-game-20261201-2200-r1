// Petak Pagi entry point: input (mouse drag + keyboard), the frame loop, particles,
// and the ?shot=1..4 preset scenes the maker screenshots. Rules live in garden.js.
import { CROPS } from "./crops.js";
import {
  newGarden, plantSeed, waterPlot, harvestPlot, clearPlot,
  buySeed, sellHarvest, deliverOrder, endDay, weatherForDay, say,
} from "./garden.js";
import {
  VIEW, drawScene, plotAt, plotRect, TOOLS, toolRect, seedCardRect,
  endDayRect, buyRect, sellRect, deliverRect, inside,
} from "./render.js";
import { sfx, setMuted, isMuted } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");
canvas.width = VIEW.w;
canvas.height = VIEW.h;

const state = newGarden();
const ui = {
  mouse: { x: 430, y: 360 },
  hoverPlot: -1,
  particles: [],
  time: 0,
  pouring: false,
  raining: false,
  muted: false,
};
let dragging = false;
let lastDragPlot = -1;

function burst(x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.4 + Math.random());
    ui.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.9, r: 2.5 + Math.random() * 3, color });
  }
}

function announce() {
  status.textContent = state.toast;
}

function applyTool(index) {
  const r = plotRect(index);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  let ok = false;
  if (state.tool === "plant") { ok = plantSeed(state, index, ui.time); if (ok) { sfx.plant(); burst(cx, cy + 20, "#8a5a33", 10, 70); } }
  if (state.tool === "water") { ok = waterPlot(state, index, ui.time); sfx.water(); burst(cx - 30, cy - 30, "#5ab4ff", 16, 90); }
  if (state.tool === "harvest") { ok = harvestPlot(state, index, ui.time); if (ok) { sfx.harvest(); burst(cx, cy - 10, "#ffc400", 18, 110); } }
  if (state.tool === "hoe") { ok = clearPlot(state, index, ui.time); if (ok) { sfx.hoe(); burst(cx, cy + 24, "#c99a63", 12, 80); } }
  if (!ok && state.tool !== "water") sfx.deny();
  announce();
  return ok;
}

function finishDay() {
  endDay(state, ui.time);
  sfx.day();
  ui.raining = weatherForDay(state.day) === "rain";
  announce();
}

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.w,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.h,
  };
}

canvas.addEventListener("pointermove", (event) => {
  ui.mouse = toGameCoords(event);
  ui.hoverPlot = plotAt(ui.mouse.x, ui.mouse.y);
  ui.pouring = dragging && state.tool === "water";
  if (dragging && ui.hoverPlot >= 0 && ui.hoverPlot !== lastDragPlot) {
    lastDragPlot = ui.hoverPlot;
    applyTool(ui.hoverPlot);
  }
});

canvas.addEventListener("pointerdown", (event) => {
  ui.mouse = toGameCoords(event);
  const { x, y } = ui.mouse;
  for (let i = 0; i < TOOLS.length; i++) {
    if (inside(toolRect(i), x, y)) { state.tool = TOOLS[i].id; say(state, `${TOOLS[i].label} in hand. Click or drag across the beds.`, ui.time); announce(); return; }
  }
  for (let i = 0; i < CROPS.length; i++) {
    if (inside(seedCardRect(i), x, y)) {
      state.selectedSeed = CROPS[i].id;
      state.tool = "plant";
      say(state, `${CROPS[i].icon} ${CROPS[i].name} seed selected — ${CROPS[i].days} days, sells ${CROPS[i].sell}c. Click an empty bed.`, ui.time);
      announce();
      return;
    }
    if (inside(buyRect(i), x, y)) { if (buySeed(state, CROPS[i].id, ui.time)) sfx.coin(); else sfx.deny(); announce(); return; }
    if (inside(sellRect(i), x, y)) { if (sellHarvest(state, CROPS[i].id, ui.time)) sfx.coin(); else sfx.deny(); announce(); return; }
  }
  if (inside(deliverRect(), x, y)) { if (deliverOrder(state, ui.time)) sfx.coin(); else sfx.deny(); announce(); return; }
  if (inside(endDayRect(), x, y)) { finishDay(); return; }
  const index = plotAt(x, y);
  if (index >= 0) {
    dragging = true;
    lastDragPlot = index;
    ui.pouring = state.tool === "water";
    applyTool(index);
  }
});

window.addEventListener("pointerup", () => { dragging = false; ui.pouring = false; lastDragPlot = -1; });

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key >= "1" && key <= "6") {
    const crop = CROPS[Number(key) - 1];
    state.selectedSeed = crop.id;
    state.tool = "plant";
    say(state, `${crop.icon} ${crop.name} seed in hand.`, ui.time);
  } else if (key === "w") { state.tool = "water"; say(state, "Watering can in hand — drag to soak several beds.", ui.time); }
  else if (key === "h") { state.tool = "harvest"; say(state, "Basket in hand — click a ★ READY bed.", ui.time); }
  else if (key === "t") { state.tool = "hoe"; say(state, "Hoe in hand — clears a bed and restores fertility.", ui.time); }
  else if (key === " " || key === "enter") { event.preventDefault(); finishDay(); return; }
  else if (key === "m") { ui.muted = setMuted(!isMuted()); say(state, ui.muted ? "Sound off." : "Sound on.", ui.time); }
  else return;
  announce();
});

// Preset scenes for screenshots: real garden state, arranged through the same fields
// play uses, so each frame is the game itself at a different moment of the season.
function stageShot(name) {
  if (name === "2") {
    state.day = 6; // Sprout season, rain on the calendar
    state.tool = "water";
    ui.mouse = { x: 430, y: 330 };
    ui.pouring = true;
    ui.raining = true;
    say(state, "Rain over the terrace — beds drink it in, moisture carries to tomorrow.", 0);
    for (let i = 0; i < 26; i++) {
      ui.particles.push({ x: 380 + Math.random() * 90, y: 300 + Math.random() * 70, vx: -30 - Math.random() * 40, vy: 90 + Math.random() * 90, life: 0.95, r: 2.5 + Math.random() * 3, color: "#5ab4ff" });
    }
  } else if (name === "3") {
    state.day = 11; // Sun season: tomatoes and corn at their best
    state.tool = "harvest";
    ui.mouse = { x: 300, y: 300 };
    const ready = ["tomato", "corn", "lettuce", "carrot", "berry", "tomato", "corn", "pumpkin", "lettuce", "tomato", "carrot", "corn"];
    state.plots.forEach((plot, i) => {
      if (i < ready.length) { plot.crop = ready[i]; plot.progress = 1; plot.moisture = 0.7; }
      else if (plot.crop) plot.progress = Math.max(plot.progress, 0.55);
    });
    state.harvest = { lettuce: 4, carrot: 3, tomato: 5, corn: 4, berry: 2, pumpkin: 1 };
    state.coins = 214;
    say(state, "Sun season ★ — tomatoes and corn ready, crate full. Harvest, sell, deliver the order.", 0);
    burst(300, 280, "#ffc400", 22, 120);
  } else if (name === "4") {
    state.day = 17; // Harvest season begins; calendar has advanced
    state.tool = "plant";
    state.selectedSeed = "pumpkin";
    ui.mouse = { x: 560, y: 430 };
    state.order = { crop: "berry", qty: 4, reward: 371, done: false };
    state.plots.forEach((plot, i) => {
      const autumn = ["pumpkin", "berry", "carrot", null, "pumpkin", "berry", "lettuce", "pumpkin", "berry", null, "carrot", "pumpkin",
        "berry", "pumpkin", null, "berry", "carrot", "pumpkin", null, "berry", "pumpkin", "lettuce", null, "berry"];
      plot.crop = autumn[i];
      plot.progress = autumn[i] ? [0.9, 0.6, 0.35, 0, 0.15, 1][i % 6] : 0;
      plot.moisture = 0.4 + (i % 4) * 0.15;
    });
    state.harvest = { lettuce: 1, carrot: 2, tomato: 0, corn: 1, berry: 3, pumpkin: 2 };
    state.coins = 386;
    say(state, "🍂 Harvest season — pumpkins and blueberries pay ★ prices. Plant for the order.", 0);
  } else {
    // Shot 1 / normal start: rich terrace, watering can in hand over a thirsty bed.
    state.tool = "water";
    ui.mouse = { x: 430, y: 350 };
    ui.pouring = false;
  }
  ui.hoverPlot = plotAt(ui.mouse.x, ui.mouse.y);
  announce();
}

const shot = new URLSearchParams(window.location.search).get("shot");
if (shot) stageShot(shot);
else ui.raining = weatherForDay(state.day) === "rain";

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  ui.time = now;
  for (const p of ui.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.life -= dt * 0.9;
  }
  ui.particles = ui.particles.filter((p) => p.life > 0);
  if (ui.pouring && state.tool === "water" && Math.random() < 0.7) {
    ui.particles.push({ x: ui.mouse.x - 36, y: ui.mouse.y + 4, vx: -40 - Math.random() * 30, vy: 60, life: 0.8, r: 2.5, color: "#5ab4ff" });
  }
  drawScene(ctx, state, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
