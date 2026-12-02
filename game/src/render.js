// Canvas rendering for Petak Pagi: terrace beds, recognisable crops at every stage,
// the watering can in hand, seed/harvest inventory panels and the 28-day season calendar.
import { CROPS, SEASONS, WEATHERS, cropById, stageOf } from "./crops.js";
import { COLS, ROWS, dayOfYear, seasonOfDay, weatherForDay } from "./garden.js";

export const VIEW = { w: 1280, h: 800 };
const BED = { x: 24, y: 122, size: 128, gap: 8 };
const PANEL = { x: 848, y: 118, w: 408, h: 542 };
const BAR = { y: 672, h: 112 };

export function plotRect(index) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  return { x: BED.x + col * (BED.size + BED.gap), y: BED.y + row * (BED.size + BED.gap), w: BED.size, h: BED.size };
}
export function plotAt(x, y) {
  for (let i = 0; i < COLS * ROWS; i++) {
    const r = plotRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}
export const TOOLS = [
  { id: "plant", icon: "🌱", label: "Plant", key: "1-6" },
  { id: "water", icon: "🚿", label: "Water", key: "W" },
  { id: "harvest", icon: "🧺", label: "Harvest", key: "H" },
  { id: "hoe", icon: "⛏️", label: "Hoe", key: "T" },
];
export function toolRect(i) { return { x: 24 + i * 84, y: BAR.y + 8, w: 78, h: 76 }; }
export function seedCardRect(i) { return { x: 372 + i * 116, y: BAR.y + 8, w: 110, h: 76 }; }
export function endDayRect() { return { x: 1076, y: BAR.y + 8, w: 180, h: 76 }; }
export function buyRect(i) { return { x: PANEL.x + PANEL.w - 58, y: PANEL.y + 34 + i * 30, w: 46, h: 24 }; }
export function sellRect(i) { return { x: PANEL.x + PANEL.w - 72, y: PANEL.y + 252 + i * 30, w: 60, h: 24 }; }
export function deliverRect() { return { x: PANEL.x + PANEL.w - 118, y: PANEL.y + PANEL.h - 52, w: 106, h: 38 }; }
export function inside(r, x, y) { return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h; }

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function text(ctx, s, x, y, size, color, align = "left", weight = 600) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}
function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
}

function drawLeaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, crop, stage, cx, cy, s, time, seed) {
  const sway = Math.sin(time / 700 + seed) * 2;
  if (stage === 0) {
    ctx.fillStyle = "#8a5a33";
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.ellipse(cx + i * 14 * s, cy + 8 * s, 5 * s, 3.5 * s, 0.4, 0, Math.PI * 2); ctx.fill(); }
    drawLeaf(ctx, cx, cy + 4 * s, 16 * s, -0.9, crop.leaf);
    drawLeaf(ctx, cx, cy + 4 * s, 16 * s, -2.2, crop.leaf);
    return;
  }
  const h = [0, 26, 48, 70, 78][stage] * s;
  ctx.strokeStyle = "#2e6b3e";
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 26 * s);
  ctx.quadraticCurveTo(cx + sway, cy - h / 2, cx + sway * 1.6, cy + 26 * s - h);
  ctx.stroke();
  const topX = cx + sway * 1.6;
  const topY = cy + 26 * s - h;
  const leaves = 2 + stage * 2;
  for (let i = 0; i < leaves; i++) {
    const t = i / leaves;
    const lx = cx + sway * t * 1.4;
    const ly = cy + 22 * s - h * t;
    drawLeaf(ctx, lx, ly, (22 + stage * 7) * s, i % 2 ? -0.45 : Math.PI + 0.45, i % 2 ? crop.leaf : mix(crop.leaf, "#ffffff", 0.18));
  }
  if (crop.kind === "leafy") {
    for (let i = 0; i < 5 + stage; i++) {
      const a = (i / (5 + stage)) * Math.PI * 2;
      drawLeaf(ctx, cx + Math.cos(a) * 12 * s, cy + 14 * s + Math.sin(a) * 6 * s, (26 + stage * 8) * s, a, i % 2 ? crop.fruit : crop.leaf);
    }
  }
  if (crop.kind === "root" && stage >= 2) {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 13 * s, cy + 16 * s);
    ctx.lineTo(cx + 13 * s, cy + 16 * s);
    ctx.lineTo(cx, cy + (30 + stage * 5) * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#c96a12";
    ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(cx - 8 * s, cy + 24 * s); ctx.lineTo(cx + 8 * s, cy + 24 * s); ctx.stroke();
  }
  if (stage >= 3) {
    const fruits = crop.kind === "gourd" ? 1 : crop.kind === "bush" ? 7 : crop.kind === "stalk" ? 2 : 3;
    for (let i = 0; i < fruits; i++) {
      const fx = crop.kind === "gourd" ? cx : topX + ((i % 3) - 1) * 24 * s;
      const fy = crop.kind === "gourd" ? cy + 18 * s : topY + 16 * s + Math.floor(i / 3) * 22 * s + (i % 2) * 8 * s;
      const r = (crop.kind === "gourd" ? 30 : crop.kind === "bush" ? 8 : crop.kind === "stalk" ? 11 : 13) * s * (stage === 4 ? 1.15 : 0.8);
      ctx.fillStyle = stage === 4 ? crop.fruit : mix(crop.fruit, "#9dbb6a", 0.45);
      if (crop.kind === "stalk") {
        ctx.beginPath(); ctx.ellipse(fx, fy, r * 0.62, r * 1.5, 0.25, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#d9a51f"; ctx.lineWidth = 1.6 * s;
        for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(fx - r * 0.5, fy + k * r * 0.5); ctx.lineTo(fx + r * 0.5, fy + k * r * 0.5); ctx.stroke(); }
      } else if (crop.kind === "gourd") {
        for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.ellipse(fx + k * r * 0.42, fy, r * 0.55, r * 0.82, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = "#5c7a2e"; ctx.fillRect(fx - 3 * s, fy - r - 6 * s, 6 * s, 10 * s);
      } else {
        ctx.beginPath(); ctx.arc(fx, fy, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.beginPath(); ctx.arc(fx - r * 0.35, fy - r * 0.35, r * 0.28, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}

function drawPlot(ctx, state, index, ui) {
  const r = plotRect(index);
  const plot = state.plots[index];
  // Wooden bed frame, then soil whose colour tells the moisture story.
  ctx.fillStyle = "#7a4a26";
  rr(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12); ctx.fill();
  ctx.fillStyle = mix("#c99a63", "#5d3a20", plot.moisture);
  rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.16)";
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + i * 30);
    ctx.bezierCurveTo(r.x + 40, r.y + i * 30 - 5, r.x + 88, r.y + i * 30 + 5, r.x + r.w - 8, r.y + i * 30);
    ctx.stroke();
  }
  if (plot.crop) {
    const crop = cropById(plot.crop);
    const stage = stageOf(plot.progress);
    if (stage === 4) {
      ctx.strokeStyle = `rgba(255,196,0,${0.75 + Math.sin(ui.time / 220) * 0.25})`;
      ctx.lineWidth = 4;
      rr(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 9); ctx.stroke();
      ctx.fillStyle = "#f4b400";
      rr(ctx, r.x + 30, r.y + 5, 68, 20, 10); ctx.fill();
      text(ctx, "★ READY", r.x + r.w / 2, r.y + 15, 12, "#4a3200", "center", 800);
    }
    drawPlant(ctx, crop, stage, r.x + r.w / 2, r.y + 66, 0.92, ui.time, index * 1.7);
    text(ctx, `${crop.icon} ${crop.name}`, r.x + 8, r.y + r.h - 26, 12, "#fff8e7", "left", 700);
    // Growth bar.
    ctx.fillStyle = "rgba(0,0,0,0.35)"; rr(ctx, r.x + 8, r.y + r.h - 16, 70, 7, 3); ctx.fill();
    ctx.fillStyle = stage === 4 ? "#ffc400" : "#7ed957"; rr(ctx, r.x + 8, r.y + r.h - 16, 70 * Math.min(1, plot.progress), 7, 3); ctx.fill();
  } else {
    ctx.strokeStyle = "rgba(255,248,231,0.55)";
    ctx.setLineDash([6, 6]); ctx.lineWidth = 2;
    rr(ctx, r.x + 14, r.y + 14, r.w - 28, r.h - 44, 10); ctx.stroke();
    ctx.setLineDash([]);
    text(ctx, "+", r.x + r.w / 2, r.y + 48, 34, "rgba(255,248,231,0.75)", "center", 700);
    text(ctx, "empty bed", r.x + r.w / 2, r.y + 78, 12, "rgba(255,248,231,0.85)", "center", 600);
  }
  // Moisture drops + fertility dots, bottom-right of every bed.
  const drops = Math.round(plot.moisture * 4);
  text(ctx, "💧".repeat(Math.max(0, drops)) || "· dry", r.x + r.w - 6, r.y + r.h - 26, 11, "#dff3ff", "right", 600);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i < Math.round(plot.fertility * 4) ? "#ffd166" : "rgba(255,255,255,0.25)";
    ctx.beginPath(); ctx.arc(r.x + r.w - 44 + i * 11, r.y + r.h - 12, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  if (ui.hoverPlot === index) {
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
    rr(ctx, r.x - 1, r.y - 1, r.w + 2, r.h + 2, 11); ctx.stroke();
  }
}

// The watering can, big and unmistakably in hand: sleeve, hand on the handle, spout pouring.
export function drawWateringCan(ctx, x, y, pouring, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(pouring ? -0.32 : -0.08);
  // Sleeve and hand gripping the handle.
  ctx.fillStyle = "#0e7c7b";
  rr(ctx, 26, -46, 58, 26, 12); ctx.fill();
  ctx.fillStyle = "#f2b98a";
  ctx.beginPath(); ctx.arc(30, -30, 13, 0, Math.PI * 2); ctx.fill();
  // Handle.
  ctx.strokeStyle = "#155e63"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(6, -22, 24, Math.PI * 0.9, Math.PI * 2.05); ctx.stroke();
  // Body.
  const grad = ctx.createLinearGradient(-34, -24, 34, 34);
  grad.addColorStop(0, "#2bb3a3"); grad.addColorStop(1, "#0e7c7b");
  ctx.fillStyle = grad;
  rr(ctx, -34, -24, 68, 56, 14); ctx.fill();
  ctx.fillStyle = "#0a5c5b"; rr(ctx, -34, 20, 68, 12, 6); ctx.fill();
  ctx.fillStyle = "#bff3ec"; rr(ctx, -26, -16, 20, 34, 8); ctx.fill();
  text(ctx, "💧", 8, 2, 22, "#ffffff", "center", 700);
  // Spout and rose head.
  ctx.strokeStyle = "#0e7c7b"; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-30, 16); ctx.lineTo(-72, -14); ctx.stroke();
  ctx.fillStyle = "#f4b400";
  ctx.beginPath(); ctx.ellipse(-78, -18, 13, 9, -0.7, 0, Math.PI * 2); ctx.fill();
  if (pouring) {
    ctx.strokeStyle = "rgba(90,180,255,0.85)"; ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      const dx = -86 - i * 4 + Math.sin(time / 60 + i) * 3;
      ctx.beginPath(); ctx.moveTo(dx, -10); ctx.quadraticCurveTo(dx - 8, 22, dx - 14, 52 + (i % 3) * 10); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawHeader(ctx, state, ui) {
  ctx.fillStyle = "#0b4f4a";
  ctx.fillRect(0, 0, VIEW.w, 58);
  text(ctx, "🌿 Petak Pagi — Terrace Garden", 24, 30, 27, "#fff8e7", "left", 800);
  const season = SEASONS[seasonOfDay(state.day)];
  const weather = WEATHERS[weatherForDay(state.day)];
  const tomorrow = WEATHERS[weatherForDay(state.day + 1)];
  const pills = [
    `🪙 ${state.coins} coins`,
    `${season.icon} ${season.name} · Day ${dayOfYear(state.day)}/28`,
    `${weather.icon} ${weather.name} today → ${tomorrow.icon} ${tomorrow.name}`,
    ui.muted ? "🔇 M" : "🔊 M",
  ];
  let x = 560;
  for (const p of pills) {
    ctx.font = '700 15px "Segoe UI", system-ui, sans-serif';
    const w = ctx.measureText(p).width + 26;
    ctx.fillStyle = "rgba(255,248,231,0.14)"; rr(ctx, x, 13, w, 32, 16); ctx.fill();
    text(ctx, p, x + w / 2, 30, 15, "#fff8e7", "center", 700);
    x += w + 10;
  }
}

function drawCalendar(ctx, state) {
  ctx.fillStyle = "#fff3d6";
  ctx.fillRect(0, 58, VIEW.w, 52);
  text(ctx, "Season calendar", 24, 84, 14, "#6b4a1f", "left", 800);
  const x0 = 158, cell = 24.5;
  // Season name above each seven-day block, so the year reads at a glance.
  SEASONS.forEach((season, i) => {
    const x = x0 + i * (7 * cell + 6);
    const current = i === seasonOfDay(state.day);
    text(ctx, `${season.icon} ${season.name}${current ? " ★" : ""}`, x + 2, 65, 11, current ? "#0b4f4a" : "#8a6a2a", "left", 800);
  });
  for (let d = 1; d <= 28; d++) {
    const season = Math.floor((d - 1) / 7);
    const x = x0 + (d - 1) * cell + (season > 0 ? season * 6 : 0);
    const today = d === dayOfYear(state.day);
    ctx.fillStyle = ["#bfe8c9", "#ffe9a8", "#f6c98b", "#cfe4f2"][season];
    if (d < dayOfYear(state.day)) ctx.fillStyle = mix(ctx.fillStyle, "#8a7a5f", 0.45);
    rr(ctx, x, 73, 22, 32, 6); ctx.fill();
    if (today) { ctx.strokeStyle = "#0b4f4a"; ctx.lineWidth = 3; rr(ctx, x, 73, 22, 32, 6); ctx.stroke(); }
    text(ctx, String(d), x + 11, 84, 12, "#3d2c12", "center", 800);
    text(ctx, WEATHERS[weatherForDay(state.day - dayOfYear(state.day) + d)].icon, x + 11, 97, 10, "#3d2c12", "center", 600);
  }
  // Toast / guidance on the right of the calendar strip.
  ctx.fillStyle = "#0e7c7b"; rr(ctx, 880, 64, 376, 40, 12); ctx.fill();
  ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
  const words = state.toast.split(" ");
  let line = "", lines = [];
  for (const w of words) {
    if (ctx.measureText(line + " " + w).width > 352 && line) { lines.push(line); line = w; } else line = line ? line + " " + w : w;
  }
  if (line) lines.push(line);
  lines.slice(0, 2).forEach((l, i) => text(ctx, l, 892, 78 + i * 15, 13, "#ffffff", "left", 600));
}

function drawPanel(ctx, state) {
  ctx.fillStyle = "#fffaf0";
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 16); ctx.fill();
  ctx.strokeStyle = "#e3cf9f"; ctx.lineWidth = 2; rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 16); ctx.stroke();
  const season = seasonOfDay(state.day);
  text(ctx, "🎒 Seed Satchel", PANEL.x + 16, PANEL.y + 20, 18, "#0b4f4a", "left", 800);
  text(ctx, "tap + to buy", PANEL.x + PANEL.w - 16, PANEL.y + 20, 12, "#8a7a5f", "right", 600);
  CROPS.forEach((crop, i) => {
    const y = PANEL.y + 34 + i * 30;
    if (state.selectedSeed === crop.id) { ctx.fillStyle = "#e2f4e4"; rr(ctx, PANEL.x + 8, y - 2, PANEL.w - 16, 28, 8); ctx.fill(); }
    text(ctx, `${crop.icon} ${crop.name}`, PANEL.x + 16, y + 12, 15, "#2c2416", "left", 700);
    text(ctx, `× ${state.seeds[crop.id]}`, PANEL.x + 150, y + 12, 15, "#0b4f4a", "left", 800);
    text(ctx, `${crop.days}d · ${crop.seed}c · loves ${SEASONS[crop.fav].icon}${crop.fav === season ? " ★" : ""}`, PANEL.x + 196, y + 12, 12, "#6b5a3a", "left", 600);
    const b = buyRect(i);
    ctx.fillStyle = state.coins >= crop.seed ? "#f4b400" : "#d8cdb4"; rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
    text(ctx, "+ buy", b.x + b.w / 2, b.y + 13, 12, "#4a3200", "center", 800);
  });
  const crateY = PANEL.y + 226;
  ctx.strokeStyle = "#e3cf9f"; ctx.beginPath(); ctx.moveTo(PANEL.x + 14, crateY - 8); ctx.lineTo(PANEL.x + PANEL.w - 14, crateY - 8); ctx.stroke();
  text(ctx, "🧺 Harvest Crate", PANEL.x + 16, crateY + 8, 18, "#0b4f4a", "left", 800);
  text(ctx, `sold ${state.soldTotal}c so far`, PANEL.x + PANEL.w - 16, crateY + 8, 12, "#8a7a5f", "right", 600);
  CROPS.forEach((crop, i) => {
    const y = PANEL.y + 252 + i * 30;
    const unit = crop.fav === season ? Math.round(crop.sell * 1.5) : crop.sell;
    text(ctx, `${crop.icon} ${crop.name}`, PANEL.x + 16, y + 12, 15, "#2c2416", "left", 700);
    text(ctx, `× ${state.harvest[crop.id]}`, PANEL.x + 150, y + 12, 15, state.harvest[crop.id] ? "#b3540e" : "#9a8a6a", "left", 800);
    text(ctx, `${unit}c each${crop.fav === season ? " ★ season price" : ""}`, PANEL.x + 196, y + 12, 12, "#6b5a3a", "left", 600);
    const b = sellRect(i);
    ctx.fillStyle = state.harvest[crop.id] ? "#58b368" : "#d8cdb4"; rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
    text(ctx, "Sell", b.x + b.w / 2, b.y + 13, 12, "#ffffff", "center", 800);
  });
  // Kitchen order: the strategic pull toward what the season rewards.
  const oy = PANEL.y + PANEL.h - 96;
  ctx.fillStyle = "#fdf0d5"; rr(ctx, PANEL.x + 12, oy, PANEL.w - 24, 84, 12); ctx.fill();
  ctx.strokeStyle = "#f4b400"; ctx.lineWidth = 2; rr(ctx, PANEL.x + 12, oy, PANEL.w - 24, 84, 12); ctx.stroke();
  const orderCrop = cropById(state.order.crop);
  text(ctx, "🍲 Village Kitchen Order", PANEL.x + 24, oy + 18, 16, "#7a4a00", "left", 800);
  text(ctx, state.order.done ? "Delivered — thank you! New order next season." :
    `Wants ${state.order.qty}× ${orderCrop.icon} ${orderCrop.name} · crate has ${state.harvest[orderCrop.id]} · pays ${state.order.reward}c`,
    PANEL.x + 24, oy + 44, 14, "#4a3a18", "left", 600);
  text(ctx, `Plant for ${SEASONS[season].name}: ★ crops grow faster, yield double, sell +50%.`, PANEL.x + 24, oy + 66, 12, "#8a6a2a", "left", 600);
  if (!state.order.done) {
    const b = deliverRect();
    ctx.fillStyle = state.harvest[orderCrop.id] >= state.order.qty ? "#f4b400" : "#d8cdb4";
    rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
    text(ctx, "Deliver", b.x + b.w / 2, b.y + 20, 14, "#4a3200", "center", 800);
  }
}

function drawToolbar(ctx, state) {
  ctx.fillStyle = "#0b4f4a";
  ctx.fillRect(0, BAR.y, VIEW.w, VIEW.h - BAR.y);
  TOOLS.forEach((tool, i) => {
    const r = toolRect(i);
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? "#f4b400" : "rgba(255,248,231,0.14)";
    rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.fill();
    if (tool.id === "water") drawWateringCan(ctx, r.x + r.w / 2 + 6, r.y + 34, false, 0);
    else text(ctx, tool.icon, r.x + r.w / 2, r.y + 28, 30, "#ffffff", "center", 700);
    text(ctx, tool.label, r.x + r.w / 2, r.y + 58, 13, active ? "#4a3200" : "#fff8e7", "center", 800);
    text(ctx, tool.key, r.x + r.w / 2, r.y + 70, 10, active ? "#7a5a00" : "#bfe3d8", "center", 600);
  });
  const season = seasonOfDay(state.day);
  CROPS.forEach((crop, i) => {
    const r = seedCardRect(i);
    const active = state.tool === "plant" && state.selectedSeed === crop.id;
    ctx.fillStyle = active ? "#fff3d6" : "rgba(255,248,231,0.12)";
    rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.fill();
    if (active) { ctx.strokeStyle = "#f4b400"; ctx.lineWidth = 3; rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.stroke(); }
    text(ctx, crop.icon, r.x + 24, r.y + 26, 28, "#ffffff", "center", 700);
    text(ctx, crop.name, r.x + 44, r.y + 20, 14, active ? "#2c2416" : "#fff8e7", "left", 800);
    text(ctx, `×${state.seeds[crop.id]} seeds`, r.x + 44, r.y + 38, 11, active ? "#6b5a3a" : "#bfe3d8", "left", 600);
    text(ctx, `${crop.days}d · sell ${crop.sell}c ${crop.fav === season ? "★" : SEASONS[crop.fav].icon}`, r.x + 10, r.y + 58, 11, active ? "#6b5a3a" : "#bfe3d8", "left", 600);
    text(ctx, `key ${i + 1}`, r.x + r.w - 8, r.y + 68, 10, active ? "#9a8a6a" : "#7fb8a8", "right", 600);
  });
  const e = endDayRect();
  ctx.fillStyle = "#f4b400"; rr(ctx, e.x, e.y, e.w, e.h, 16); ctx.fill();
  text(ctx, "🌙 End Day", e.x + e.w / 2, e.y + 30, 21, "#4a3200", "center", 800);
  text(ctx, "Space · crops grow overnight", e.x + e.w / 2, e.y + 54, 11, "#7a5a00", "center", 600);
  text(ctx, "Click / drag beds · 1-6 seeds · W water · H harvest · T hoe · M mute", 24, BAR.y + 100, 12, "#bfe3d8", "left", 600);
}

function drawRain(ctx, ui) {
  ctx.strokeStyle = "rgba(120,190,255,0.55)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 90; i++) {
    const x = ((i * 149 + ui.time * 0.55) % (VIEW.w + 80)) - 40;
    const y = ((i * 97 + ui.time * 0.9) % 560) + 110;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 20); ctx.stroke();
  }
  ctx.fillStyle = "rgba(70,110,160,0.10)";
  ctx.fillRect(0, 110, VIEW.w, 562);
}

