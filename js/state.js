(function () {
    const profileText = localStorage.getItem("stoiskoProfile");
    if (!profileText) {
        window.location.replace("register.html");
        return;
    }

    let profile;
    try {
        profile = JSON.parse(profileText);
    } catch (error) {
        localStorage.removeItem("stoiskoProfile");
        window.location.replace("register.html");
        return;
    }

    if (!profile || typeof profile !== "object") {
        localStorage.removeItem("stoiskoProfile");
        window.location.replace("register.html");
        return;
    }

    let saved = {};
    try {
        saved = JSON.parse(localStorage.getItem("stoiskoGameState") || "{}");
    } catch (error) {
        saved = {};
    }

    if (!saved || typeof saved !== "object") saved = {};

    const opened = Array.isArray(saved.openedLocations) ? saved.openedLocations : ["central-market"];
    const stock = Array.isArray(saved.productStock) ? saved.productStock : [20, 20, 20, 20, 20, 20];
    const history = Array.isArray(saved.purchaseHistory) ? saved.purchaseHistory : [];
    const shops = Array.isArray(saved.shopRecords) ? saved.shopRecords : [{
        id: "central-market",
        name: "улица Новаторов",
        type: "Уличный ларёк",
        level: 1,
        upgrades: { storage: false, counter: false, sign: false }
    }];

    const S = window.Stoisko = {
        ready: true,
        numberFormat: new Intl.NumberFormat("ru-RU"),
        profile,
        saved,
        timers: { day: null, income: null },
        els: {},
        catalog: [
            { name: "Хлеб", buy: 12, sell: 35 },
            { name: "Молоко", buy: 16, sell: 65 },
            { name: "Яйца", buy: 20, sell: 95 },
            { name: "Конфеты", buy: 18, sell: 30 },
            { name: "Зефир", buy: 22, sell: 38 },
            { name: "Колбаса", buy: 35, sell: 55 }
        ],
        state: {
            balance: saved.balance ?? 1000,
            supplyCoins: saved.supplyCoins ?? 120,
            laborCoins: saved.laborCoins ?? 80,
            income: saved.income ?? 0,
            reputation: saved.reputation ?? 0,
            remainingDaySeconds: saved.remainingDaySeconds ?? 600,
            randomIncomeReceived: saved.randomIncomeReceived ?? 0,
            developmentPoints: saved.developmentPoints ?? 0,
            kioskLevel: saved.kioskLevel ?? 1,
            earnedForGoals: saved.earnedForGoals ?? 0,
            firstProductAwarded: saved.firstProductAwarded ?? false,
            earnedGoalAwarded: saved.earnedGoalAwarded ?? false,
            reputationGoalAwarded: saved.reputationGoalAwarded ?? false,
            firstRewardClaimed: saved.firstRewardClaimed ?? false,
            earnedRewardClaimed: saved.earnedRewardClaimed ?? false,
            reputationRewardClaimed: saved.reputationRewardClaimed ?? false,
            networkRewardClaimed: saved.networkRewardClaimed ?? false,
            networkLevel: saved.networkLevel ?? 1,
            networkCount: saved.networkCount ?? 1,
            staffCount: saved.staffCount ?? 0,
            openedLocations: new Set(opened),
            purchaseHistory: history,
            productStock: stock,
            shopRecords: shops,
            selectedShopId: saved.selectedShopId || "central-market",
            kioskName: saved.kioskName || "Уличный ларёк"
        }
    };

    S.saveGameState = function () {
        const { state, els } = S;
        localStorage.setItem("stoiskoGameState", JSON.stringify({
            balance: state.balance,
            supplyCoins: state.supplyCoins,
            laborCoins: state.laborCoins,
            income: state.income,
            reputation: state.reputation,
            remainingDaySeconds: state.remainingDaySeconds,
            randomIncomeReceived: state.randomIncomeReceived,
            developmentPoints: state.developmentPoints,
            kioskLevel: state.kioskLevel,
            earnedForGoals: state.earnedForGoals,
            firstProductAwarded: state.firstProductAwarded,
            earnedGoalAwarded: state.earnedGoalAwarded,
            reputationGoalAwarded: state.reputationGoalAwarded,
            firstRewardClaimed: state.firstRewardClaimed,
            earnedRewardClaimed: state.earnedRewardClaimed,
            reputationRewardClaimed: state.reputationRewardClaimed,
            networkRewardClaimed: state.networkRewardClaimed,
            productStock: state.productStock,
            networkLevel: state.networkLevel,
            networkCount: state.networkCount,
            openedLocations: [...state.openedLocations],
            staffCount: state.staffCount,
            purchaseHistory: state.purchaseHistory,
            kioskStatus: els.kioskStatus?.textContent,
            kioskName: state.kioskName,
            shopRecords: state.shopRecords,
            selectedShopId: state.selectedShopId
        }));
    };
})();
