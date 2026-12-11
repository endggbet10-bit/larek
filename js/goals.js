(function (S) {
    if (!S?.ready) return;

    S.getRequiredXp = function (level) {
        return 100 + (level - 1) * 50;
    };

    S.addDevelopmentPoints = function (points) {
        const { state, els } = S;
        state.developmentPoints += points;

        let requiredXp = S.getRequiredXp(state.kioskLevel);
        while (state.developmentPoints >= requiredXp) {
            state.developmentPoints -= requiredXp;
            state.kioskLevel += 1;
            requiredXp = S.getRequiredXp(state.kioskLevel);

            if (els.levelTitle) els.levelTitle.textContent = `Уровень ларька: ${state.kioskLevel}`;
            if (els.kioskCardLevel) els.kioskCardLevel.textContent = `Уровень: ${state.kioskLevel}`;
            state.networkLevel = Math.max(state.networkLevel, state.kioskLevel);
            if (els.networkLevelElement) els.networkLevelElement.textContent = state.networkLevel;
        }

        requiredXp = S.getRequiredXp(state.kioskLevel);
        els.developmentProgress.value = state.developmentPoints;
        els.developmentProgress.max = requiredXp;
        els.developmentProgress.textContent = `${state.developmentPoints}%`;
        els.developmentProgress.title = `${requiredXp - state.developmentPoints} XP до следующего уровня`;
        els.developmentText.textContent = `${state.developmentPoints} из ${requiredXp} очков развития`;
    };

    S.updateGoals = function () {
        const earnedProgress = document.querySelector("#goal-earned-progress");
        const reputationProgress = document.querySelector("#goal-reputation-progress");
        const networkProgress = document.querySelector("#goal-network-progress");
        const claimEarned = document.querySelector("#claim-earned");
        const claimReputation = document.querySelector("#claim-reputation");
        const claimNetwork = document.querySelector("#claim-network");
        const { state } = S;

        if (earnedProgress) earnedProgress.textContent = `Прогресс: ${Math.min(state.earnedForGoals, 500)} из 500 ₽`;
        if (reputationProgress) reputationProgress.textContent = `Прогресс: ${Math.min(state.reputation, 10)} из 10`;

        if (claimEarned) claimEarned.hidden = !(state.earnedForGoals >= 500 && !state.earnedRewardClaimed);
        if (claimReputation) claimReputation.hidden = !(state.reputation >= 10 && !state.reputationRewardClaimed);
        if (claimNetwork) claimNetwork.hidden = !(state.networkCount >= 2 && !state.networkRewardClaimed);

        if (state.earnedForGoals >= 500 && earnedProgress) earnedProgress.textContent = "Задача выполнена · Награда: 15 XP";
        if (state.reputation >= 10 && reputationProgress) reputationProgress.textContent = "Задача выполнена · Награда: 15 XP";
        if (state.networkCount >= 2 && networkProgress) networkProgress.textContent = "Задача выполнена · Награда: 20 XP";
    };

    S.restoreGoalUi = function () {
        const { state } = S;
        if (state.firstProductAwarded) {
            const firstStatus = document.querySelector("#goal-first-product-status");
            const firstClaim = document.querySelector("#claim-first-product");
            if (firstStatus) firstStatus.textContent = "Выполнено";
            if (firstClaim) firstClaim.hidden = state.firstRewardClaimed;
        }
        S.updateGoals();
    };

    S.initGoals = function () {
        document.querySelector("#claim-first-product")?.addEventListener("click", (event) => {
            if (!S.state.firstProductAwarded || S.state.firstRewardClaimed) return;
            S.state.firstRewardClaimed = true;
            S.addDevelopmentPoints(10);
            event.currentTarget.hidden = true;
        });

        document.querySelector("#claim-earned")?.addEventListener("click", (event) => {
            if (S.state.earnedForGoals < 500 || S.state.earnedRewardClaimed) return;
            S.state.earnedRewardClaimed = true;
            S.addDevelopmentPoints(15);
            event.currentTarget.hidden = true;
            S.updateGoals();
        });

        document.querySelector("#claim-reputation")?.addEventListener("click", (event) => {
            if (S.state.reputation < 10 || S.state.reputationRewardClaimed) return;
            S.state.reputationRewardClaimed = true;
            S.addDevelopmentPoints(15);
            event.currentTarget.hidden = true;
            S.updateGoals();
        });

        document.querySelector("#claim-network")?.addEventListener("click", (event) => {
            if (S.state.networkCount < 2 || S.state.networkRewardClaimed) return;
            S.state.networkRewardClaimed = true;
            S.addDevelopmentPoints(20);
            event.currentTarget.hidden = true;
            S.updateGoals();
        });
    };
})(window.Stoisko);
