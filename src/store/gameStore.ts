import { create } from "zustand";
import {
  Pet,
  Equipment,
  ServiceType,
  SettlementData,
  EQUIPMENT_DATA,
  SNACK_PATIENCE_BOOST,
  BoardingPet,
  BoardingCareType,
  ShopItem,
  ShopSale,
  BOARDING_DURATION_DATA,
  BOARDING_CARE_DATA,
} from "../utils/petData";
import {
  generateRandomPet,
  calculateSatisfaction,
  calculateServiceTime,
  calculateServicePrice,
  getPatienceDecayRate,
  generateBoardingPet,
  decayBoardingStats,
  applyBoardingCare,
  calculateBoardingRevenue,
  isBoardingReady,
  initializeShopInventory,
  generateShopSale,
  restockShopItem,
} from "../utils/gameLogic";

export interface StationState {
  id: string;
  pet: Pet | null;
  serviceType: ServiceType | null;
  progress: number;
  progressMax: number;
  isWorking: boolean;
  feedAnimation: boolean;
}

export interface PurchaseFeedback {
  show: boolean;
  equipmentId: string;
  text: string;
}

export interface BoardingSettlementData {
  boardingId: string;
  pet: Pet;
  coins: number;
  satisfaction: "very_satisfied" | "satisfied" | "unsatisfied";
  reputationChange: number;
  durationName: string;
}

export interface ShopSaleFeedback {
  show: boolean;
  customerName: string;
  itemName: string;
  itemEmoji: string;
  profit: number;
}

interface GameStore {
  coins: number;
  reputation: number;
  level: number;
  petsServed: number;
  queue: Pet[];
  stations: StationState[];
  equipments: Equipment[];
  snackCount: number;
  isPaused: boolean;
  isGameOver: boolean;
  selectedStationId: string | null;
  settlement: SettlementData | null;
  lastSpawnTime: number;
  spawnInterval: number;
  maxQueueSize: number;
  draggedPetId: string | null;
  purchaseFeedback: PurchaseFeedback | null;
  feedingPetId: string | null;
  boardingPets: BoardingPet[];
  maxBoardingSlots: number;
  boardingSettlement: BoardingSettlementData | null;
  lastBoardingSpawnTime: number;
  boardingSpawnInterval: number;
  shopInventory: ShopItem[];
  shopSales: ShopSale[];
  lastShopSaleTime: number;
  shopSaleInterval: number;
  shopSaleFeedback: ShopSaleFeedback | null;

  addPetToQueue: () => void;
  assignPetToStation: (petId: string, stationId: string) => void;
  selectService: (stationId: string, serviceType: ServiceType) => void;
  updateGameTick: (deltaMs: number) => void;
  dismissSettlement: () => void;
  purchaseEquipment: (equipmentId: string) => void;
  feedPet: (
    petId: string,
    location: "queue" | "station",
    stationId?: string,
  ) => void;
  togglePause: () => void;
  resetGame: () => void;
  setDraggedPetId: (id: string | null) => void;
  dismissPurchaseFeedback: () => void;
  addBoardingPet: (petId?: string) => void;
  careBoardingPet: (boardingId: string, careType: BoardingCareType) => void;
  checkoutBoardingPet: (boardingId: string) => void;
  dismissBoardingSettlement: () => void;
  restockShopItemAction: (itemId: string, amount: number) => void;
  dismissShopSaleFeedback: () => void;
  useShopItemOnBoardingPet: (itemId: string, boardingId: string) => void;
}

const createInitialStations = (): StationState[] => [
  {
    id: "station_1",
    pet: null,
    serviceType: null,
    progress: 0,
    progressMax: 0,
    isWorking: false,
    feedAnimation: false,
  },
  {
    id: "station_2",
    pet: null,
    serviceType: null,
    progress: 0,
    progressMax: 0,
    isWorking: false,
    feedAnimation: false,
  },
];

const createInitialEquipments = (): Equipment[] =>
  EQUIPMENT_DATA.map((eq) => ({ ...eq, purchased: false }));

