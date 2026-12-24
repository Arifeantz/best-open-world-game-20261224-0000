// Six deliveries across seven isles. Each task names a route choice, and the
// tide decides which choice is wise when you actually set out.
export const QUESTS = [
  { target: "lighthouse", title: "Carry the new chart to Gullwing Lighthouse",
    hint: "Causeway at low tide, ferry from Port Lumen dock at high tide." },
  { target: "archive", title: "Deliver the tide tables to the Cartographers' Archive",
    hint: "Chart Causeway is short; the ridge road never floods." },
  { target: "windmill", title: "Bring lamp oil to the Ember Windmill",
    hint: "Refill your own lantern at shrine-lanterns on the way." },
  { target: "bell", title: "Ring the Tide Bell before the next high tide",
    hint: "Sail from Archive Dock, or walk the Tidebell Causeway dry." },
  { target: "farshrine", title: "Cross to the Far Shrine with the festival flame",
    hint: "The long Far Shrine Causeway drowns first. Time it, or sail." },
  { target: "greatlantern", title: "Light the Great Lantern on Lantern Isle",
    hint: "Final crossing: causeway, ridge, or ferry — your lantern, your route." },
];

export function createQuestState() {
  return { index: 0, done: false, message: "", messageT: 0 };
}

export function currentQuest(state, landmarks) {
  if (state.done) return null;
  const q = QUESTS[state.index];
  return { ...q, place: landmarks.find((l) => l.id === q.target), step: state.index + 1, total: QUESTS.length };
}

export function checkQuestArrival(state, player, landmarks) {
  const q = currentQuest(state, landmarks);
  if (!q) return false;
  if (Math.hypot(player.x - q.place.x, player.y - q.place.y) > 95) return false;
  state.index += 1;
  if (state.index >= QUESTS.length) {
    state.done = true;
    state.message = "The Great Lantern burns. Every isle can see home now.";
  } else {
    state.message = "Delivered! Next: " + QUESTS[state.index].title;
  }
  state.messageT = 6;
  return true;
}
