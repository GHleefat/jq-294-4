import {
  Pet,
  PetSpecies,
  PetTemperament,
  ServiceType,
  SPECIES_DATA,
  TEMPERAMENT_DATA,
  SERVICE_DATA,
  PET_NAMES,
  Equipment,
  BoardingPet,
  BoardingDuration,
  BOARDING_DURATION_DATA,
  BoardingCareType,
  BOARDING_CARE_DATA,
  ShopItem,
  SHOP_ITEMS_DATA,
} from "./petData";

const ALL_SPECIES: PetSpecies[] = [
  "orange_cat",
  "british_shorthair",
  "ragdoll",
  "siamese",
  "maine_coon",
  "corgi",
  "golden_retriever",
  "shiba",
  "poodle",
  "husky",
];

const TEMPERAMENTS: PetTemperament[] = ["calm", "normal", "impatient"];
const TEMPERAMENT_WEIGHTS = [0.3, 0.45, 0.25];

let petCounter = 0;

function weightedRandom(
  items: PetTemperament[],
  weights: number[],
): PetTemperament {
  const total = weights.reduce((s, w) => s + w, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

export function generateRandomPet(): Pet {
  petCounter++;
  const species = ALL_SPECIES[Math.floor(Math.random() * ALL_SPECIES.length)];
  const temperament = weightedRandom(TEMPERAMENTS, TEMPERAMENT_WEIGHTS);
  const speciesInfo = SPECIES_DATA[species];
  const names = PET_NAMES[species];
  const name = names[Math.floor(Math.random() * names.length)];
  const patienceBase = 60000 + Math.random() * 30000;
  const dirtyLevel = Math.floor(Math.random() * 3) + 1;

  return {
    id: `pet_${Date.now()}_${petCounter}`,
    species,
    name: `${name}`,
    emoji: speciesInfo.emoji,
    temperament,
    patienceMax: patienceBase,
    patienceCurrent: patienceBase,
    dirtyLevel,
    arrivedAt: Date.now(),
  };
}

export function calculateSatisfaction(patienceRatio: number): {
  satisfaction: "very_satisfied" | "satisfied" | "unsatisfied";
  reputationChange: number;
  label: string;
  emoji: string;
} {
  if (patienceRatio > 0.6) {
    return {
      satisfaction: "very_satisfied",
      reputationChange: 3,
      label: "非常满意",
      emoji: "😍",
    };
  }
  if (patienceRatio > 0.3) {
    return {
      satisfaction: "satisfied",
      reputationChange: 1,
      label: "满意",
      emoji: "😊",
    };
  }
  return {
    satisfaction: "unsatisfied",
    reputationChange: -2,
    label: "不满意",
    emoji: "😡",
  };
}

export function calculateServiceTime(
  serviceType: ServiceType,
  equipments: Equipment[],
): number {
  const base = SERVICE_DATA[serviceType].duration;
  let speedMultiplier = 1;

  for (const eq of equipments) {
    if (!eq.purchased) continue;
    if (eq.effectType === `speed_${serviceType}`) {
      speedMultiplier *= 0.7;
    }
  }

  return base * speedMultiplier;
}

export function calculateServicePrice(serviceType: ServiceType): number {
  return SERVICE_DATA[serviceType].price;
}

export function getSpeciesInfo(species: PetSpecies) {
  return SPECIES_DATA[species];
}

export function getTemperamentMultiplier(temperament: PetTemperament): number {
  return TEMPERAMENT_DATA[temperament].multiplier;
}

export function getPatienceDecayRate(temperament: PetTemperament): number {
  return TEMPERAMENT_DATA[temperament].multiplier;
}

let boardingCounter = 0;
const BOARDING_DURATIONS: BoardingDuration[] = ["short", "medium", "long"];
const BOARDING_WEIGHTS = [0.5, 0.35, 0.15];

function weightedDuration(): BoardingDuration {
  const total = BOARDING_WEIGHTS.reduce((s, w) => s + w, 0);
  let r = Math.random() * total;
  for (let i = 0; i < BOARDING_DURATIONS.length; i++) {
    r -= BOARDING_WEIGHTS[i];
    if (r <= 0) return BOARDING_DURATIONS[i];
  }
  return BOARDING_DURATIONS[0];
}

export function generateBoardingPet(pet?: Pet): BoardingPet {
  boardingCounter++;
  const basePet = pet || generateRandomPet();
  const duration = weightedDuration();
  const durationData = BOARDING_DURATION_DATA[duration];

  return {
    id: `boarding_${Date.now()}_${boardingCounter}`,
    pet: basePet,
    checkedInAt: Date.now(),
    duration,
    hunger: 80 + Math.random() * 20,
    happiness: 80 + Math.random() * 20,
    exercise: 80 + Math.random() * 20,
    lastCareTime: Date.now(),
    basePricePerMinute: durationData.pricePerMinute,
  };
}

export function calculateBoardingRevenue(
  boardingPet: BoardingPet,
  stayMs: number,
): {
  coins: number;
  reputationChange: number;
  satisfaction: "very_satisfied" | "satisfied" | "unsatisfied";
} {
  const minutes = stayMs / 60000;
  const baseCoins = Math.round(minutes * boardingPet.basePricePerMinute);

  const avgStats =
    (boardingPet.hunger + boardingPet.happiness + boardingPet.exercise) / 3;

  if (avgStats > 70) {
    return {
      coins: Math.round(baseCoins * 1.3),
      reputationChange: 4,
      satisfaction: "very_satisfied",
    };
  }
  if (avgStats > 40) {
    return {
      coins: baseCoins,
      reputationChange: 1,
      satisfaction: "satisfied",
    };
  }
  return {
    coins: Math.round(baseCoins * 0.6),
    reputationChange: -3,
    satisfaction: "unsatisfied",
  };
}

export function decayBoardingStats(
  boardingPet: BoardingPet,
  deltaMs: number,
): BoardingPet {
  const decayPerSec = 0.8;
  const decay = (deltaMs / 1000) * decayPerSec;

  return {
    ...boardingPet,
    hunger: Math.max(0, boardingPet.hunger - decay * 0.6),
    happiness: Math.max(0, boardingPet.happiness - decay * 0.4),
    exercise: Math.max(0, boardingPet.exercise - decay * 0.5),
  };
}

export function applyBoardingCare(
  boardingPet: BoardingPet,
  careType: BoardingCareType,
): BoardingPet {
  const care = BOARDING_CARE_DATA[careType];
  const stat = care.stat;

  return {
    ...boardingPet,
    [stat]: Math.min(100, boardingPet[stat] + care.value),
    lastCareTime: Date.now(),
  };
}

export function isBoardingReady(boardingPet: BoardingPet): boolean {
  const durationData = BOARDING_DURATION_DATA[boardingPet.duration];
  return Date.now() - boardingPet.checkedInAt >= durationData.stayMs;
}

export function getBoardingProgress(boardingPet: BoardingPet): number {
  const durationData = BOARDING_DURATION_DATA[boardingPet.duration];
  const elapsed = Date.now() - boardingPet.checkedInAt;
  return Math.min(1, elapsed / durationData.stayMs);
}

export function initializeShopInventory(): ShopItem[] {
  return SHOP_ITEMS_DATA.map((item) => ({
    ...item,
    stock: 5,
  }));
}

const CUSTOMER_NAMES = [
  "张女士",
  "李先生",
  "王阿姨",
  "陈叔叔",
  "刘小姐",
  "赵先生",
  "孙奶奶",
  "周大哥",
  "吴小妹",
  "郑老板",
];

export function generateShopSale(
  shopItems: ShopItem[],
): { itemId: string; customerName: string; profit: number } | null {
  const inStock = shopItems.filter((item) => item.stock > 0);
  if (inStock.length === 0) return null;

  const item = inStock[Math.floor(Math.random() * inStock.length)];
  const customerName =
    CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)];
  const profit = item.price - item.cost;

  return {
    itemId: item.id,
    customerName,
    profit,
  };
}

export function restockShopItem(item: ShopItem, amount: number): ShopItem {
  return {
    ...item,
    stock: item.stock + amount,
  };
}
