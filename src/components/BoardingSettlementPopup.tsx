import { useGameStore } from "../store/gameStore";
import { X } from "lucide-react";

export default function BoardingSettlementPopup() {
  const boardingSettlement = useGameStore((s) => s.boardingSettlement);
  const dismissBoardingSettlement = useGameStore((s) => s.dismissBoardingSettlement);

  if (!boardingSettlement) return null;

  const satisfactionEmoji =
    boardingSettlement.satisfaction === "very_satisfied"
      ? "😍"
      : boardingSettlement.satisfaction === "satisfied"
        ? "😊"
        : "😡";
  const satisfactionLabel =
    boardingSettlement.satisfaction === "very_satisfied"
      ? "非常满意"
      : boardingSettlement.satisfaction === "satisfied"
        ? "满意"
        : "不满意";

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-white rounded-3xl p-6 shadow-2xl border-2 border-purple-200 max-w-sm w-full mx-4 animate-bounce-in">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-purple-800">
            🏠 寄养完成
          </h3>
          <button
            onClick={dismissBoardingSettlement}
            className="p-1 hover:bg-purple-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-purple-400" />
          </button>
        </div>

        <div className="flex items-center gap-3 mb-4 p-3 bg-purple-50 rounded-2xl">
          <span className="text-4xl">{boardingSettlement.pet.emoji}</span>
          <div>
            <div className="font-bold text-purple-900">
              {boardingSettlement.pet.name}
            </div>
            <div className="text-sm text-purple-500">
              🏠 {boardingSettlement.durationName}寄养
            </div>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between p-2 bg-amber-50 rounded-xl">
            <span className="text-sm text-amber-700">寄养收入</span>
            <span className="font-bold text-amber-800">
              +{boardingSettlement.coins} 💰
            </span>
          </div>
          <div className="flex items-center justify-between p-2 bg-yellow-50 rounded-xl">
            <span className="text-sm text-yellow-700">满意度</span>
            <span className="font-bold text-yellow-800">
              {satisfactionEmoji} {satisfactionLabel}
            </span>
          </div>
          <div
            className={`flex items-center justify-between p-2 rounded-xl ${
              boardingSettlement.reputationChange > 0
                ? "bg-emerald-50"
                : "bg-red-50"
            }`}
          >
            <span
              className={`text-sm ${
                boardingSettlement.reputationChange > 0
                  ? "text-emerald-700"
                  : "text-red-700"
              }`}
            >
              口碑变化
            </span>
            <span
              className={`font-bold ${
                boardingSettlement.reputationChange > 0
                  ? "text-emerald-800"
                  : "text-red-800"
              }`}
            >
              {boardingSettlement.reputationChange > 0 ? "+" : ""}
              {boardingSettlement.reputationChange} ⭐
            </span>
          </div>
        </div>

        <button
          onClick={dismissBoardingSettlement}
          className="w-full py-3 bg-gradient-to-r from-purple-400 to-indigo-400 hover:from-purple-500 hover:to-indigo-500 text-white rounded-2xl font-bold text-lg transition-all hover:scale-[1.02] shadow-md"
        >
          收下 💰
        </button>
      </div>
    </div>
  );
}
