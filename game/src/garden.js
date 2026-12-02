// Garden state and rules for Petak Pagi: beds, moisture, fertility, days and orders.
// No drawing here; render.js reads this state and main.js feeds it player actions.
import { CROPS, SEASONS, WEATHERS, cropById } from "./crops.js";

export const COLS = 6;
export const ROWS = 4;
export const YEAR_DAYS = 28;

function emptyPlot() {
  return { crop: null, progress: 0, moisture: 0.45, fertility: 0.8, wateredToday: false };
}

export function seasonOfDay(day) {
  return Math.floor(((day - 1) % YEAR_DAYS) / 7);
}

export function dayOfYear(day) {
  return ((day - 1) % YEAR_DAYS) + 1;
}

// Deterministic weather so a season feels planned, not random: rain often in Sprout,
// dry spells in Sun, the odd frost night once Frost arrives.
export function weatherForDay(day) {
  const season = seasonOfDay(day);
  const d = dayOfYear(day);
  const table = [
    ["clear", "rain", "clear", "rain", "clear", "clear", "rain"],
    ["clear", "dry", "clear", "clear", "dry", "rain", "clear"],
    ["clear", "clear", "rain", "dry", "clear", "rain", "clear"],
    ["frost", "clear", "frost", "clear", "rain", "frost", "clear"],
  ];
  return table[season][(d - 1) % 7];
}

function makeOrder(day) {
  const season = seasonOfDay(day);
  const wanted = CROPS.filter((c) => c.fav === season);
  const crop = wanted.length ? wanted[day % wanted.length] : CROPS[day % CROPS.length];
  const qty = 3 + (day % 3);
  return { crop: crop.id, qty, reward: Math.round(crop.sell * qty * 1.6), done: false };
}

export function newGarden() {
  const plots = [];
  for (let i = 0; i < COLS * ROWS; i++) plots.push(emptyPlot());
  const state = {
    day: 4,
    coins: 126,
    plots,
    seeds: { lettuce: 6, carrot: 5, tomato: 4, corn: 3, berry: 2, pumpkin: 2 },
    harvest: { lettuce: 2, carrot: 1, tomato: 0, corn: 0, berry: 0, pumpkin: 0 },
    tool: "water",
    selectedSeed: "tomato",
    order: makeOrder(4),
    soldTotal: 0,
    harvestedTotal: 0,
    toast: "Water the dry beds, then End Day — tomatoes love the coming Sun season.",
    toastAt: 0,
  };
  // A terrace already mid-story: every growth stage on show, a few beds left free to plant.
  const planting = [
    ["lettuce", 1], ["carrot", 0.72], ["tomato", 0.45], ["corn", 0.2], [null, 0], ["berry", 0.55],
    ["carrot", 1], ["lettuce", 0.5], ["pumpkin", 0.3], ["tomato", 0.85], ["lettuce", 0.15], [null, 0],
    ["corn", 0.62], [null, 0], ["berry", 0.18], ["carrot", 0.35], ["tomato", 1], ["pumpkin", 0.08],
    [null, 0], ["lettuce", 0.8], ["corn", 1], ["carrot", 0.1], [null, 0], ["berry", 0.9],
  ];
  planting.forEach(([id, progress], i) => {
    const plot = plots[i];
    plot.moisture = [0.75, 0.35, 0.6, 0.25, 0.5, 0.7][i % 6];
    plot.fertility = 0.55 + ((i * 7) % 5) * 0.1;
    if (id) {
      plot.crop = id;
      plot.progress = progress;
    }
  });
  return state;
}

export function say(state, text, now) {
  state.toast = text;
  state.toastAt = now;
}

export function plantSeed(state, index, now) {
  const plot = state.plots[index];
  const crop = cropById(state.selectedSeed);
  if (plot.crop) return say(state, "That bed is already growing something.", now), false;
  if (state.seeds[crop.id] <= 0) return say(state, `No ${crop.name} seeds left — tap + in the satchel to buy more.`, now), false;
  state.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.progress = 0.02;
  say(state, `Planted ${crop.name}. Water it and it matures in about ${crop.days} watered days.`, now);
  return true;
}

export function waterPlot(state, index, now) {
  const plot = state.plots[index];
  const before = plot.moisture;
  plot.moisture = Math.min(1, plot.moisture + 0.55);
  plot.wateredToday = true;
  if (before < 0.3) say(state, "Good soak — that bed was thirsty. Moisture carries into tomorrow.", now);
  return true;
}