export const useGameStore = create<GameStore>((set, get) => ({
  coins: 50,
  reputation: 30,
  level: 1,
  petsServed: 0,
  queue: [],
  stations: createInitialStations(),
  equipments: createInitialEquipments(),
  snackCount: 3,
  isPaused: false,
  isGameOver: false,
  selectedStationId: null,
  settlement: null,
  lastSpawnTime: Date.now(),
  spawnInterval: 8000,
  maxQueueSize: 8,
  draggedPetId: null,
  purchaseFeedback: null,
  feedingPetId: null,
  boardingPets: [],
  maxBoardingSlots: 3,
  boardingSettlement: null,
  lastBoardingSpawnTime: Date.now(),
  boardingSpawnInterval: 15000,
  shopInventory: initializeShopInventory(),
  shopSales: [],
  lastShopSaleTime: Date.now(),
  shopSaleInterval: 10000,
  shopSaleFeedback: null,

  addPetToQueue: () => {
    const { queue, maxQueueSize } = get();
    if (queue.length >= maxQueueSize) return;
    const pet = generateRandomPet();
    set({ queue: [...queue, pet] });
  },

  assignPetToStation: (petId: string, stationId: string) => {
    const { queue, stations } = get();
    const pet = queue.find((p) => p.id === petId);
    if (!pet) return;
    const station = stations.find((s) => s.id === stationId);
    if (!station || station.pet) return;

    set({
      queue: queue.filter((p) => p.id !== petId),
      stations: stations.map((s) =>
        s.id === stationId
          ? {
              ...s,
              pet: { ...pet },
              serviceType: null,
              progress: 0,
              progressMax: 0,
              isWorking: false,
            }
          : s,
      ),
      selectedStationId: stationId,
    });
  },

  selectService: (stationId: string, serviceType: ServiceType) => {
    const { stations, equipments } = get();
    const station = stations.find((s) => s.id === stationId);
    if (!station || !station.pet) return;

    const serviceTime = calculateServiceTime(serviceType, equipments);
    set({
      stations: stations.map((s) =>
        s.id === stationId
          ? {
              ...s,
              serviceType,
              progress: 0,
              progressMax: serviceTime,
              isWorking: true,
            }
          : s,
      ),
      selectedStationId: null,
    });
  },

  updateGameTick: (deltaMs: number) => {
    const state = get();
    if (state.isPaused || state.isGameOver) return;

    const {
      queue,
      stations,
      equipments,
      lastSpawnTime,
      spawnInterval,
      boardingPets,
      maxBoardingSlots,
      lastBoardingSpawnTime,
      boardingSpawnInterval,
      shopInventory,
      lastShopSaleTime,
      shopSaleInterval,
    } = state;

    const newQueue = queue.map((pet) => {
      const decayRate = getPatienceDecayRate(pet.temperament);
      const newPatience = pet.patienceCurrent - deltaMs * decayRate;
      return { ...pet, patienceCurrent: Math.max(0, newPatience) };
    });

    let reputationDelta = 0;
    const expiredQueuePets = newQueue.filter((p) => p.patienceCurrent <= 0);
    reputationDelta += expiredQueuePets.length * -1;
    const remainingQueue = newQueue.filter((p) => p.patienceCurrent > 0);

    const newStations: StationState[] = [];
    let completedStation: StationState | null = null;

    for (const s of stations) {
      let updated = { ...s };

      if (updated.pet && !updated.isWorking) {
        const decayRate = getPatienceDecayRate(updated.pet.temperament);
        const newPatience =
          updated.pet.patienceCurrent - deltaMs * decayRate * 0.5;
        updated.pet = {
          ...updated.pet,
          patienceCurrent: Math.max(0, newPatience),
        };
        if (updated.pet.patienceCurrent <= 0) {
          reputationDelta -= 1;
          updated = {
            ...updated,
            pet: null,
            serviceType: null,
            progress: 0,
            progressMax: 0,
            isWorking: false,
          };
        }
      }

      if (updated.isWorking && updated.pet) {
        const decayRate = getPatienceDecayRate(updated.pet.temperament);
        const newPatience =
          updated.pet.patienceCurrent - deltaMs * decayRate * 0.3;
        updated.pet = {
          ...updated.pet,
          patienceCurrent: Math.max(0, newPatience),
        };

        const newProgress = updated.progress + deltaMs;
        if (newProgress >= updated.progressMax) {
          updated.progress = updated.progressMax;
          if (!completedStation) {
            completedStation = { ...updated };
          }
        } else {
          updated.progress = newProgress;
        }
      }

      newStations.push(updated);
    }

    let updatedBoardingPets = boardingPets.map((bp) =>
      decayBoardingStats(bp, deltaMs),
    );

    const now = Date.now();
    const shouldSpawn = now - lastSpawnTime >= spawnInterval;
    const shouldSpawnBoarding =
      now - lastBoardingSpawnTime >= boardingSpawnInterval;
    const shouldShopSale = now - lastShopSaleTime >= shopSaleInterval;

    let newCoins = state.coins;
    let newShopInventory = [...shopInventory];
    let newShopSaleFeedback = state.shopSaleFeedback;
    let newLastShopSaleTime = lastShopSaleTime;

    if (shouldShopSale && Math.random() < 0.6) {
      const sale = generateShopSale(newShopInventory);
      if (sale) {
        const soldItem = newShopInventory.find((i) => i.id === sale.itemId);
        if (soldItem) {
          newShopInventory = newShopInventory.map((item) =>
            item.id === sale.itemId ? { ...item, stock: item.stock - 1 } : item,
          );
          newCoins += soldItem.price;
          newLastShopSaleTime = now;
          newShopSaleFeedback = {
            show: true,
            customerName: sale.customerName,
            itemName: soldItem.name,
            itemEmoji: soldItem.emoji,
            profit: sale.profit,
          };
        }
      }
    }

    if (shouldSpawnBoarding && updatedBoardingPets.length < maxBoardingSlots) {
      if (Math.random() < 0.7) {
        const newBoardingPet = generateBoardingPet();
        updatedBoardingPets = [...updatedBoardingPets, newBoardingPet];
      }
    }

    if (completedStation && completedStation.pet) {
      const patienceRatio =
        completedStation.pet.patienceCurrent / completedStation.pet.patienceMax;
      const sat = calculateSatisfaction(patienceRatio);
      const price = calculateServicePrice(completedStation.serviceType!);
      const finalReputation =
        state.reputation + reputationDelta + sat.reputationChange;

      set({
        queue: remainingQueue,
        stations: newStations.map((s) =>
          s.id === completedStation!.id
            ? {
                ...s,
                pet: null,
                serviceType: null,
                progress: 0,
                progressMax: 0,
                isWorking: false,
              }
            : s,
        ),
        coins: newCoins + price,
        reputation: Math.max(0, finalReputation),
        petsServed: state.petsServed + 1,
        settlement: {
          stationId: completedStation.id,
          pet: completedStation.pet,
          service: completedStation.serviceType!,
          coins: price,
          satisfaction: sat.satisfaction,
          reputationChange: sat.reputationChange,
        },
        isGameOver: finalReputation <= 0,
        lastSpawnTime: shouldSpawn ? now : lastSpawnTime,
        lastBoardingSpawnTime: shouldSpawnBoarding
          ? now
          : lastBoardingSpawnTime,
        boardingPets: updatedBoardingPets,
        shopInventory: newShopInventory,
        shopSaleFeedback: newShopSaleFeedback,
        lastShopSaleTime: newLastShopSaleTime,
      });
      if (shouldSpawn) {
        get().addPetToQueue();
      }
      return;
    }

    const finalReputation = state.reputation + reputationDelta;
    set({
      queue: remainingQueue,
      stations: newStations,
      reputation: Math.max(0, finalReputation),
      isGameOver: finalReputation <= 0,
      lastSpawnTime: shouldSpawn ? now : lastSpawnTime,
      lastBoardingSpawnTime: shouldSpawnBoarding ? now : lastBoardingSpawnTime,
      boardingPets: updatedBoardingPets,
      shopInventory: newShopInventory,
      shopSaleFeedback: newShopSaleFeedback,
      lastShopSaleTime: newLastShopSaleTime,
      coins: newCoins,
    });
    if (shouldSpawn) {
      get().addPetToQueue();
    }
  },

  dismissSettlement: () => {
    set({ settlement: null });
  },

  purchaseEquipment: (equipmentId: string) => {
    const { coins, equipments, stations, snackCount } = get();
    const eq = equipments.find((e) => e.id === equipmentId);
    if (!eq || coins < eq.price) return;
    if (eq.equipmentType === "permanent" && eq.purchased) return;

    let feedbackText = "";

    if (eq.effectType === "snack") {
      set({
        coins: coins - eq.price,
        snackCount: snackCount + 1,
        purchaseFeedback: {
          show: true,
          equipmentId,
          text: `+1 ${eq.emoji} ${eq.name}`,
        },
      });
      return;
    }

    if (eq.effectType === "new_station") {
      const newStation: StationState = {
        id: `station_${stations.length + 1}`,
        pet: null,
        serviceType: null,
        progress: 0,
        progressMax: 0,
        isWorking: false,
        feedAnimation: false,
      };
      set({
        coins: coins - eq.price,
        stations: [...stations, newStation],
        equipments: equipments.map((e) =>
          e.id === equipmentId ? { ...e, purchased: true } : e,
        ),
        purchaseFeedback: {
          show: true,
          equipmentId,
          text: `🎉 ${eq.name} 已就位！`,
        },
      });
    } else {
      feedbackText = eq.effectType.startsWith("speed_")
        ? `⚡ ${eq.description}`
        : `✨ ${eq.description}`;
      set({
        coins: coins - eq.price,
        equipments: equipments.map((e) =>
          e.id === equipmentId ? { ...e, purchased: true } : e,
        ),
        purchaseFeedback: {
          show: true,
          equipmentId,
          text: feedbackText,
        },
      });
    }
  },

  feedPet: (
    petId: string,
    location: "queue" | "station",
    stationId?: string,
  ) => {
    const { snackCount, queue, stations } = get();
    if (snackCount <= 0) return;

    if (location === "queue") {
      set({
        snackCount: snackCount - 1,
        queue: queue.map((pet) =>
          pet.id === petId
            ? {
                ...pet,
                patienceCurrent: Math.min(
                  pet.patienceMax,
                  pet.patienceCurrent + SNACK_PATIENCE_BOOST,
                ),
              }
            : pet,
        ),
        feedingPetId: petId,
      });
    } else if (location === "station" && stationId) {
      set({
        snackCount: snackCount - 1,
        stations: stations.map((s) =>
          s.id === stationId && s.pet
            ? {
                ...s,
                pet: {
                  ...s.pet,
                  patienceCurrent: Math.min(
                    s.pet.patienceMax,
                    s.pet.patienceCurrent + SNACK_PATIENCE_BOOST,
                  ),
                },
                feedAnimation: true,
              }
            : s,
        ),
        feedingPetId: petId,
      });
    }

    setTimeout(() => {
      set({ feedingPetId: null });
      if (stationId) {
        const currentStations = get().stations;
        set({
          stations: currentStations.map((s) =>
            s.id === stationId ? { ...s, feedAnimation: false } : s,
          ),
        });
      }
    }, 800);
  },

  dismissPurchaseFeedback: () => {
    set({ purchaseFeedback: null });
  },

  addBoardingPet: (petId?: string) => {
    const { boardingPets, maxBoardingSlots, queue } = get();
    if (boardingPets.length >= maxBoardingSlots) return;

    let basePet: Pet | undefined;
    let newQueue = queue;
    if (petId) {
      basePet = queue.find((p) => p.id === petId);
      if (basePet) {
        newQueue = queue.filter((p) => p.id !== petId);
      }
    }

    const newBoarding = generateBoardingPet(basePet);
    set({
      boardingPets: [...boardingPets, newBoarding],
      queue: newQueue,
    });
  },

  careBoardingPet: (boardingId: string, careType: BoardingCareType) => {
    const { boardingPets } = get();
    const boarding = boardingPets.find((b) => b.id === boardingId);
    if (!boarding) return;

    const care = BOARDING_CARE_DATA[careType];
    const cooldownLeft = boarding.lastCareTime + care.cooldownMs - Date.now();
    if (cooldownLeft > 0) return;

    set({
      boardingPets: boardingPets.map((b) =>
        b.id === boardingId ? applyBoardingCare(b, careType) : b,
      ),
    });
  },

  checkoutBoardingPet: (boardingId: string) => {
    const { boardingPets, reputation, coins } = get();
    const boarding = boardingPets.find((b) => b.id === boardingId);
    if (!boarding) return;
    if (!isBoardingReady(boarding)) return;

    const stayMs = BOARDING_DURATION_DATA[boarding.duration].stayMs;
    const result = calculateBoardingRevenue(boarding, stayMs);
    const durationName = BOARDING_DURATION_DATA[boarding.duration].name;

    set({
      boardingPets: boardingPets.filter((b) => b.id !== boardingId),
      coins: coins + result.coins,
      reputation: Math.max(0, reputation + result.reputationChange),
      boardingSettlement: {
        boardingId,
        pet: boarding.pet,
        coins: result.coins,
        satisfaction: result.satisfaction,
        reputationChange: result.reputationChange,
        durationName,
      },
      isGameOver: reputation + result.reputationChange <= 0,
    });
  },

  dismissBoardingSettlement: () => {
    set({ boardingSettlement: null });
  },

  restockShopItemAction: (itemId: string, amount: number) => {
    const { coins, shopInventory } = get();
    const item = shopInventory.find((i) => i.id === itemId);
    if (!item) return;

    const totalCost = item.cost * amount;
    if (coins < totalCost) return;

    set({
      coins: coins - totalCost,
      shopInventory: shopInventory.map((i) =>
        i.id === itemId ? restockShopItem(i, amount) : i,
      ),
      purchaseFeedback: {
        show: true,
        equipmentId: itemId,
        text: `📦 补货 ${item.emoji}${item.name} x${amount}`,
      },
    });
  },

  dismissShopSaleFeedback: () => {
    set({ shopSaleFeedback: null });
  },

  useShopItemOnBoardingPet: (itemId: string, boardingId: string) => {
    const { shopInventory, boardingPets } = get();
    const item = shopInventory.find((i) => i.id === itemId);
    const boarding = boardingPets.find((b) => b.id === boardingId);
    if (!item || !boarding || item.stock <= 0 || !item.effect) return;

    set({
      shopInventory: shopInventory.map((i) =>
        i.id === itemId ? { ...i, stock: i.stock - 1 } : i,
      ),
      boardingPets: boardingPets.map((b) =>
        b.id === boardingId
          ? {
              ...b,
              [item.effect!.type]: Math.min(
                100,
                b[item.effect!.type as "hunger" | "happiness" | "exercise"] +
                  item.effect!.value,
              ),
            }
          : b,
      ),
    });
  },

  togglePause: () => {
    set({ isPaused: !get().isPaused });
  },

  resetGame: () => {
    set({
      coins: 50,
      reputation: 30,
      level: 1,
      petsServed: 0,
      queue: [],
      stations: createInitialStations(),
      equipments: createInitialEquipments(),
      snackCount: 3,
      isPaused: false,
      isGameOver: false,
      selectedStationId: null,
      settlement: null,
      lastSpawnTime: Date.now(),
      spawnInterval: 8000,
      draggedPetId: null,
      purchaseFeedback: null,
      feedingPetId: null,
      boardingPets: [],
      boardingSettlement: null,
      lastBoardingSpawnTime: Date.now(),
      shopInventory: initializeShopInventory(),
      shopSales: [],
      lastShopSaleTime: Date.now(),
      shopSaleFeedback: null,
    });
  },

  setDraggedPetId: (id: string | null) => {
    set({ draggedPetId: id });
  },
}));
