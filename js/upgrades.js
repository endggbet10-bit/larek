(function (S) {
    if (!S?.ready) return;

    const upgradePrices = [500, 750, 300];
    const upgradeKeys = ["storage", "counter", "sign"];

    const ensureUpgrades = (shop) => {
        if (!shop.upgrades) shop.upgrades = { storage: false, counter: false, sign: false };
        return shop.upgrades;
    };

    S.refreshUpgradeButtons = function () {
        const shop = S.state.shopRecords.find((item) => item.id === S.state.selectedShopId);
        if (!shop) return;
        const upgrades = ensureUpgrades(shop);

        S.els.upgradeButtons.forEach((button, index) => {
            const purchased = Boolean(upgrades[upgradeKeys[index]]);
            button.dataset.purchased = purchased ? "true" : "false";
            button.textContent = purchased ? "Улучшение куплено" : "Купить улучшение";
        });
    };

    S.refreshShopOptions = function () {
        const { els, state } = S;
        if (!els.upgradeShopSelect) return;

        els.upgradeShopSelect.replaceChildren();
        state.shopRecords.forEach((shop) => {
            const option = document.createElement("option");
            option.value = shop.id;
            option.textContent = `${shop.name} — ${shop.type}`;
            els.upgradeShopSelect.append(option);
        });

        if (!state.shopRecords.some((shop) => shop.id === state.selectedShopId)) {
            state.selectedShopId = state.shopRecords[0]?.id || "";
        }
        if (!state.selectedShopId) return;
        els.upgradeShopSelect.value = state.selectedShopId;
        S.refreshUpgradeButtons();
    };

    S.initUpgrades = function () {
        const { els, state } = S;

        els.upgradeShopSelect?.addEventListener("change", () => {
            state.selectedShopId = els.upgradeShopSelect.value;
            S.refreshUpgradeButtons();
        });

        els.upgradeButtons.forEach((button, index) => {
            button.addEventListener("click", () => {
                const shop = state.shopRecords.find((item) => item.id === state.selectedShopId);
                if (!shop) return;
                const upgrades = ensureUpgrades(shop);
                if (upgrades[upgradeKeys[index]]) return;

                if (state.balance < upgradePrices[index]) {
                    button.textContent = "Недостаточно средств";
                    setTimeout(() => { button.textContent = "Купить улучшение"; }, 1500);
                    return;
                }

                const balanceBefore = state.balance;
                state.balance -= upgradePrices[index];
                upgrades[upgradeKeys[index]] = true;
                S.addPurchaseHistory(`Улучшение: ${shop.name}`, upgradePrices[index], "₽", balanceBefore, state.balance);
                S.updateBalances();

                state.reputation += 3;
                els.reputationValue.textContent = state.reputation;
                S.updateGoals();
                S.refreshUpgradeButtons();
            });
        });
    };
})(window.Stoisko);
