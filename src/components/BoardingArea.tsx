import { useGameStore } from "../store/gameStore";
import {
  BOARDING_DURATION_DATA,
  BOARDING_CARE_DATA,
  BoardingCareType,
} from "../utils/petData";
import { getBoardingProgress, isBoardingReady } from "../utils/gameLogic";
import { Home, Users, Utensils, Footprints, Gamepad2, Check } from "lucide-react";

export default function BoardingArea() {
  const boardingPets = useGameStore((s) => s.boardingPets);
  const maxBoardingSlots = useGameStore((s) => s.maxBoardingSlots);
  const addBoardingPet = useGameStore((s) => s.addBoardingPet);
  const careBoardingPet = useGameStore((s) => s.careBoardingPet);
  const checkoutBoardingPet = useGameStore((s) => s.checkoutBoardingPet);
  const draggedPetId = useGameStore((s) => s.draggedPetId);
  const queue = useGameStore((s) => s.queue);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const petId = e.dataTransfer.getData("petId");
    if (petId) {
      addBoardingPet(petId);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleCare = (boardingId: string, careType: BoardingCareType) => {
    careBoardingPet(boardingId, careType);
  };

  const handleCheckout = (boardingId: string) => {
    checkoutBoardingPet(boardingId);
  };

  const getStatColor = (value: number) => {
    if (value > 60) return "bg-emerald-400";
    if (value > 30) return "bg-amber-400";
    return "bg-red-400";
  };

  const isDropTarget =
    draggedPetId &&
    boardingPets.length < maxBoardingSlots &&
    queue.find((p) => p.id === draggedPetId);

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-purple-50 to-indigo-50 rounded-2xl border-2 border-purple-200 shadow-inner overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-purple-100 border-b border-purple-200">
        <div className="flex items-center gap-2">
          <Home className="w-5 h-5 text-purple-600" />
          <span className="font-bold text-purple-800">寄养区</span>
        </div>
        <div className="flex items-center gap-1 text-sm text-purple-600">
          <Users className="w-4 h-4" />
          <span className="tabular-nums">
            {boardingPets.length}/{maxBoardingSlots}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {boardingPets.length === 0 && !isDropTarget && (
          <div className="flex flex-col items-center justify-center h-full text-purple-300 py-8">
            <span className="text-4xl mb-2">🏠</span>
            <span className="text-sm">暂无寄养宠物</span>
            <span className="text-xs mt-1">拖拽等候区宠物到这里</span>
          </div>
        )}

        {isDropTarget && boardingPets.length === 0 && (
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="flex flex-col items-center justify-center h-full border-2 border-dashed border-purple-400 rounded-2xl bg-purple-50/50 animate-pulse min-h-[120px]"
          >
            <span className="text-purple-600 font-bold">放这里寄养 🏠</span>
          </div>
        )}

        {boardingPets.map((bp) => {
          const durationInfo = BOARDING_DURATION_DATA[bp.duration];
          const progress = getBoardingProgress(bp);
          const ready = isBoardingReady(bp);
          const avgStats = (bp.hunger + bp.happiness + bp.exercise) / 3;

          return (
            <div
              key={bp.id}
              className={`
                relative bg-white rounded-xl p-3 border-2 transition-all
                ${ready
                  ? "border-emerald-300 shadow-md"
                  : "border-purple-200"
                }
              `}
            >
              {ready && (
                <div className="absolute -top-2 -right-2 bg-emerald-500 text-white text-xs px-2 py-0.5 rounded-full font-bold animate-bounce">
                  待结算
                </div>
              )}

              <div className="flex items-start gap-3 mb-2">
                <div className="text-3xl">{bp.pet.emoji}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-purple-900 truncate">
                      {bp.pet.name}
                    </span>
                    <span className="text-xs bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full">
                      {durationInfo.emoji} {durationInfo.name}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {Math.round(avgStats)}% 状态
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 mb-3">
                <div className="flex items-center gap-2">
                  <Utensils className="w-3 h-3 text-orange-500" />
                  <span className="text-xs w-8 text-gray-500">饱食</span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${getStatColor(bp.hunger)}`}
                      style={{ width: `${bp.hunger}%` }}
                    />
                  </div>
                  <span className="text-xs tabular-nums w-8 text-right text-gray-600">
                    {Math.round(bp.hunger)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Gamepad2 className="w-3 h-3 text-pink-500" />
                  <span className="text-xs w-8 text-gray-500">心情</span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${getStatColor(bp.happiness)}`}
                      style={{ width: `${bp.happiness}%` }}
                    />
                  </div>
                  <span className="text-xs tabular-nums w-8 text-right text-gray-600">
                    {Math.round(bp.happiness)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Footprints className="w-3 h-3 text-emerald-500" />
                  <span className="text-xs w-8 text-gray-500">运动</span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${getStatColor(bp.exercise)}`}
                      style={{ width: `${bp.exercise}%` }}
                    />
                  </div>
                  <span className="text-xs tabular-nums w-8 text-right text-gray-600">
                    {Math.round(bp.exercise)}
                  </span>
                </div>
              </div>

              <div className="mb-3">
                <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                  <span>寄养进度</span>
                  <span className="tabular-nums">{Math.round(progress * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-purple-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      ready ? "bg-emerald-400" : "bg-purple-400"
                    }`}
                    style={{ width: `${progress * 100}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {(["feed", "walk", "play"] as BoardingCareType[]).map((type) => {
                  const care = BOARDING_CARE_DATA[type];
                  const cooldownLeft = Math.max(
                    0,
                    bp.lastCareTime + care.cooldownMs - Date.now()
                  );
                  const onCooldown = cooldownLeft > 0;

                  return (
                    <button
                      key={type}
                      onClick={() => !onCooldown && handleCare(bp.id, type)}
                      disabled={onCooldown}
                      className={`
                        flex flex-col items-center gap-0.5 py-1.5 rounded-lg text-xs font-medium transition-all
                        ${onCooldown
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : type === "feed"
                            ? "bg-orange-50 hover:bg-orange-100 text-orange-700 hover:scale-105"
                            : type === "walk"
                              ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 hover:scale-105"
                              : "bg-pink-50 hover:bg-pink-100 text-pink-700 hover:scale-105"
                        }
                      `}
                    >
                      <span className="text-lg">{care.emoji}</span>
                      {onCooldown ? (
                        <span className="tabular-nums">
                          {Math.ceil(cooldownLeft / 1000)}s
                        </span>
                      ) : (
                        <span>{care.name}</span>
                      )}
                    </button>
                  );
                })}

                <button
                  onClick={() => handleCheckout(bp.id)}
                  disabled={!ready}
                  className={`
                    flex flex-col items-center gap-0.5 py-1.5 rounded-lg text-xs font-bold transition-all
                    ${ready
                      ? "bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-500 hover:to-teal-500 text-white hover:scale-105 shadow-sm"
                      : "bg-gray-100 text-gray-400 cursor-not-allowed"
                    }
                  `}
                >
                  <Check className="w-4 h-4" />
                  <span>结算</span>
                </button>
              </div>
            </div>
          );
        })}

        {isDropTarget && boardingPets.length > 0 && (
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="flex items-center justify-center h-20 border-2 border-dashed border-purple-400 rounded-xl bg-purple-50/50 animate-pulse"
          >
            <span className="text-purple-600 font-bold">+ 放这里寄养</span>
          </div>
        )}
      </div>
    </div>
  );
}
