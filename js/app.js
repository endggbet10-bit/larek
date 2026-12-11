document.addEventListener("DOMContentLoaded", () => {
    const numberFormat = new Intl.NumberFormat("ru-RU");

    const profileText = localStorage.getItem("stoiskoProfile");
    if (!profileText) {
        window.location.replace("register.html");
        return;
    }

    let profile = {};
    try {
        profile = JSON.parse(profileText);
    } catch (error) {
        localStorage.removeItem("stoiskoProfile");
        window.location.replace("register.html");
        return;
    }

    let savedState = {};
    try {
        savedState = JSON.parse(localStorage.getItem("stoiskoGameState") || "{}");
    } catch (error) {
        savedState = {};
    }

    const rubBalanceValue = document.querySelector("#rub-balance");
    const balanceValue = document.querySelector("#rub-balance");
    const incomeValue = document.querySelector("#day-income");
    const reputationValue = document.querySelector("#reputation-value");
    const kioskStatus = document.querySelector("#shop-status-title + article p:nth-of-type(2)");
    const openKioskButton = document.querySelector("#shop-status-title + article button");
    const supplyBalanceValue = document.querySelector("#supply-balance");
    const laborBalanceValue = document.querySelector("#labor-balance");
    const dayIncomeValue = document.querySelector("#day-income");
    const dayTimeValue = document.querySelector("#day-time");
    const skipDayButton = document.querySelector("#skip-day-button");
    const staffGrid = document.querySelector("#staff-grid");
    const developmentProgress = document.querySelector("#development-progress");
    const developmentText = document.querySelector("#development-text");
    const levelTitle = document.querySelector("#level-title");
    const kioskCardLevel = document.querySelector("#kiosk-card-level");
    const playerNameElement = document.querySelector("#player-name");
    const openProfileButton = document.querySelector("#open-profile-button");
    const profileDialog = document.querySelector("#profile-dialog");
    const profileForm = document.querySelector("#profile-form");
    const profileNameInput = document.querySelector("#profile-name-input");
    const closeProfileButton = document.querySelector("#close-profile-button");
    const avatarPreviewHair = document.querySelector(".avatar-preview-hair");
    const avatarPreviewBody = document.querySelector(".avatar-preview-body");
    const profileMiniAvatar = document.querySelector(".profile-mini-avatar");
    const historyDialog = document.querySelector("#history-dialog");
    const openHistoryButton = document.querySelector("#open-history-button");
    const clearHistoryButton = document.querySelector("#clear-history-button");епг
    const headerKioskName = document.querySelector("#header-kiosk-name");
    const kioskName = document.querySelector("#kiosk-name");

    if (playerNameElement) playerNameElement.textContent = "";

    let balance = savedState.balance ?? 1000;
    let supplyCoins = savedState.supplyCoins ?? 120;
    let laborCoins = savedState.laborCoins ?? 80;
    let income = savedState.income ?? 0;
    let reputation = savedState.reputation ?? 0;
    let remainingDaySeconds = savedState.remainingDaySeconds ?? 600;
    let randomIncomeReceived = savedState.randomIncomeReceived ?? 0;
    let dayTimerId = null;
    let incomeTimerId = null;
    let developmentPoints = savedState.developmentPoints ?? 0;
    let kioskLevel = savedState.kioskLevel ?? 1;
    let earnedForGoals = savedState.earnedForGoals ?? 0;
    let firstProductAwarded = savedState.firstProductAwarded ?? false;
    let earnedGoalAwarded = savedState.earnedGoalAwarded ?? false;
    let reputationGoalAwarded = savedState.reputationGoalAwarded ?? false;
    let firstRewardClaimed = savedState.firstRewardClaimed ?? false;
    let earnedRewardClaimed = savedState.earnedRewardClaimed ?? false;
    let reputationRewardClaimed = savedState.reputationRewardClaimed ?? false;
    let networkRewardClaimed = savedState.networkRewardClaimed ?? false;
    let networkLevel = savedState.networkLevel ?? 1;
    let networkCount = savedState.networkCount ?? 1;
    let staffCount = savedState.staffCount ?? 0;
    const openedLocations = new Set(savedState.openedLocations ?? ["central-market"]);
    let purchaseHistory = savedState.purchaseHistory ?? [];
    const productSalePrices = [35, 65, 95, 30, 38, 55];
    let productStock = savedState.productStock ?? [20, 20, 20, 20, 20, 20];

    let shopRecords = savedState.shopRecords ?? [{
        id: "central-market",
        name: "улица Новаторов",
        type: "Уличный ларёк",
        level: 1,
        upgrades: { storage: false, counter: false, sign: false }
    }];
    let selectedShopId = savedState.selectedShopId || "central-market";

    openedLocations.forEach((location) => {
        if (location === "central-market") return;

        const point = document.querySelector(`.shop-point[data-location="${location}"]`);
        point?.classList.remove("available");
        point?.classList.add("occupied");

        const radio = document.querySelector(`input[name="shop-location"][value="${location}"]`);
        if (radio) {
            radio.disabled = true;
            radio.closest("label")?.classList.add("occupied-location");
        }

        if (!shopRecords.some((shop) => shop.id === location) && locationNames[location]) {
            shopRecords.push({
                id: location,
                name: locationNames[location][0],
                type: locationNames[location][1],
                level: 1,
                upgrades: { storage: false, counter: false, sign: false }
            });
        }
    });

    const staffNames = [
        ["Анна", "Смирнова"], ["Дмитрий", "Орлов"], ["Мария", "Кузнецова"],
        ["Ирина", "Павлова"], ["Алексей", "Васильев"], ["Елена", "Морозова"],
        ["Кирилл", "Белов"], ["Ольга", "Соколова"]
    ];
    const staffAddresses = ["улица Революции", "улица Ленина", "Вокзальная улица", "проспект Мира", "Садовая улица", "Набережная улица"];
    const staffEducation = ["Среднее профессиональное", "Высшее экономическое", "Среднее образование", "Курсы продавца-консультанта"];
    const avatarStyles = ["avatar-green", "avatar-orange", "avatar-blue", "avatar-gold"];

    const updateBalances = () => {
        rubBalanceValue.textContent = `${numberFormat.format(balance)} ₽`;
        supplyBalanceValue.textContent = `${numberFormat.format(supplyCoins)} СК`;
        laborBalanceValue.textContent = `${numberFormat.format(laborCoins)} МТ`;
    };

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const rest = seconds % 60;
        return `${minutes}:${rest.toString().padStart(2, "0")}`;
    };

    const sellAvailableProduct = (maximumAmount = Infinity) => {
        const availableIndexes = productStock
            .map((stock, index) => stock > 0 ? index : -1)
            .filter((index) => index >= 0);

        if (availableIndexes.length === 0) return 0;

        const productIndex = availableIndexes[Math.floor(Math.random() * availableIndexes.length)];
        const salePrice = productSalePrices[productIndex];
        const amount = Math.min(salePrice, maximumAmount);

        productStock[productIndex] -= 1;

        const stockCell = document.querySelectorAll("#products-title + table tbody tr")[productIndex]?.cells[3];
        if (stockCell) stockCell.textContent = `${productStock[productIndex]} шт.`;

        return amount;
    };

    const receiveRandomIncome = () => {
        if (kioskStatus?.textContent !== "Статус: Открыт") return;

        const leftToTarget = 400 - randomIncomeReceived;
        if (leftToTarget <= 0) return;

        const amount = sellAvailableProduct(leftToTarget);
        if (amount <= 0) {
            clearInterval(incomeTimerId);
            dayIncomeValue.textContent = `${numberFormat.format(randomIncomeReceived)} ₽`;
            updateBalances();
            return;
        }

        randomIncomeReceived += amount;
        earnedForGoals += amount;
        income = randomIncomeReceived;
        balance += amount;
        supplyCoins += Math.ceil(amount * 0.30);
        laborCoins += Math.ceil(amount * 0.20);

        if (typeof addDevelopmentPoints === "function") {
            addDevelopmentPoints(Math.max(1, Math.floor(amount / 10)));
        }
        if (typeof updateGoals === "function") {
            updateGoals();
        }

        dayIncomeValue.textContent = `${numberFormat.format(income)} ₽`;
        updateBalances();

        if (randomIncomeReceived >= 400) clearInterval(incomeTimerId);
    };

    const finishDay = () => {
        clearInterval(dayTimerId);
        clearInterval(incomeTimerId);

        if (kioskStatus?.textContent === "Статус: Открыт") {
            const incomeBeforeFinish = randomIncomeReceived;

            while (randomIncomeReceived < 400) {
                const amount = sellAvailableProduct(400 - randomIncomeReceived);
                if (amount <= 0) break;
                randomIncomeReceived += amount;
            }

            const additionalIncome = randomIncomeReceived - incomeBeforeFinish;

            if (additionalIncome > 0) {
                balance += additionalIncome;
                earnedForGoals += additionalIncome;
                supplyCoins += Math.ceil(additionalIncome * 0.30);
                laborCoins += Math.ceil(additionalIncome * 0.20);

                if (typeof addDevelopmentPoints === "function") {
                    addDevelopmentPoints(Math.max(1, Math.floor(additionalIncome / 10)));
                }
                if (typeof updateGoals === "function") {
                    updateGoals();
                }
            }

            income = randomIncomeReceived;
        }

        dayIncomeValue.textContent = `${numberFormat.format(income)} ₽`;
        updateBalances();

        remainingDaySeconds = 600;
        randomIncomeReceived = 400;
        dayTimeValue.textContent = "10:00";

        if (kioskStatus?.textContent === "Статус: Открыт") {
            startDay();
        }
    };

    const startDay = () => {
        clearInterval(dayTimerId);
        clearInterval(incomeTimerId);

        remainingDaySeconds = 600;
        randomIncomeReceived = 0;
        income = 0;
        dayIncomeValue.textContent = "0 ₽";
        dayTimeValue.textContent = "10:00";

        dayTimerId = setInterval(() => {
            remainingDaySeconds -= 1;
            dayTimeValue.textContent = formatTime(remainingDaySeconds);

            if (remainingDaySeconds <= 0) finishDay();
        }, 1000);

        incomeTimerId = setInterval(receiveRandomIncome, 3500);
    };

    openKioskButton?.addEventListener("click", () => {
        const isClosed = kioskStatus.textContent === "Статус: Закрыт";
        kioskStatus.textContent = isClosed ? "Статус: Открыт" : "Статус: Закрыт";
        openKioskButton.textContent = isClosed ? "Закрыть ларёк" : "Открыть ларёк";

        if (isClosed) {
            startDay();
        } else {
            clearInterval(dayTimerId);
            clearInterval(incomeTimerId);
            dayTimeValue.textContent = formatTime(remainingDaySeconds);
        }
    });

    skipDayButton?.addEventListener("click", finishDay);

    const productButtons = document.querySelectorAll("#products-title + table tbody button");
    const purchaseQuantitySelect = document.querySelector("#purchase-quantity");
    const purchasePrices = [12, 16, 20, 18, 22, 35];

    productButtons.forEach((button, index) => {
        button.addEventListener("click", () => {
            const row = button.closest("tr");
            const stockCell = row.cells[3];
            const quantity = Number(purchaseQuantitySelect?.value || 1);
            const totalCost = purchasePrices[index] * quantity;

            if (supplyCoins < totalCost) {
                button.textContent = "Недостаточно СК";
                setTimeout(() => { button.textContent = `Закупить ×${quantity}`; }, 1500);
                return;
            }

            const supplyBefore = supplyCoins;
            supplyCoins -= totalCost;
            const productName = row.cells[0].textContent;
            addPurchaseHistory(`Закупка: ${productName} ×${quantity}`, totalCost, "СК", supplyBefore, supplyCoins);
            updateBalances();

            productStock[index] += quantity;
            stockCell.textContent = `${productStock[index]} шт.`;

            if (!firstProductAwarded) {
                firstProductAwarded = true;
                const firstProductStatus = document.querySelector("#goal-first-product-status");
                const claimButton = document.querySelector("#claim-first-product");
                if (firstProductStatus) firstProductStatus.textContent = "Выполнено";
                if (claimButton) claimButton.hidden = false;
            }
        });
    });

    const upgradeButtons = document.querySelectorAll("section[aria-labelledby='upgrades-title'] button");
    const upgradePrices = [500, 750, 300];
    const upgradeKeys = ["storage", "counter", "sign"];
    const upgradeShopSelect = document.querySelector("#upgrade-shop-select");

    const refreshShopOptions = () => {
        if (!upgradeShopSelect) return;

        upgradeShopSelect.innerHTML = shopRecords.map((shop) =>
            `<option value="${shop.id}">${shop.name} — ${shop.type}</option>`
        ).join("");

        if (!shopRecords.some((shop) => shop.id === selectedShopId)) {
            selectedShopId = shopRecords[0].id;
        }
        upgradeShopSelect.value = selectedShopId;
        refreshUpgradeButtons();
    };

    const refreshUpgradeButtons = () => {
        const shop = shopRecords.find((item) => item.id === selectedShopId);
        if (!shop) return;

        upgradeButtons.forEach((button, index) => {
            const purchased = Boolean(shop.upgrades[upgradeKeys[index]]);
            button.dataset.purchased = purchased ? "true" : "false";
            button.textContent = purchased ? "Улучшение куплено" : "Купить улучшение";
        });
    };

    upgradeShopSelect?.addEventListener("change", () => {
        selectedShopId = upgradeShopSelect.value;
        refreshUpgradeButtons();
    });

    upgradeButtons.forEach((button, index) => {
        button.addEventListener("click", () => {
            const shop = shopRecords.find((item) => item.id === selectedShopId);
            if (!shop || shop.upgrades[upgradeKeys[index]]) return;

            if (balance < upgradePrices[index]) {
                button.textContent = "Недостаточно средств";
                setTimeout(() => { button.textContent = "Купить улучшение"; }, 1500);
                return;
            }

            const balanceBefore = balance;
            balance -= upgradePrices[index];
            shop.upgrades[upgradeKeys[index]] = true;
            addPurchaseHistory(`Улучшение: ${shop.name}`, upgradePrices[index], "₽", balanceBefore, balance);
            updateBalances();

            reputation += 3;
            reputationValue.textContent = reputation;
            updateGoals();
            refreshUpgradeButtons();
        });
    });

    refreshShopOptions();

    const locationForm = document.querySelector("#location-form");
    const networkLevelElement = document.querySelector("#network-level");
    const networkCountElement = document.querySelector("#network-count");
    const networkStatusSection = document.querySelector("#network-status-title").closest("section");
    const fundsDialog = document.querySelector("#funds-dialog");
    const fundsDialogMessage = document.querySelector("#funds-dialog-message");
    const fundsRequired = document.querySelector("#funds-required");
    const fundsAvailable = document.querySelector("#funds-available");
    const fundsDialogTitle = document.querySelector("#funds-dialog-title");
    const fundsDialogIcon = document.querySelector("#funds-dialog-icon");
    const fundsRequiredLabel = document.querySelector("#funds-required-label");
    const fundsAvailableLabel = document.querySelector("#funds-available-label");

    const openFundsDialog = ({ title, message, requiredLabel, required, availableLabel, available, icon = "!" }) => {
        if (!fundsDialog) return;

        if (fundsDialogTitle) fundsDialogTitle.textContent = title;
        if (fundsDialogMessage) fundsDialogMessage.textContent = message;
        if (fundsRequiredLabel) fundsRequiredLabel.textContent = requiredLabel;
        if (fundsRequired) fundsRequired.textContent = required;
        if (fundsAvailableLabel) fundsAvailableLabel.textContent = availableLabel;
        if (fundsAvailable) fundsAvailable.textContent = available;
        if (fundsDialogIcon) fundsDialogIcon.textContent = icon;

        if (fundsDialog.open) return;

        if (typeof fundsDialog.showModal === "function") {
            fundsDialog.showModal();
        } else {
            fundsDialog.setAttribute("open", "");
        }
    };

    locationForm?.addEventListener("submit", (event) => {
        event.preventDefault();

        const selected = locationForm.querySelector("input[name='shop-location']:checked");
        if (!selected || selected.disabled) return;

        const cost = Number(selected.dataset.cost);
        const requiredLevel = Number(selected.dataset.level);

        if (openedLocations.has(selected.value)) {
            openFundsDialog({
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

        if (networkLevel < requiredLevel) {
            openFundsDialog({
                title: "Недостаточный уровень сети",
                message: `Для открытия магазина на улице «${selected.dataset.name}» нужно развить торговую сеть до ${requiredLevel} уровня.`,
                requiredLabel: "Требуемый уровень",
                required: `${requiredLevel}`,
                availableLabel: "Текущий уровень",
                available: `${networkLevel}`,
                icon: "↑"
            });
            return;
        }

        if (balance < cost) {
            openFundsDialog({
                title: "Недостаточно средств",
                message: `На улице «${selected.dataset.name}» нельзя открыть магазин: стоимость точки выше доступного баланса.`,
                requiredLabel: "Стоимость магазина",
                required: `${numberFormat.format(cost)} ₽`,
                availableLabel: "Доступно сейчас",
                available: `${numberFormat.format(balance)} ₽`,
                icon: "₽"
            });
            return;
        }

        const balanceBefore = balance;
        balance -= cost;
        addPurchaseHistory(`Магазин: ${selected.dataset.name}`, cost, "₽", balanceBefore, balance);
        updateBalances();

        networkCount += 1;
        networkLevel = Math.max(networkLevel, requiredLevel);

        openedLocations.add(selected.value);

        shopRecords.push({
            id: selected.value,
            name: selected.dataset.name,
            type: selected.value === "builders-street" ? "Торговый центр" : requiredLevel >= 5 ? "Супермаркет" : "Мини-магазин",
            level: 1,
            upgrades: { storage: false, counter: false, sign: false }
        });

        refreshShopOptions();

        networkCountElement.textContent = `${networkCount} из 8`;
        networkLevelElement.textContent = networkLevel;

        const point = document.querySelector(`.shop-point[data-location="${selected.value}"]`);
        point?.classList.remove("available");
        point?.classList.add("occupied");

        selected.disabled = true;
        selected.closest("label")?.classList.add("occupied-location");

        const article = document.createElement("article");
        article.innerHTML = `
            <h4>${selected.dataset.name}</h4>
            <p>Тип точки: ${selected.value === "builders-street" ? "Торговый центр" : requiredLevel >= 5 ? "Супермаркет" : "Мини-магазин"}</p>
            <p>Статус: Активна</p>
        `;
        networkStatusSection.append(article);

        openFundsDialog({
            title: "Магазин открыт",
            message: `Новая точка сети успешно размещена на улице «${selected.dataset.name}».`,
            requiredLabel: "Тип точки",
            required: selected.value === "builders-street" ? "Торговый центр" : requiredLevel >= 5 ? "Супермаркет" : "Мини-магазин",
            availableLabel: "Точек в сети",
            available: `${networkCount} из 8`,
            icon: "✓"
        });

        if (typeof saveGameState === "function") saveGameState();
    });

    let hireButtons = document.querySelectorAll(".hire-button");
    const staffCountElement = document.querySelector("#staff-count");
    const shopWorkerCountElement = document.querySelector("#shop-worker-count");

    const createCandidate = () => {
        const namePair = staffNames[Math.floor(Math.random() * staffNames.length)];
        const age = Math.floor(Math.random() * 19) + 21;
        const salary = [35, 32, 28, 40, 36][Math.floor(Math.random() * 5)];
        const address = staffAddresses[Math.floor(Math.random() * staffAddresses.length)];
        const education = staffEducation[Math.floor(Math.random() * staffEducation.length)];
        const avatarStyle = avatarStyles[Math.floor(Math.random() * avatarStyles.length)];

        const card = document.createElement("article");
        card.className = "candidate-card";
        card.innerHTML = `
            <div class="candidate-avatar ${avatarStyle}" role="img" aria-label="Портрет ${namePair[0]} ${namePair[1]}">
                <div class="avatar-head"></div>
                <div class="avatar-hair"></div>
                <div class="avatar-body"></div>
            </div>
            <div class="candidate-info">
                <div>
                    <h3>${namePair[0]} ${namePair[1]}</h3>
                    <span class="candidate-status">Свободен</span>
                </div>
                <dl>
                    <dt>Желаемый оклад</dt>
                    <dd>${numberFormat.format(salary)} МТ</dd>
                    <dt>Удобный адрес</dt>
                    <dd>${address}</dd>
                    <dt>Образование</dt>
                    <dd>${education}</dd>
                    <dt>Возраст</dt>
                    <dd>${age} лет</dd>
                </dl>
                <button type="button" class="hire-button" data-name="${namePair[0]} ${namePair[1]}" data-salary="${salary}">Нанять за ${numberFormat.format(salary)} МТ</button>
            </div>
        `;
        staffGrid.append(card);
    };

    for (let index = 0; index < 3; index += 1) createCandidate();

    hireButtons = document.querySelectorAll(".hire-button");
    hireButtons.forEach((button) => {
        button.addEventListener("click", () => {
            if (button.disabled) return;

            const salary = Number(button.dataset.salary);

            if (laborCoins < salary) {
                openFundsDialog({
                    title: "Недостаточно монет труда",
                    message: `Кандидат «${button.dataset.name}» не может быть принят: его желаемый оклад превышает доступный запас монет труда.`,
                    requiredLabel: "Желаемый оклад",
                    required: `${numberFormat.format(salary)} МТ`,
                    availableLabel: "Доступно сейчас",
                    available: `${numberFormat.format(laborCoins)} МТ`,
                    icon: "МТ"
                });
                return;
            }

            const laborBefore = laborCoins;
            laborCoins -= salary;
            addPurchaseHistory(`Наём: ${button.dataset.name}`, salary, "МТ", laborBefore, laborCoins);
            updateBalances();

            staffCount += 1;

            staffCountElement.textContent = staffCount;
            shopWorkerCountElement.textContent = staffCount === 1 ? "1 нанятый продавец" : `${staffCount} нанятых продавца`;

            button.disabled = true;
            button.textContent = "Сотрудник нанят";

            const status = button.closest(".candidate-card").querySelector(".candidate-status");
            status.textContent = "Нанят";
            reputation += 2;
            reputationValue.textContent = reputation;
            updateGoals();
        });
    });

    fundsDialog?.addEventListener("click", (event) => {
        const rect = fundsDialog.getBoundingClientRect();
        const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
        if (outside) {
            fundsDialog.close();
        }
    });

    document.querySelectorAll('.shop-point.available').forEach((point) => {
        point.addEventListener("click", () => {
            const radio = locationForm?.querySelector(`input[value="${point.dataset.location}"]`);
            if (radio && !radio.disabled) {
                radio.checked = true;
                radio.closest("label")?.scrollIntoView({ behavior: "smooth", block: "center" });
            }
        });
    });

    const addDevelopmentPoints = (points) => {
        developmentPoints += points;

        let requiredXp = getRequiredXp(kioskLevel);
        while (developmentPoints >= requiredXp) {
            developmentPoints -= requiredXp;
            kioskLevel += 1;
            requiredXp = getRequiredXp(kioskLevel);

            if (levelTitle) levelTitle.textContent = `Уровень ларька: ${kioskLevel}`;
            if (kioskCardLevel) kioskCardLevel.textContent = `Уровень: ${kioskLevel}`;
            networkLevel = Math.max(networkLevel, kioskLevel);
            if (networkLevelElement) networkLevelElement.textContent = networkLevel;
        }

        requiredXp = getRequiredXp(kioskLevel);
        developmentProgress.value = developmentPoints;
        developmentProgress.max = requiredXp;
        developmentProgress.textContent = `${developmentPoints}%`;
        developmentProgress.title = `${requiredXp - developmentPoints} XP до следующего уровня`;
        developmentText.textContent = `${developmentPoints} из ${requiredXp} очков развития`;
    };

    const getRequiredXp = (level) => 100 + (level - 1) * 50;

    const saveGameState = () => {
        localStorage.setItem("stoiskoGameState", JSON.stringify({
            balance,
            supplyCoins,
            laborCoins,
            income,
            reputation,
            remainingDaySeconds,
            randomIncomeReceived,
            developmentPoints,
            kioskLevel,
            earnedForGoals,
            firstProductAwarded,
            earnedGoalAwarded,
            reputationGoalAwarded,
            productStock,
            networkLevel,
            networkCount,
            openedLocations: [...openedLocations],
            staffCount,
            purchaseHistory,
            kioskStatus: kioskStatus?.textContent,
            kioskName: kioskTitle,
            shopRecords,
            selectedShopId,
        }));
    };

    const addPurchaseHistory = (title, amount, currency, balanceBefore, balanceAfter) => {
        purchaseHistory.unshift({
            title,
            amount,
            currency,
            balanceBefore,
            balanceAfter,
            date: new Date().toLocaleString("ru-RU")
        });
        purchaseHistory = purchaseHistory.slice(0, 50);
        renderPurchaseHistory();
    };

    const renderPurchaseHistory = () => {
        const historyList = document.querySelector("#purchase-history-list");
        if (!historyList) return;

        if (purchaseHistory.length === 0) {
            historyList.innerHTML = '<li class="history-empty">Покупок пока нет.</li>';
            return;
        }

        historyList.innerHTML = purchaseHistory.map((entry) => `
            <li>
                <span>
                    <strong>${entry.title}</strong><br>
                    <small>${entry.date}</small>
                </span>
                <span class="history-amounts">
                    <strong>Затрачено: ${numberFormat.format(entry.amount)} ${entry.currency}</strong>
                    <small>До: ${numberFormat.format(entry.balanceBefore ?? 0)} ${entry.currency} → Осталось: ${numberFormat.format(entry.balanceAfter ?? 0)} ${entry.currency}</small>
                </span>
            </li>
        `).join("");
    };

    setInterval(saveGameState, 1000);
    window.addEventListener("beforeunload", saveGameState);

    updateBalances();
    dayTimeValue.textContent = formatTime(remainingDaySeconds);
    reputationValue.textContent = reputation;
    if (developmentProgress) {
        const requiredXp = getRequiredXp(kioskLevel);
        developmentProgress.value = developmentPoints;
        developmentProgress.max = requiredXp;
        developmentProgress.title = `${requiredXp - developmentPoints} XP до следующего уровня`;
        developmentProgress.textContent = `${developmentPoints}%`;
        developmentText.textContent = `${developmentPoints} из ${requiredXp} очков развития`;
    }

    if (kioskLevel > 1) {
        upgradeButtons[0].disabled = false;
        upgradeButtons[0].textContent = "Купить улучшение";
    }
    if (kioskLevel > 2) {
        upgradeButtons[1].disabled = false;
        upgradeButtons[1].textContent = "Купить улучшение";
    }
    if (kioskLevel > 3) {
        upgradeButtons[2].disabled = false;
        upgradeButtons[2].textContent = "Купить улучшение";
    }

    openedLocations.forEach((location) => {
        if (location === "central-market") return;
        const point = document.querySelector(`.shop-point[data-location="${location}"]`);
        point?.classList.remove("available");
        point?.classList.add("occupied");
        const radio = document.querySelector(`input[name="shop-location"][value="${location}"]`);
        if (radio) radio.disabled = true;
    });

    if (staffCountElement) staffCountElement.textContent = staffCount;
    if (shopWorkerCountElement) {
        shopWorkerCountElement.textContent = staffCount === 0
            ? "1 место для продавца"
            : staffCount === 1 ? "1 нанятый продавец" : `${staffCount} нанятых продавца`;
    }

    if (savedState.kioskStatus === "Статус: Открыт" && kioskStatus && openKioskButton) {
        kioskStatus.textContent = "Статус: Открыт";
        openKioskButton.textContent = "Закрыть ларёк";
        dayTimeValue.textContent = formatTime(remainingDaySeconds);
        startDay();
        remainingDaySeconds = savedState.remainingDaySeconds ?? 600;
        randomIncomeReceived = savedState.randomIncomeReceived ?? 0;
        income = savedState.income ?? randomIncomeReceived;
        dayTimeValue.textContent = formatTime(remainingDaySeconds);
        dayIncomeValue.textContent = `${numberFormat.format(income)} ₽`;
    }

    if (networkLevelElement) networkLevelElement.textContent = networkLevel;
    if (networkCountElement) networkCountElement.textContent = `${networkCount} из 8`;

    if (levelTitle) levelTitle.textContent = `Уровень ларька: ${kioskLevel}`;
    if (kioskCardLevel) kioskCardLevel.textContent = `Уровень: ${kioskLevel}`;

    const hairColors = { brown: "#805d48", black: "#302a27", blonde: "#c5aa72" };
    const shirtColors = { green: "#3f6b4f", orange: "#c96f3d", blue: "#4d7187" };

    const applyProfileAppearance = () => {
        const hairColor = profileForm.querySelector('input[name="hair-color"]:checked')?.value || profile.hair || "brown";
        const shirtColor = profileForm.querySelector('input[name="shirt-color"]:checked')?.value || profile.shirt || "green";

        avatarPreviewHair.style.background = hairColors[hairColor];
        avatarPreviewBody.style.background = shirtColors[shirtColor];
        if (profileMiniAvatar) profileMiniAvatar.style.color = shirtColors[shirtColor];
    };

    const savedHair = profile.hair || "brown";
    const savedShirt = profile.shirt || "green";
    const hairInput = profileForm.querySelector(`input[name="hair-color"][value="${savedHair}"]`);
    const shirtInput = profileForm.querySelector(`input[name="shirt-color"][value="${savedShirt}"]`);
    if (hairInput) hairInput.checked = true;
    if (shirtInput) shirtInput.checked = true;
    applyProfileAppearance();

    openProfileButton?.addEventListener("click", () => {
        profileNameInput.value = profile.name || "";
        if (typeof profileDialog.showModal === "function") profileDialog.showModal();
        else profileDialog.setAttribute("open", "");
    });

    closeProfileButton?.addEventListener("click", () => profileDialog.close());

    profileForm.querySelectorAll('input[name="hair-color"], input[name="shirt-color"]').forEach((input) => {
        input.addEventListener("change", applyProfileAppearance);
    });

    profileForm?.addEventListener("submit", (event) => {
        event.preventDefault();

        const newName = profileNameInput.value.trim();
        if (newName.length < 2) return;

        profile.name = newName;
        profile.hair = profileForm.querySelector('input[name="hair-color"]:checked')?.value || "brown";
        profile.shirt = profileForm.querySelector('input[name="shirt-color"]:checked')?.value || "green";
        localStorage.setItem("stoiskoProfile", JSON.stringify(profile));

        if (playerNameElement) playerNameElement.textContent = `— ${profile.name}`;
        profileDialog.close();
    });

    openHistoryButton?.addEventListener("click", () => {
        renderPurchaseHistory();
        if (typeof historyDialog.showModal === "function") historyDialog.showModal();
        else historyDialog.setAttribute("open", "");
    });

    clearHistoryButton?.addEventListener("click", () => {
        purchaseHistory = [];
        renderPurchaseHistory();
    });

    const kioskTitle = savedState.kioskName || "Уличный ларёк";
    if (headerKioskName) headerKioskName.textContent = kioskTitle;
    if (kioskName) kioskName.textContent = `Название: ${kioskTitle}`;

    networkLevel = Math.max(networkLevel, kioskLevel);
    networkCount = Math.max(networkCount, openedLocations.size);

    document.querySelectorAll("#products-title + table tbody tr").forEach((row, index) => {
        row.cells[3].textContent = `${productStock[index]} шт.`;
    });

    const updateGoals = () => {
        const earnedProgress = document.querySelector("#goal-earned-progress");
        const reputationProgress = document.querySelector("#goal-reputation-progress");
        const networkProgress = document.querySelector("#goal-network-progress");
        const claimEarned = document.querySelector("#claim-earned");
        const claimReputation = document.querySelector("#claim-reputation");
        const claimNetwork = document.querySelector("#claim-network");

        if (earnedProgress) earnedProgress.textContent = `Прогресс: ${Math.min(earnedForGoals, 500)} из 500 ₽`;
        if (reputationProgress) reputationProgress.textContent = `Прогресс: ${Math.min(reputation, 10)} из 10`;

        if (claimEarned) claimEarned.hidden = !(earnedForGoals >= 500 && !earnedRewardClaimed);
        if (claimReputation) claimReputation.hidden = !(reputation >= 10 && !reputationRewardClaimed);
        if (claimNetwork) claimNetwork.hidden = !(networkCount >= 2 && !networkRewardClaimed);

        if (earnedForGoals >= 500 && earnedProgress) earnedProgress.textContent = "Задача выполнена · Награда: 15 XP";
        if (reputation >= 10 && reputationProgress) reputationProgress.textContent = "Задача выполнена · Награда: 15 XP";
        if (networkCount >= 2 && networkProgress) networkProgress.textContent = "Задача выполнена · Награда: 20 XP";
    };

    document.querySelector("#claim-first-product")?.addEventListener("click", (event) => {
        if (!firstProductAwarded || firstRewardClaimed) return;
        firstRewardClaimed = true;
        addDevelopmentPoints(10);
        event.currentTarget.hidden = true;
    });

    document.querySelector("#claim-earned")?.addEventListener("click", (event) => {
        if (earnedForGoals < 500 || earnedRewardClaimed) return;
        earnedRewardClaimed = true;
        addDevelopmentPoints(15);
        event.currentTarget.hidden = true;
        updateGoals();
    });

    document.querySelector("#claim-reputation")?.addEventListener("click", (event) => {
        if (reputation < 10 || reputationRewardClaimed) return;
        reputationRewardClaimed = true;
        addDevelopmentPoints(15);
        event.currentTarget.hidden = true;
        updateGoals();
    });

    document.querySelector("#claim-network")?.addEventListener("click", (event) => {
        if (networkCount < 2 || networkRewardClaimed) return;
        networkRewardClaimed = true;
        addDevelopmentPoints(20);
        event.currentTarget.hidden = true;
        updateGoals();
    });

    if (firstProductAwarded) {
        const firstStatus = document.querySelector("#goal-first-product-status");
        const firstClaim = document.querySelector("#claim-first-product");
        if (firstStatus) firstStatus.textContent = "Выполнено";
        if (firstClaim) firstClaim.hidden = firstRewardClaimed;
    }

    purchaseQuantitySelect?.addEventListener("change", () => {
        const quantity = Number(purchaseQuantitySelect.value);
        productButtons.forEach((button) => {
            button.textContent = `Закупить ×${quantity}`;
        });
    });

    productButtons.forEach((button) => {
        button.textContent = "Закупить ×1";
    });

    updateGoals();
});
