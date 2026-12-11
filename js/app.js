(function (S) {
    if (!S?.ready) return;

    S.restoreUi = function () {
        const { els, state } = S;

        S.updateBalances();
        els.dayTimeValue.textContent = S.formatTime(state.remainingDaySeconds);
        els.reputationValue.textContent = state.reputation;

        if (els.developmentProgress) {
            const requiredXp = S.getRequiredXp(state.kioskLevel);
            els.developmentProgress.value = state.developmentPoints;
            els.developmentProgress.max = requiredXp;
            els.developmentProgress.title = `${requiredXp - state.developmentPoints} XP до следующего уровня`;
            els.developmentProgress.textContent = `${state.developmentPoints}%`;
            els.developmentText.textContent = `${state.developmentPoints} из ${requiredXp} очков развития`;
        }

        if (els.levelTitle) els.levelTitle.textContent = `Уровень ларька: ${state.kioskLevel}`;
        if (els.kioskCardLevel) els.kioskCardLevel.textContent = `Уровень: ${state.kioskLevel}`;
        if (els.headerKioskName) els.headerKioskName.textContent = state.kioskName;
        if (els.kioskName) els.kioskName.textContent = `Название: ${state.kioskName}`;

        S.restoreNetwork();
        S.refreshShopOptions();
        S.restoreProductStock();
        S.renderStaffCount();
        S.restoreGoalUi();
        S.bindShopPoints();
        S.resumeSavedDay();
    };

    document.addEventListener("DOMContentLoaded", () => {
        S.bindDom();
        S.initDialogs();
        S.initHistory();
        S.initGoals();
        S.initDay();
        S.initProducts();
        S.initUpgrades();
        S.initNetwork();
        S.initStaff();
        S.initProfile();
        S.restoreUi();

        setInterval(S.saveGameState, 1000);
        window.addEventListener("beforeunload", S.saveGameState);
    });
})(window.Stoisko);
