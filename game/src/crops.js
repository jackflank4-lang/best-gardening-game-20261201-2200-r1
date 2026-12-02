// Crop catalogue for Petak Pagi: every plant's schedule, price and favourite season.
// Seasons run seven days each: 0 Sprout, 1 Sun, 2 Harvest, 3 Frost, then the year repeats.
export const SEASONS = [
  { name: "Sprout", icon: "🌱", sky: "#bfe8c9", note: "gentle rain, fast leaves" },
  { name: "Sun", icon: "☀️", sky: "#ffe9a8", note: "hot days drink the soil" },
  { name: "Harvest", icon: "🍂", sky: "#f6c98b", note: "fruit sweetens, orders pay well" },
  { name: "Frost", icon: "❄️", sky: "#cfe4f2", note: "slow growth, hardy crops shine" },
];

export const WEATHERS = {
  clear: { name: "Clear", icon: "☀️", moisture: -0.16, growth: 1 },
  rain: { name: "Rain", icon: "🌧️", moisture: 0.45, growth: 1.05 },
  dry: { name: "Dry wind", icon: "🌬️", moisture: -0.34, growth: 0.9 },
  frost: { name: "Frost night", icon: "❄️", moisture: -0.06, growth: 0.72 },
};

// days: watered days to mature. seed: coin cost. sell: coin price per harvested unit.
// thirst: moisture drained per day. fav: season index that pays a 50% bonus and grows faster.
export const CROPS = [
  { id: "lettuce", name: "Lettuce", icon: "🥬", days: 3, seed: 4, sell: 11, thirst: 0.22, fav: 0, leaf: "#58b368", fruit: "#a8dd8e", kind: "leafy" },
  { id: "carrot", name: "Carrot", icon: "🥕", days: 4, seed: 5, sell: 16, thirst: 0.18, fav: 0, leaf: "#3e9b4f", fruit: "#f08a24", kind: "root" },
  { id: "tomato", name: "Tomato", icon: "🍅", days: 6, seed: 9, sell: 34, thirst: 0.3, fav: 1, leaf: "#2f7d46", fruit: "#e23b2e", kind: "vine" },
  { id: "corn", name: "Corn", icon: "🌽", days: 7, seed: 10, sell: 42, thirst: 0.28, fav: 1, leaf: "#7ab648", fruit: "#f4c542", kind: "stalk" },
  { id: "berry", name: "Blueberry", icon: "🫐", days: 8, seed: 14, sell: 58, thirst: 0.24, fav: 2, leaf: "#3a7d5c", fruit: "#4b5cc4", kind: "bush" },
  { id: "pumpkin", name: "Pumpkin", icon: "🎃", days: 10, seed: 16, sell: 84, thirst: 0.32, fav: 2, leaf: "#4c9455", fruit: "#ef7d1a", kind: "gourd" },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || CROPS[0];
}

// Growth stage from progress 0..1: 0 seed, 1 sprout, 2 young, 3 grown, 4 ready.
export function stageOf(progress) {
  if (progress >= 1) return 4;
  if (progress >= 0.68) return 3;
  if (progress >= 0.38) return 2;
  if (progress >= 0.12) return 1;
  return 0;
}

export const STAGE_NAMES = ["seed", "sprout", "young", "grown", "ready to harvest"];
