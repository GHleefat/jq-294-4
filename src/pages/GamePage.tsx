import { useState } from "react";
import StatusBar from "../components/StatusBar";
import WaitingQueue from "../components/WaitingQueue";
import GroomingStation from "../components/GroomingStation";
import UpgradeShop from "../components/UpgradeShop";
import PetShop from "../components/PetShop";
import BoardingArea from "../components/BoardingArea";
import SettlementPopup from "../components/SettlementPopup";
import BoardingSettlementPopup from "../components/BoardingSettlementPopup";
import GameOverScreen from "../components/GameOverScreen";
import { useGameStore } from "../store/gameStore";
import { useGameLoop } from "../hooks/useGameLoop";
import { ShoppingBag, Store } from "lucide-react";

type RightTab = "upgrade" | "shop";

export default function GamePage() {
  useGameLoop();
  const stations = useGameStore((s) => s.stations);
  const addPetToQueue = useGameStore((s) => s.addPetToQueue);
  const addBoardingPet = useGameStore((s) => s.addBoardingPet);

  const [rightTab, setRightTab] = useState<RightTab>("upgrade");

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50">
      <StatusBar />

      <div className="flex-1 flex overflow-hidden">
        <div className="w-72 flex-shrink-0 p-3 flex flex-col gap-3 overflow-hidden">
          <div className="h-1/2 min-h-[280px]">
            <WaitingQueue />
          </div>
          <div className="flex-1 min-h-[280px]">
            <BoardingArea />
          </div>
        </div>

        <div className="flex-1 p-3 flex flex-col gap-3 overflow-y-auto">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-bold text-orange-800 text-lg flex items-center gap-2">
              🏠 美容工作台
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => addBoardingPet()}
                className="px-3 py-1 bg-purple-300 hover:bg-purple-400 text-purple-900 rounded-full text-sm font-medium transition-colors"
              >
                + 寄养宠物
              </button>
              <button
                onClick={addPetToQueue}
                className="px-3 py-1 bg-orange-300 hover:bg-orange-400 text-orange-900 rounded-full text-sm font-medium transition-colors"
              >
                + 召唤宠物
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 flex-1">
            {stations.map((station) => (
              <GroomingStation key={station.id} station={station} />
            ))}
          </div>
        </div>

        <div className="w-64 flex-shrink-0 p-3 flex flex-col overflow-hidden">
          <div className="flex bg-white/60 rounded-xl p-1 mb-3 border border-orange-200">
            <button
              onClick={() => setRightTab("upgrade")}
              className={`
                flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all
                ${rightTab === "upgrade"
                  ? "bg-emerald-500 text-white shadow-sm"
                  : "text-emerald-700 hover:bg-emerald-50"
                }
              `}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              升级商店
            </button>
            <button
              onClick={() => setRightTab("shop")}
              className={`
                flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all
                ${rightTab === "shop"
                  ? "bg-rose-500 text-white shadow-sm"
                  : "text-rose-700 hover:bg-rose-50"
                }
              `}
            >
              <Store className="w-3.5 h-3.5" />
              宠物商店
            </button>
          </div>

          <div className="flex-1 min-h-0">
            {rightTab === "upgrade" && <UpgradeShop />}
            {rightTab === "shop" && <PetShop />}
          </div>
        </div>
      </div>

      <SettlementPopup />
      <BoardingSettlementPopup />
      <GameOverScreen />
    </div>
  );
}