export function drawScene(ctx, state, ui) {
  const season = SEASONS[seasonOfDay(state.day)];
  ctx.fillStyle = mix(season.sky, "#7ec850", 0.45);
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Terrace grass stripes behind the beds.
  ctx.fillStyle = "rgba(255,255,255,0.10)";
  for (let i = 0; i < 6; i++) ctx.fillRect(0, 118 + i * 92, 840, 44);
  for (let i = 0; i < COLS * ROWS; i++) drawPlot(ctx, state, i, ui);
  drawPanel(ctx, state);
  drawHeader(ctx, state, ui);
  drawCalendar(ctx, state);
  drawToolbar(ctx, state);
  if (ui.raining) drawRain(ctx, ui);
  // Particles: water splashes, harvest sparkles, coin pops.
  for (const p of ui.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The tool in hand follows the mouse over the beds.
  if (ui.mouse.y > 110 && ui.mouse.y < BAR.y && ui.mouse.x < PANEL.x - 6) {
    if (state.tool === "water") drawWateringCan(ctx, ui.mouse.x + 46, ui.mouse.y - 6, ui.pouring, ui.time);
    else {
      const icon = state.tool === "plant" ? cropById(state.selectedSeed).icon : state.tool === "harvest" ? "🧺" : "⛏️";
      ctx.fillStyle = "rgba(255,248,231,0.92)";
      ctx.beginPath(); ctx.arc(ui.mouse.x + 26, ui.mouse.y - 18, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#f4b400"; ctx.lineWidth = 3; ctx.stroke();
      text(ctx, icon, ui.mouse.x + 26, ui.mouse.y - 17, 26, "#2c2416", "center", 700);
    }
  }
}
