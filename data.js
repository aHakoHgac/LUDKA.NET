const SYMBOLS = [
  { id: "lemon", icon: "🍋", weight: 1.5, val: 2 },
  { id: "cherry", icon: "🍒", weight: 1.5, val: 2 },
  { id: "clover", icon: "☘️", weight: 1.0, val: 4 },
  { id: "bell", icon: "🔔", weight: 1.0, val: 5 },
  { id: "diamond", icon: "💎", weight: 0.7, val: 8 },
  { id: "seven", icon: "7️⃣", weight: 0.4, val: 15 },
];

const CHARMS_POOL = [
  {
    id: "horseshoe",
    name: "Подкова",
    cost: 2,
    desc: "+2 к Удаче (подкручивает совпадения)",
    apply: (s) => {
      s.luck += 2;
    },
  },
  {
    id: "rock",
    name: "Красный камень",
    cost: 3,
    desc: "+0.5x к общему множителю выплат",
    apply: (s) => {
      s.mult += 0.5;
    },
  },
  {
    id: "fakecoin",
    name: "Фальшивая монета",
    cost: 2,
    desc: "+2 максимальных спина за раунд",
    apply: (s) => {
      s.maxSpins += 2;
      s.spins += 2;
    },
  },
  {
    id: "gold7",
    name: "Золотая семёрка",
    cost: 4,
    desc: "Увеличивает шанс выпадения 7️⃣",
    apply: (s) => {
      SYMBOLS.find((x) => x.id === "seven").weight += 0.6;
    },
  },
  {
    id: "bible",
    name: "Святая книга",
    cost: 3,
    desc: "Блокирует проклятие 666 (1 раз)",
    apply: (s) => {
      s.shield666 += 1;
    },
  },
  {
    id: "briefcase",
    name: "Кейс банкира",
    cost: 4,
    desc: "Мгновенно даёт +35 монет",
    apply: (s) => {
      s.coins += 35;
    },
  },
];

let state = {
  coins: 20,
  tickets: 3,
  deadline: 1,
  debt: 50,
  spins: 7,
  maxSpins: 7,
  luck: 0,
  mult: 1.0,
  shield666: 0,
  godMode: false,
  isSpinning: false,
  grid: Array(15).fill("❓"),
  inventory: new Array(),
  shop: new Array(),
};
