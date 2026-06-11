import { useGameStore } from "../store/gameStore";
import { ShopItemCategory } from "../utils/petData";
import { Store, Package, Cookie, Gamepad2, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";

export default function PetShop() {
  const shopInventory = useGameStore((s) => s.shopInventory);
  const coins = useGameStore((s) => s.coins);
  const restockShopItemAction = useGameStore((s) => s.restockShopItemAction);
  const shopSaleFeedback = useGameStore((s) => s.shopSaleFeedback);
  const dismissShopSaleFeedback = useGameStore((s) => s.dismissShopSaleFeedback);
  const purchaseFeedback = useGameStore((s) => s.purchaseFeedback);
  const dismissPurchaseFeedback = useGameStore((s) => s.dismissPurchaseFeedback);

  const [showSalePopup, setShowSalePopup] = useState(false);

  useEffect(() => {
    if (shopSaleFeedback && shopSaleFeedback.show) {
      setShowSalePopup(true);
      const timer = setTimeout(() => {
        setShowSalePopup(false);
        dismissShopSaleFeedback();
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [shopSaleFeedback, dismissShopSaleFeedback]);

  useEffect(() => {
    if (purchaseFeedback) {
      const timer = setTimeout(() => {
        dismissPurchaseFeedback();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [purchaseFeedback, dismissPurchaseFeedback]);

  const snackItems = shopInventory.filter((i) => i.category === "snack");
  const toyItems = shopInventory.filter((i) => i.category === "toy");

  const handleRestock = (itemId: string, amount: number = 5) => {
    restockShopItemAction(itemId, amount);
  };

  const renderItemCard = (
    item: (typeof shopInventory)[0],
    category: ShopItemCategory
  ) => {
    const canAfford = coins >= item.cost * 5;
    const isLowStock = item.stock <= 2;

    return (
      <div
        key={item.id}
        className={`
          relative bg-white rounded-xl p-2.5 border-2 transition-all
          ${isLowStock
            ? "border-red-300 bg-red-50/30"
            : category === "snack"
              ? "border-amber-200"
              : "border-blue-200"
          }
        `}
      >
        {isLowStock && (
          <div className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
            补货!
          </div>
        )}

        <div className="flex items-center gap-2 mb-2">
          <span className="text-2xl">{item.emoji}</span>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-bold text-gray-800 truncate">
              {item.name}
            </div>
            <div className="text-[10px] text-gray-500 truncate">
              {item.description}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded-full">
            <Package className="w-3 h-3 text-gray-500" />
            <span
              className={`text-xs font-bold tabular-nums ${
                isLowStock ? "text-red-600" : "text-gray-700"
              }`}
            >
              {item.stock}
            </span>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-gray-400">售价</div>
            <div className="text-xs font-bold text-emerald-600">
              {item.price} 💰
            </div>
          </div>
        </div>

        <button
          onClick={() => handleRestock(item.id)}
          disabled={!canAfford}
          className={`
            w-full flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-bold transition-all
            ${canAfford
              ? category === "snack"
                ? "bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-500 hover:to-orange-500 text-white hover:scale-[1.02] shadow-sm"
                : "bg-gradient-to-r from-blue-400 to-indigo-400 hover:from-blue-500 hover:to-indigo-500 text-white hover:scale-[1.02] shadow-sm"
              : "bg-gray-100 text-gray-400 cursor-not-allowed"
            }
          `}
        >
          <Plus className="w-3 h-3" />
          <span>补货 x5 ({item.cost * 5}💰)</span>
        </button>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-rose-50 to-pink-50 rounded-2xl border-2 border-rose-200 shadow-inner overflow-hidden relative">
      {showSalePopup && shopSaleFeedback && (
        <div className="absolute inset-0 flex items-start justify-center z-30 pointer-events-none pt-4">
          <div className="bg-white/95 backdrop-blur-sm px-4 py-3 rounded-2xl shadow-2xl border-2 border-emerald-400 animate-bounce-in">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{shopSaleFeedback.itemEmoji}</span>
              <div>
                <div className="text-sm font-bold text-emerald-700">
                  {shopSaleFeedback.customerName} 购买了!
                </div>
                <div className="text-xs text-emerald-600">
                  {shopSaleFeedback.itemName} · 利润 +{shopSaleFeedback.profit} 💰
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {purchaseFeedback && (
        <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
          <div className="bg-white/95 backdrop-blur-sm px-5 py-3 rounded-2xl shadow-2xl border-2 border-rose-400 animate-bounce-in">
            <span className="text-sm font-bold text-rose-700">
              {purchaseFeedback.text}
            </span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between px-4 py-3 bg-rose-100 border-b border-rose-200">
        <div className="flex items-center gap-2">
          <Store className="w-5 h-5 text-rose-600" />
          <span className="font-bold text-rose-800">宠物商店</span>
        </div>
        <div className="flex items-center gap-1 bg-yellow-100 px-2.5 py-0.5 rounded-full">
          <span className="text-xs text-yellow-700">自动售卖中</span>
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        <div>
          <div className="flex items-center gap-1.5 mb-2 px-1">
            <Cookie className="w-4 h-4 text-amber-600" />
            <span className="text-xs font-bold text-amber-700">🍖 零食</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {snackItems.map((item) => renderItemCard(item, "snack"))}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-1.5 mb-2 px-1">
            <Gamepad2 className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-bold text-blue-700">🎾 玩具</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {toyItems.map((item) => renderItemCard(item, "toy"))}
          </div>
        </div>
      </div>

      <div className="px-4 py-2 bg-rose-100/50 border-t border-rose-200">
        <div className="text-[11px] text-rose-500 text-center">
          💡 顾客会自动购买商品 · 保持库存充足赚取利润
        </div>
      </div>
    </div>
  );
}
