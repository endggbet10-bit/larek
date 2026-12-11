(function (S) {
    if (!S?.ready) return;

    S.sellAvailableProduct = function (maximumAmount = Infinity) {
        const { state, els } = S;
        const availableIndexes = state.productStock
            .map((stock, index) => stock > 0 ? index : -1)
            .filter((index) => index >= 0);

        if (availableIndexes.length === 0) return 0;

        const productIndex = availableIndexes[Math.floor(Math.random() * availableIndexes.length)];
        const salePrice = S.catalog[productIndex].sell;
        const amount = Math.min(salePrice, maximumAmount);

        state.productStock[productIndex] -= 1;

        const stockCell = els.productRows[productIndex]?.cells[3];
        if (stockCell) stockCell.textContent = `${state.productStock[productIndex]} шт.`;

        return amount;
    };

    S.receiveRandomIncome = function () {
        const { state, els, numberFormat } = S;
        if (els.kioskStatus?.textContent !== "Статус: Открыт") return;

        const leftToTarget = 400 - state.randomIncomeReceived;
        if (leftToTarget <= 0) return;

        const amount = S.sellAvailableProduct(leftToTarget);
        if (amount <= 0) {
            clearInterval(S.timers.income);
            els.dayIncomeValue.textContent = `${numberFormat.format(state.randomIncomeReceived)} ₽`;
            S.updateBalances();
            return;
        }

        state.randomIncomeReceived += amount;
        state.earnedForGoals += amount;
        state.income = state.randomIncomeReceived;
        state.balance += amount;
        state.supplyCoins += Math.ceil(amount * 0.30);
        state.laborCoins += Math.ceil(amount * 0.20);

        S.addDevelopmentPoints(Math.max(1, Math.floor(amount / 10)));
        S.updateGoals();

        els.dayIncomeValue.textContent = `${numberFormat.format(state.income)} ₽`;
        S.updateBalances();

        if (state.randomIncomeReceived >= 400) clearInterval(S.timers.income);
    };

    S.finishDay = function () {
        const { state, els, numberFormat } = S;
        clearInterval(S.timers.day);
        clearInterval(S.timers.income);

        if (els.kioskStatus?.textContent === "Статус: Открыт") {
            const incomeBeforeFinish = state.randomIncomeReceived;

            while (state.randomIncomeReceived < 400) {
                const amount = S.sellAvailableProduct(400 - state.randomIncomeReceived);
                if (amount <= 0) break;
                state.randomIncomeReceived += amount;
            }

            const additionalIncome = state.randomIncomeReceived - incomeBeforeFinish;

            if (additionalIncome > 0) {
                state.balance += additionalIncome;
                state.earnedForGoals += additionalIncome;
                state.supplyCoins += Math.ceil(additionalIncome * 0.30);
                state.laborCoins += Math.ceil(additionalIncome * 0.20);
                S.addDevelopmentPoints(Math.max(1, Math.floor(additionalIncome / 10)));
                S.updateGoals();
            }

            state.income = state.randomIncomeReceived;
        }

        els.dayIncomeValue.textContent = `${numberFormat.format(state.income)} ₽`;
        S.updateBalances();

        state.remainingDaySeconds = 600;
        state.randomIncomeReceived = 400;
        els.dayTimeValue.textContent = "10:00";

        if (els.kioskStatus?.textContent === "Статус: Открыт") S.startDay();
    };

    S.startDay = function () {
        const { state, els } = S;
        clearInterval(S.timers.day);
        clearInterval(S.timers.income);

        state.remainingDaySeconds = 600;
        state.randomIncomeReceived = 0;
        state.income = 0;
        els.dayIncomeValue.textContent = "0 ₽";
        els.dayTimeValue.textContent = "10:00";

        S.timers.day = setInterval(() => {
            state.remainingDaySeconds -= 1;
            els.dayTimeValue.textContent = S.formatTime(state.remainingDaySeconds);
            if (state.remainingDaySeconds <= 0) S.finishDay();
        }, 1000);

        S.timers.income = setInterval(S.receiveRandomIncome, 3500);
    };

    S.resumeSavedDay = function () {
        const { els, state, numberFormat, saved } = S;
        if (saved.kioskStatus !== "Статус: Открыт" || !els.kioskStatus || !els.openKioskButton) return;

        els.kioskStatus.textContent = "Статус: Открыт";
        els.openKioskButton.textContent = "Закрыть ларёк";
        els.dayTimeValue.textContent = S.formatTime(state.remainingDaySeconds);
        S.startDay();
        state.remainingDaySeconds = saved.remainingDaySeconds ?? 600;
        state.randomIncomeReceived = saved.randomIncomeReceived ?? 0;
        state.income = saved.income ?? state.randomIncomeReceived;
        els.dayTimeValue.textContent = S.formatTime(state.remainingDaySeconds);
        els.dayIncomeValue.textContent = `${numberFormat.format(state.income)} ₽`;
    };

    S.initDay = function () {
        const { els, state } = S;

        els.openKioskButton?.addEventListener("click", () => {
            const isClosed = els.kioskStatus.textContent === "Статус: Закрыт";
            els.kioskStatus.textContent = isClosed ? "Статус: Открыт" : "Статус: Закрыт";
            els.openKioskButton.textContent = isClosed ? "Закрыть ларёк" : "Открыть ларёк";

            if (isClosed) {
                S.startDay();
            } else {
                clearInterval(S.timers.day);
                clearInterval(S.timers.income);
                els.dayTimeValue.textContent = S.formatTime(state.remainingDaySeconds);
            }
        });

        els.skipDayButton?.addEventListener("click", S.finishDay);
    };
})(window.Stoisko);
