(function (S) {
    if (!S?.ready) return;

    const locationRadio = (locationId) => document.querySelector(`input[name="shop-location"][value="${locationId}"]`);

    S.markLocationOccupied = function (locationId) {
        if (locationId === "central-market") return;

        const point = document.querySelector(`.shop-point[data-location="${locationId}"]`);
        point?.classList.remove("available");
        point?.classList.add("occupied");

        const radio = locationRadio(locationId);
        if (!radio) return;
        radio.disabled = true;
        radio.closest("label")?.classList.add("occupied-location");
    };

    S.ensureShopRecord = function (locationId) {
        const { state } = S;
        if (state.shopRecords.some((shop) => shop.id === locationId)) return;

        const radio = locationRadio(locationId);
        if (!radio) return;

        state.shopRecords.push({
            id: locationId,
            name: radio.dataset.name,
            type: radio.dataset.type || "Мини-магазин",
            level: 1,
            upgrades: { storage: false, counter: false, sign: false }
        });
    };

    S.appendNetworkArticle = function (shop) {
        const section = S.els.networkStatusSection;
        if (!section || section.querySelector(`article[data-shop-id="${shop.id}"]`)) return;

        const article = document.createElement("article");
        article.dataset.shopId = shop.id;

        const title = document.createElement("h4");
        title.textContent = shop.name;
        const typeLine = document.createElement("p");
        typeLine.textContent = `Тип точки: ${shop.type}`;
        const statusLine = document.createElement("p");
        statusLine.textContent = "Статус: Активна";

        article.append(title, typeLine, statusLine);
        section.append(article);
    };

    S.restoreNetwork = function () {
        const { state, els } = S;

        state.networkLevel = Math.max(state.networkLevel, state.kioskLevel);
        state.networkCount = Math.max(state.networkCount, state.openedLocations.size);

        state.openedLocations.forEach((locationId) => {
            S.markLocationOccupied(locationId);
            S.ensureShopRecord(locationId);
            if (locationId === "central-market") return;
            const shop = state.shopRecords.find((item) => item.id === locationId);
            if (shop) S.appendNetworkArticle(shop);
        });

        if (els.networkLevelElement) els.networkLevelElement.textContent = state.networkLevel;
        if (els.networkCountElement) els.networkCountElement.textContent = `${state.networkCount} из 8`;
    };

    S.bindShopPoints = function () {
        document.querySelectorAll(".shop-point.available").forEach((point) => {
            point.addEventListener("click", () => {
                const radio = S.els.locationForm?.querySelector(`input[value="${point.dataset.location}"]`);
                if (radio && !radio.disabled) {
                    radio.checked = true;
                    radio.closest("label")?.scrollIntoView({ behavior: "smooth", block: "center" });
                }
            });
        });
    };

    S.initNetwork = function () {
        const { els, state, numberFormat } = S;

        els.locationForm?.addEventListener("submit", (event) => {
            event.preventDefault();

            const selected = els.locationForm.querySelector("input[name='shop-location']:checked");
            if (!selected || selected.disabled) return;

            const cost = Number(selected.dataset.cost);
            const requiredLevel = Number(selected.dataset.level);
            const shopType = selected.dataset.type || "Мини-магазин";

            if (state.openedLocations.has(selected.value)) {
                S.openFundsDialog({
                    title: "Точка уже занята",
                    message: `На улице «${selected.dataset.name}» уже размещён магазин вашей сети. Выберите свободную точку на карте.`,
                    requiredLabel: "Статус точки",
                    required: "Уже занята",
                    availableLabel: "Доступные точки",
                    available: "Можно выбрать другую улицу",
                    icon: "i"
                });
                return;
            }

            if (state.networkLevel < requiredLevel) {
                S.openFundsDialog({
                    title: "Недостаточный уровень сети",
                    message: `Для открытия магазина на улице «${selected.dataset.name}» нужно развить торговую сеть до ${requiredLevel} уровня.`,
                    requiredLabel: "Требуемый уровень",
                    required: `${requiredLevel}`,
                    availableLabel: "Текущий уровень",
                    available: `${state.networkLevel}`,
                    icon: "↑"
                });
                return;
            }

            if (state.balance < cost) {
                S.openFundsDialog({
                    title: "Недостаточно средств",
                    message: `На улице «${selected.dataset.name}» нельзя открыть магазин: стоимость точки выше доступного баланса.`,
                    requiredLabel: "Стоимость магазина",
                    required: `${numberFormat.format(cost)} ₽`,
                    availableLabel: "Доступно сейчас",
                    available: `${numberFormat.format(state.balance)} ₽`,
                    icon: "₽"
                });
                return;
            }

            const balanceBefore = state.balance;
            state.balance -= cost;
            S.addPurchaseHistory(`Магазин: ${selected.dataset.name}`, cost, "₽", balanceBefore, state.balance);
            S.updateBalances();

            state.networkCount += 1;
            state.networkLevel = Math.max(state.networkLevel, requiredLevel);
            state.openedLocations.add(selected.value);

            const shop = {
                id: selected.value,
                name: selected.dataset.name,
                type: shopType,
                level: 1,
                upgrades: { storage: false, counter: false, sign: false }
            };
            state.shopRecords.push(shop);
            S.refreshShopOptions();
            S.appendNetworkArticle(shop);

            els.networkCountElement.textContent = `${state.networkCount} из 8`;
            els.networkLevelElement.textContent = state.networkLevel;

            const point = document.querySelector(`.shop-point[data-location="${selected.value}"]`);
            point?.classList.remove("available");
            point?.classList.add("occupied");

            selected.disabled = true;
            selected.closest("label")?.classList.add("occupied-location");

            S.openFundsDialog({
                title: "Магазин открыт",
                message: `Новая точка сети успешно размещена на улице «${selected.dataset.name}».`,
                requiredLabel: "Тип точки",
                required: shopType,
                availableLabel: "Точек в сети",
                available: `${state.networkCount} из 8`,
                icon: "✓"
            });

            S.updateGoals();
            S.saveGameState();
        });
    };
})(window.Stoisko);