export function harvestPlot(state, index, now) {
  const plot = state.plots[index];
  if (!plot.crop) return say(state, "Nothing to harvest in that bed.", now), false;
  if (plot.progress < 1) return say(state, `${cropById(plot.crop).name} is still growing — wait for the golden ring.`, now), false;
  const crop = cropById(plot.crop);
  const bonus = crop.fav === seasonOfDay(state.day);
  const units = bonus ? 2 : 1;
  state.harvest[crop.id] += units;
  state.harvestedTotal += units;
  plot.crop = null;
  plot.progress = 0;
  plot.fertility = Math.max(0.15, plot.fertility - 0.22);
  say(state, `Harvested ${units}× ${crop.name}${bonus ? " — season bonus, double yield!" : ""} Sell it from the crate.`, now);
  return true;
}

export function clearPlot(state, index, now) {
  const plot = state.plots[index];
  if (plot.crop && plot.progress >= 1) return say(state, "That crop is ready — harvest it instead of hoeing it under.", now), false;
  plot.crop = null;
  plot.progress = 0;
  plot.fertility = Math.min(1, plot.fertility + 0.3);
  plot.moisture = Math.max(plot.moisture, 0.35);
  say(state, "Hoed and composted: fertility restored for the next planting.", now);
  return true;
}

export function buySeed(state, cropId, now) {
  const crop = cropById(cropId);
  if (state.coins < crop.seed) return say(state, `Not enough coins for ${crop.name} seed (${crop.seed}c). Sell some harvest first.`, now), false;
  state.coins -= crop.seed;
  state.seeds[crop.id] += 1;
  state.selectedSeed = crop.id;
  say(state, `Bought 1 ${crop.name} seed for ${crop.seed} coins.`, now);
  return true;
}

export function sellHarvest(state, cropId, now) {
  const crop = cropById(cropId);
  const qty = state.harvest[crop.id];
  if (qty <= 0) return say(state, `No ${crop.name} in the crate yet.`, now), false;
  const unit = crop.fav === seasonOfDay(state.day) ? Math.round(crop.sell * 1.5) : crop.sell;
  state.coins += unit * qty;
  state.soldTotal += unit * qty;
  state.harvest[crop.id] = 0;
  say(state, `Sold ${qty}× ${crop.name} for ${unit * qty} coins${unit > crop.sell ? " (season price!)" : ""}.`, now);
  return true;
}

export function deliverOrder(state, now) {
  const order = state.order;
  if (order.done) return say(state, "This season's order is already delivered.", now), false;
  if (state.harvest[order.crop] < order.qty) {
    return say(state, `Order needs ${order.qty}× ${cropById(order.crop).name}; crate holds ${state.harvest[order.crop]}.`, now), false;
  }
  state.harvest[order.crop] -= order.qty;
  state.coins += order.reward;
  state.soldTotal += order.reward;
  order.done = true;
  say(state, `Order delivered! +${order.reward} coins from the village kitchen.`, now);
  return true;
}

// One night passes: weather moves moisture, watered crops grow, fertility feeds growth.
export function endDay(state, now) {
  const todayWeather = WEATHERS[weatherForDay(state.day)];
  const season = seasonOfDay(state.day);
  let grew = 0;
  let thirsty = 0;
  for (const plot of state.plots) {
    plot.moisture = Math.max(0, Math.min(1, plot.moisture + todayWeather.moisture));
    if (!plot.crop) continue;
    const crop = cropById(plot.crop);
    plot.moisture = Math.max(0, plot.moisture - crop.thirst * 0.55);
    if (plot.progress >= 1) continue;
    if (plot.moisture >= 0.22) {
      const seasonBoost = crop.fav === season ? 1.35 : season === 3 && crop.fav !== 3 ? 0.75 : 1;
      const soilBoost = 0.65 + plot.fertility * 0.55;
      plot.progress = Math.min(1, plot.progress + (1 / crop.days) * todayWeather.growth * seasonBoost * soilBoost);
      grew += 1;
    } else {
      thirsty += 1;
    }
    plot.wateredToday = false;
  }
  state.day += 1;
  const newSeason = seasonOfDay(state.day);
  if (newSeason !== season) {
    state.order = makeOrder(state.day);
    say(state, `${SEASONS[newSeason].icon} ${SEASONS[newSeason].name} season begins — ${SEASONS[newSeason].note}. New kitchen order posted.`, now);
  } else {
    const w = WEATHERS[weatherForDay(state.day)];
    say(state, `Day ${dayOfYear(state.day)} of 28 · ${w.icon} ${w.name}. ${grew} crops grew${thirsty ? `, ${thirsty} too dry to grow` : ""}.`, now);
  }
  return true;
}
